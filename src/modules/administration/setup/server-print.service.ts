import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  randomUUID,
} from 'crypto';
import { lookup } from 'dns/promises';
import { isIP } from 'net';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../../prisma/prisma.service';
import { writeAuditEvent } from '../../audit/audit-writer';
import { SERVER_PRINT_GROUP } from '../settings/settings.service';
import { SaveServerPrintDto } from './setup.dto';

export const SMTP_PORTS = [25, 465, 587, 2525] as const;

const TEST_EMAIL_LIMIT = 3;
const TEST_EMAIL_WINDOW_MS = 10 * 60_000;

interface StoredConfig {
  enabled: boolean;
  host: string;
  port: number;
  secure: boolean;
  username: string;
  passwordEnc: string;
  fromAddress: string;
  fromName: string;
}

const EMPTY: StoredConfig = {
  enabled: false,
  host: '',
  port: 587,
  secure: false,
  username: '',
  passwordEnc: '',
  fromAddress: '',
  fromName: '',
};

/**
 * Server Print Configuration: each company's own outgoing mail server.
 *
 * The password is encrypted at rest (AES-256-GCM, key from
 * SETTINGS_ENCRYPTION_KEY) and never returned. The host may not be a private,
 * loopback or link-local address outside development, checked when saved and
 * again when connecting, since a name can resolve differently later.
 */
@Injectable()
export class ServerPrintService {
  private readonly testSends = new Map<string, number[]>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async get(companyId: string) {
    const c = await this.load(companyId);
    return {
      enabled: c.enabled,
      host: c.host,
      port: c.port,
      secure: c.secure,
      username: c.username,
      passwordSet: c.passwordEnc !== '',
      fromAddress: c.fromAddress,
      fromName: c.fromName,
      encryptionKeyConfigured: this.key() !== null,
    };
  }

