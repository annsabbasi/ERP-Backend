import { Injectable } from '@nestjs/common';
import { Prisma } from '@erp/db';
import { ClsService } from 'nestjs-cls';
import type { MemberAccess } from '../modules/access/compute-access';
import { DatabaseService } from '../modules/database/database.service';
import { ProblemException } from './problem';
import { CTX } from './request-context';

// What the company modules share: who is asking, the audit log (Part 04 §4.19), member names
// for "created by" and pickers, and the answers for codes that are already taken.

export type Names = Map<string, string>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A route parameter that is not an id is simply not found. */
export function assertId(id: string): void {
  if (!UUID.test(id)) throw new ProblemException('not_found');
}

/** A decimal with at least two and at most four decimals: 250000.00, 7.50, 100.1234. */
export function moneyText(value: Prisma.Decimal | null): string | null {
  return value === null ? null : value.toFixed(4).replace(/(\.\d{2}\d*?)0+$/, '$1');
}

/** A quantity without trailing zeros: 5, 2.5, 0.125. */
export function quantityText(value: Prisma.Decimal): string {
  const s = value.toFixed(4);
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
}

/** 409 conflict naming the field, for unique codes and similar. */
export function fieldConflict(field: string, message: string): ProblemException {
  return new ProblemException('conflict', message, {
    errors: [{ field, message, code: 'unique' }],
  });
}

export function fieldInvalid(field: string, message: string): ProblemException {
  return new ProblemException('validation_failed', undefined, { errors: [{ field, message }] });
}

@Injectable()
export class Records {
  constructor(
    private readonly db: DatabaseService,
    private readonly cls: ClsService,
  ) {}

  access(): MemberAccess {
    const access = this.cls.get<MemberAccess | undefined>(CTX.access);
    if (!access) throw new Error('Records used outside a company request');
    return access;
  }

  /** The member holds the permission at all (any scope). */
  can(permission: string): boolean {
    return (this.access().permissions[permission]?.length ?? 0) > 0;
  }

  /** The member holds the permission for the whole company. */
  companyWide(permission: string): boolean {
    return (this.access().permissions[permission] ?? []).some((g) => g.scope === 'company');
  }

  async memberNames(ids: readonly (string | null | undefined)[]): Promise<Names> {
    const wanted = [...new Set(ids.filter((v): v is string => Boolean(v)))];
    if (!wanted.length) return new Map();
    const rows = await this.db.tx.membership.findMany({
      where: { id: { in: wanted } },
      select: { id: true, displayName: true },
    });
    return new Map(rows.map((r) => [r.id, r.displayName]));
  }

  /** Active members (people, not devices), for pickers such as a department's head. */
  async activeMembers(): Promise<{ data: { id: string; name: string }[] }> {
    const rows = await this.db.tx.membership.findMany({
      where: { status: 'active', kind: 'member' },
      select: { id: true, displayName: true },
      orderBy: [{ displayName: 'asc' }, { id: 'asc' }],
      take: 1000,
    });
    return { data: rows.map((r) => ({ id: r.id, name: r.displayName })) };
  }

  /** The member must be an active member of the company (unless it stays as it was). */
  async assertActiveMember(
    field: string,
    id: string | null,
    unchanged?: string | null,
  ): Promise<void> {
    if (!id || id === unchanged) return;
    const found = await this.db.tx.membership.findFirst({
      where: { id, status: 'active', kind: 'member' },
      select: { id: true },
    });
    if (!found) throw fieldInvalid(field, 'Choose an active member of the company');
  }

  async audit(
    action: string,
    recordType: string,
    recordId: string,
    before: Record<string, unknown> | null,
    after: Record<string, unknown> | null,
  ): Promise<void> {
    const access = this.access();
    await this.db.tx.auditLog.create({
      data: {
        tenantId: access.tenantId,
        action,
        recordType,
        recordId,
        ...(before ? { before: before as Prisma.InputJsonValue } : {}),
        ...(after ? { after: after as Prisma.InputJsonValue } : {}),
        actorMembershipId: access.membershipId,
        correlationId: this.cls.getId() ?? null,
      },
    });
  }
}

export function ref(id: string | null | undefined, names: Names) {
  return id ? { id, name: names.get(id) ?? 'Former member' } : null;
}
