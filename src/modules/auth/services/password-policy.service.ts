import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { SETTINGS_DEFAULTS } from '../../administration/settings/settings.service';

export const SECURITY_GROUP = 'security';
/** Set by Password Administration when expiry is switched on. */
export const EXPIRY_STARTED_KEY = 'passwordExpiryStartedAt';
/** No policy may go below this, whatever a company saves. */
export const MIN_PASSWORD_LENGTH_FLOOR = 8;
const BCRYPT_ROUNDS = 12;

export interface PasswordPolicy {
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireNumber: boolean;
  passwordRequireSymbol: boolean;
  passwordExpiryDays: number;
  passwordHistoryCount: number;
  maxFailedAttempts: number;
  lockoutMinutes: number;
  /** When expiry started counting; null when expiry is off. */
  expiryStartedAt: Date | null;
}

type Db = PrismaService | Prisma.TransactionClient;

@Injectable()
export class PasswordPolicyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  /**
   * The company's policy over the shipped defaults. A platform user belongs to
   * no company and gets the defaults, with lockout from the server config.
   */
  async policyFor(companyId: string | null): Promise<PasswordPolicy> {
    const defaults = SETTINGS_DEFAULTS[SECURITY_GROUP];
    const values: Record<string, unknown> = {
      ...defaults,
      maxFailedAttempts: this.config.get<number>('auth.maxFailedAttempts', 5),
      lockoutMinutes: this.config.get<number>('auth.lockoutMinutes', 15),
    };
    let expiryRowUpdatedAt: Date | null = null;
    if (companyId) {
      const rows = await this.prisma.companySetting.findMany({
        where: { companyId, group: SECURITY_GROUP },
      });
      for (const r of rows) {
        values[r.key] = r.value;
        if (r.key === 'passwordExpiryDays') expiryRowUpdatedAt = r.updatedAt;
      }
    }
    const expiryDays = toInt(values.passwordExpiryDays, 0);
    const started = values[EXPIRY_STARTED_KEY];
    return {
      passwordMinLength: Math.max(
        MIN_PASSWORD_LENGTH_FLOOR,
        toInt(values.passwordMinLength, 8),
      ),
      passwordRequireUppercase: values.passwordRequireUppercase === true,
      passwordRequireNumber: values.passwordRequireNumber === true,
      passwordRequireSymbol: values.passwordRequireSymbol === true,
      passwordExpiryDays: Math.max(0, expiryDays),
      passwordHistoryCount: Math.max(0, toInt(values.passwordHistoryCount, 0)),
      maxFailedAttempts: Math.max(1, toInt(values.maxFailedAttempts, 5)),
      lockoutMinutes: Math.max(1, toInt(values.lockoutMinutes, 15)),
      expiryStartedAt:
        expiryDays > 0
          ? typeof started === 'string' && !Number.isNaN(Date.parse(started))
            ? new Date(started)
            : expiryRowUpdatedAt
          : null,
    };
  }

  /** Readable list of what the password is missing; empty when it passes. */
  problems(password: string, policy: PasswordPolicy): string[] {
    const out: string[] = [];
    if (password.length < policy.passwordMinLength) {
      out.push(`at least ${policy.passwordMinLength} characters`);
    }
    if (policy.passwordRequireUppercase && !/[A-Z]/.test(password))
      out.push('an uppercase letter');
    if (policy.passwordRequireNumber && !/\d/.test(password))
      out.push('a number');
    if (policy.passwordRequireSymbol && !/[^A-Za-z0-9]/.test(password))
      out.push('a symbol');
    return out;
  }

  assertMeetsPolicy(password: string, policy: PasswordPolicy) {
    const missing = this.problems(password, policy);
    if (missing.length) {
      throw new BadRequestException(`The password needs ${joinList(missing)}.`);
    }
  }

  isExpired(
    user: { passwordChangedAt: Date | null; createdAt: Date },
    policy: PasswordPolicy,
    now = new Date(),
  ): boolean {
    if (!policy.passwordExpiryDays) return false;
    const changed = user.passwordChangedAt ?? user.createdAt;
    const from =
      policy.expiryStartedAt && policy.expiryStartedAt > changed
        ? policy.expiryStartedAt
        : changed;
    return (
      now.getTime() > from.getTime() + policy.passwordExpiryDays * 86_400_000
    );
  }

  /**
   * Validates and stores a new password: policy, then the current password and
   * the last N in history (hashes only). The replaced hash joins the history.
   */
  async setPassword(
    db: Db,
    user: { id: string; passwordHash: string },
    newPassword: string,
    policy: PasswordPolicy,
  ) {
    this.assertMeetsPolicy(newPassword, policy);

    // "History 3" means none of the last three passwords, the current included.
    const previous = Math.max(policy.passwordHistoryCount - 1, 0);
    const recent = previous
      ? await db.passwordHistory.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          take: previous,
          select: { passwordHash: true },
        })
      : [];
    for (const hash of [
      user.passwordHash,
      ...recent.map((r) => r.passwordHash),
    ]) {
      if (await bcrypt.compare(newPassword, hash)) {
        throw new BadRequestException(
          policy.passwordHistoryCount > 1
            ? `The new password must differ from your last ${policy.passwordHistoryCount} passwords.`
            : 'The new password must differ from the current one.',
        );
      }
    }

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await db.passwordHistory.create({
      data: { userId: user.id, passwordHash: user.passwordHash },
    });
    const keep = await db.passwordHistory.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: Math.max(previous, 1),
      select: { id: true },
    });
    await db.passwordHistory.deleteMany({
      where: { userId: user.id, id: { notIn: keep.map((k) => k.id) } },
    });
    await db.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordChangedAt: new Date(),
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  }

  /** For a brand-new account: policy check and hash, no history yet. */
  async hashNew(password: string, policy: PasswordPolicy) {
    this.assertMeetsPolicy(password, policy);
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  }
}

function toInt(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}