  async save(companyId: string, actorId: string, dto: SaveServerPrintDto) {
    const before = await this.load(companyId);
    const next: StoredConfig = {
      enabled: dto.enabled ?? before.enabled,
      host:
        dto.host !== undefined ? dto.host.trim().toLowerCase() : before.host,
      port: dto.port ?? before.port,
      secure: dto.secure ?? before.secure,
      username: dto.username ?? before.username,
      passwordEnc: before.passwordEnc,
      fromAddress: dto.fromAddress ?? before.fromAddress,
      fromName: dto.fromName ?? before.fromName,
    };
    if (dto.password !== undefined) {
      next.passwordEnc = dto.password === '' ? '' : this.encrypt(dto.password);
    }
    if (next.host) await this.assertPublicHost(next.host);
    if (next.enabled && (!next.host || !next.fromAddress)) {
      throw new BadRequestException(
        'A mail server and a sender address are needed before it can be switched on.',
      );
    }

    const entries = Object.entries(next) as [keyof StoredConfig, unknown][];
    await this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const rows = entries.map(
        ([key, value]) =>
          Prisma.sql`(${randomUUID()}, ${companyId}, ${SERVER_PRINT_GROUP}, ${key}, ${JSON.stringify(value)}::jsonb, ${actorId}, ${now})`,
      );
      await tx.$executeRaw`
        INSERT INTO company_settings (id, "companyId", "group", "key", "value", "updatedById", "updatedAt")
        VALUES ${Prisma.join(rows)}
        ON CONFLICT ("companyId", "group", "key")
        DO UPDATE SET "value" = EXCLUDED."value", "updatedById" = EXCLUDED."updatedById", "updatedAt" = EXCLUDED."updatedAt"
      `;
      await writeAuditEvent(tx, {
        companyId,
        actorId,
        action: 'server_print.saved',
        refType: 'settings',
        refId: SERVER_PRINT_GROUP,
        before: this.auditView(before),
        after: {
          ...this.auditView(next),
          passwordChanged: dto.password !== undefined,
        },
      });
    });
    return this.get(companyId);
  }

  async sendTest(companyId: string, actorId: string, to: string) {
    this.takeTestSlot(companyId);
    const mail = await this.transportFor(companyId);
    if (!mail)
      throw new BadRequestException(
        'Switch the mail server on and save it before sending a test.',
      );
    try {
      await mail.transporter.sendMail({
        from: mail.from,
        to,
        subject: 'Test message from your ERP',
        text: 'This message confirms that the mail server settings work.',
      });
    } catch (e) {
      throw new BadRequestException(
        `The mail server refused the message: ${(e as Error).message}`,
      );
    } finally {
      await this.prisma.$transaction((tx) =>
        writeAuditEvent(tx, {
          companyId,
          actorId,
          action: 'server_print.test_email',
          refType: 'settings',
          refId: SERVER_PRINT_GROUP,
          after: { to },
        }),
      );
    }
    return { sent: true, to };
  }

  /**
   * A transport for the company's own server, or null when it has none
   * switched on. Connects to the address checked here, not to whatever the
   * name resolves to next.
   */
  async transportFor(
    companyId: string,
  ): Promise<{ transporter: nodemailer.Transporter; from: string } | null> {
    const c = await this.load(companyId);
    if (!c.enabled || !c.host || !c.fromAddress) return null;
    const address = await this.assertPublicHost(c.host);
    const transporter = nodemailer.createTransport({
      host: address,
      port: c.port,
      secure: c.secure,
      tls: { servername: c.host },
      ...(c.username
        ? {
            auth: {
              user: c.username,
              pass: c.passwordEnc ? this.decrypt(c.passwordEnc) : '',
            },
          }
        : {}),
    });
    const from = c.fromName
      ? `"${c.fromName.replace(/["\\\r\n]/g, '')}" <${c.fromAddress}>`
      : c.fromAddress;
    return { transporter, from };
  }

  // ── Internal ──────────────────────────────────────────────────────────────
  private async load(companyId: string): Promise<StoredConfig> {
    const rows = await this.prisma.companySetting.findMany({
      where: { companyId, group: SERVER_PRINT_GROUP },
      select: { key: true, value: true },
    });
    const out: StoredConfig = { ...EMPTY };
    for (const r of rows) {
      if (r.key in out)
        (out as unknown as Record<string, unknown>)[r.key] = r.value;
    }
    return out;
  }

  private auditView(c: StoredConfig) {
    return {
      enabled: c.enabled,
      host: c.host,
      port: c.port,
      secure: c.secure,
      username: c.username,
      fromAddress: c.fromAddress,
      fromName: c.fromName,
    };
  }

  private takeTestSlot(companyId: string) {
    const now = Date.now();
    const recent = (this.testSends.get(companyId) ?? []).filter(
      (t) => now - t < TEST_EMAIL_WINDOW_MS,
    );
    if (recent.length >= TEST_EMAIL_LIMIT) {
      throw new HttpException(
        `At most ${TEST_EMAIL_LIMIT} test messages every ${TEST_EMAIL_WINDOW_MS / 60_000} minutes.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    recent.push(now);
    this.testSends.set(companyId, recent);
  }

  /** Resolves the host and refuses internal addresses outside development. Returns the address to use. */
  private async assertPublicHost(host: string): Promise<string> {
    if (!/^[a-z0-9.-]{1,253}$/i.test(host) && isIP(host) === 0) {
      throw new BadRequestException(
        'Enter a host name or IP address for the mail server.',
      );
    }
    let addresses: string[];
    try {
      addresses = isIP(host)
        ? [host]
        : (await lookup(host, { all: true })).map((a) => a.address);
    } catch {
      throw new BadRequestException(
        `The mail server name "${host}" does not resolve.`,
      );
    }
    if (process.env.NODE_ENV !== 'development') {
      const internal = addresses.filter(isInternalAddress);
      if (internal.length) {
        throw new BadRequestException(
          'The mail server cannot be a private, loopback or link-local address.',
        );
      }
    }
    return addresses[0];
  }

  private key(): Buffer | null {
    const raw = this.config.get<string>('security.settingsEncryptionKey') ?? '';
    if (!raw) return null;
    const key = /^[0-9a-f]{64}$/i.test(raw)
      ? Buffer.from(raw, 'hex')
      : Buffer.from(raw, 'base64');
    return key.length === 32 ? key : null;
  }

  private requireKey(): Buffer {
    const key = this.key();
    if (!key) {
      throw new ServiceUnavailableException(
        'The server has no SETTINGS_ENCRYPTION_KEY (32 bytes, hex or base64), so it cannot store a mail password.',
      );
    }
    return key;
  }

  private encrypt(plain: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.requireKey(), iv);
    const body = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    return [
      'v1',
      iv.toString('base64'),
      cipher.getAuthTag().toString('base64'),
      body.toString('base64'),
    ].join(':');
  }

  private decrypt(stored: string): string {
    const [version, iv, tag, body] = stored.split(':');
    if (version !== 'v1' || !iv || !tag || !body)
      throw new ServiceUnavailableException(
        'The stored mail password is unreadable.',
      );
    try {
      const decipher = createDecipheriv(
        'aes-256-gcm',
        this.requireKey(),
        Buffer.from(iv, 'base64'),
      );
      decipher.setAuthTag(Buffer.from(tag, 'base64'));
      return Buffer.concat([
        decipher.update(Buffer.from(body, 'base64')),
        decipher.final(),
      ]).toString('utf8');
    } catch {
      throw new ServiceUnavailableException(
        'The stored mail password cannot be decrypted with the current key. Enter the password again.',
      );
    }
  }
}

/** Private, loopback, link-local, unspecified and carrier-grade NAT ranges, v4 and v6. */
export function isInternalAddress(address: string): boolean {
  const mapped = address.toLowerCase().match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  const ip = mapped ? mapped[1] : address.toLowerCase();
  if (isIP(ip) === 4) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );
  }
  if (isIP(ip) === 6) {
    return (
      ip === '::' ||
      ip === '::1' ||
      /^f[cd][0-9a-f]{2}:/.test(ip) ||
      /^fe[89ab][0-9a-f]:/.test(ip)
    );
  }
  return true;
}
