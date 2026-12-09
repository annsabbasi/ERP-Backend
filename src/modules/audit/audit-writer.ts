import { Prisma } from '@prisma/client';
import { createHash } from 'crypto';
import { currentRequestContext } from '../../common/context/request-context';

export interface AuditEventInput {
  companyId: string | null;
  actorId?: string | null;
  action: string;
  refType?: string;
  refId?: string;
  before?: unknown;
  after?: unknown;
  ip?: string;
  userAgent?: string;
  requestId?: string;
}

const SECRET_FIELD =
  /(^pass$|password$|passwordhash$|passwordenc$|secret$|token$|tokenhash$|apikey$)/i;
export const REDACTED = '[redacted]';

/** Replaces the value of every secret-looking field, at any depth. */
export function redactSecrets(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map((v) => redactSecrets(v));
  if (typeof value === 'object') {
    if (Prisma.Decimal.isDecimal(value)) return value.toString();
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] =
        SECRET_FIELD.test(k) && v !== null && v !== undefined
          ? REDACTED
          : redactSecrets(v);
    }
    return out;
  }
  return value;
}

/**
 * Writes one audit event with the caller's transaction, so the event exists
 * exactly when the change it describes does. The advisory lock serialises
 * writers per company: each event chains to the previous one's hash, and two
 * concurrent writers would otherwise both chain to the same predecessor.
 */
export async function writeAuditEvent(
  tx: Prisma.TransactionClient,
  input: AuditEventInput,
): Promise<{ id: string }> {
  const ctx = currentRequestContext();
  const companyId = input.companyId ?? null;
  const actorId =
    input.actorId !== undefined ? input.actorId : (ctx?.actorId ?? null);
  const ip = input.ip ?? ctx?.ip;
  const userAgent = input.userAgent ?? ctx?.userAgent;
  const requestId = input.requestId ?? ctx?.requestId;
  const before =
    input.before === undefined ? undefined : redactSecrets(input.before);
  const after =
    input.after === undefined ? undefined : redactSecrets(input.after);

  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`audit:${companyId ?? '*'}`}))`;
  const last = await tx.auditEvent.findFirst({
    where: { companyId },
    orderBy: { at: 'desc' },
    select: { hash: true },
  });

  const at = new Date();
  const hash = sha256(
    canonicalize({
      companyId,
      actorId,
      action: input.action,
      refType: input.refType ?? null,
      refId: input.refId ?? null,
      before: before ?? null,
      after: after ?? null,
      ip: ip ?? null,
      userAgent: userAgent ?? null,
      requestId: requestId ?? null,
      chainHash: last?.hash ?? null,
      at: at.toISOString(),
    }),
  );

  return tx.auditEvent.create({
    data: {
      companyId: companyId ?? undefined,
      actorId: actorId ?? undefined,
      action: input.action,
      refType: input.refType,
      refId: input.refId,
      before:
        before === undefined ? undefined : (before as Prisma.InputJsonValue),
      after: after === undefined ? undefined : (after as Prisma.InputJsonValue),
      ip,
      userAgent,
      requestId,
      hash,
      chainHash: last?.hash ?? null,
      at,
    },
    select: { id: true },
  });
}

export function sha256(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

/** Stable JSON serialization with sorted keys — required so a hash is reproducible. */
export function canonicalize(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value))
    return `[${value.map((v) => canonicalize(v)).join(',')}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(obj[k])}`).join(',')}}`;
}
