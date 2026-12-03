import { Injectable } from '@nestjs/common';
import {
  maskSensitive,
  PARTY_ROLES,
  type FieldError,
  type MemberRef,
  type PartyActivity,
  type PartyDetail,
  type PartyDuplicateQuerySchema,
  type PartyDuplicates,
  type PartyInputParsed,
  type PartyListQuerySchema,
  type PartyMembers,
  type PartyPage,
  type PartyRole,
  type PartySummary,
  type SensitiveValue,
} from '@erp/contracts';
import { Prisma } from '@erp/db';
import { ClsService } from 'nestjs-cls';
import type { z } from 'zod';
import { assertIfMatch } from '../../common/etag';
import { decodeCursor, toPage } from '../../common/pagination';
import { ProblemException } from '../../common/problem';
import { CTX } from '../../common/request-context';
import type { MemberAccess } from '../access/compute-access';
import { ScopeService, type ScopeFields } from '../access/scope.service';
import { DatabaseService } from '../database/database.service';
import { identifierCore, PartySecrets, phoneKey } from './party-secrets';

// Parties (Part 06 §6.2.1): list, record, create, update, archive, duplicates, history and
// export. Every read and write runs in the request's tenant transaction (RLS) and within the
// caller's scope (gate 3); sensitive fields are encrypted at rest and masked for callers
// without their permission (Part 04 §4.9.4); every change is written to the audit log.

export const PERMISSIONS = {
  view: 'core.parties.view',
  create: 'core.parties.create',
  update: 'core.parties.update',
  export: 'core.parties.export',
  identityNumbers: 'core.identity_numbers.view',
  bankDetails: 'finance.bank_details.view',
} as const;

/** Own scope: parties I created or manage; team scope: parties my team members manage. */
const SCOPE: ScopeFields = {
  createdBy: 'createdBy',
  membership: 'ownerMembershipId',
  owner: 'ownerMembershipId',
};

const SUMMARY = {
  roles: { select: { role: true } },
  addresses: {
    select: { city: true, kind: true, isDefault: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  },
} satisfies Prisma.PartyInclude;

const DETAIL = {
  roles: { select: { role: true } },
  contacts: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
  addresses: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
  customerProfile: true,
  supplierProfile: true,
} satisfies Prisma.PartyInclude;

type SummaryRow = Prisma.PartyGetPayload<{ include: typeof SUMMARY }>;
type FullParty = Prisma.PartyGetPayload<{ include: typeof DETAIL }>;
type ListQuery = z.output<typeof PartyListQuerySchema>;
type DuplicateQuery = z.output<typeof PartyDuplicateQuerySchema>;
type Names = Map<string, string>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACTIONS = {
  'party.created': 'created',
  'party.updated': 'updated',
  'party.archived': 'archived',
  'party.restored': 'restored',
} as const;
const EXPORT_LIMIT = 10_000;

/** A decimal with at least two and at most four decimals: 250000.00, 7.50, 100.1234. */
export function decimalText(value: Prisma.Decimal | null): string | null {
  return value === null ? null : value.toFixed(4).replace(/(\.\d{2}\d*?)0+$/, '$1');
}

/** Roles in registry order, so lists and audit snapshots compare equal. */
function sortedRoles(rows: readonly { role: string }[]): PartyRole[] {
  const held = new Set(rows.map((r) => r.role));
  return PARTY_ROLES.filter((r) => held.has(r));
}

function rolesOf(input: PartyInputParsed): PartyRole[] {
  return PARTY_ROLES.filter((r) => input[r] !== null);
}

/** Top-level fields whose value differs between two audit snapshots. */
export function changedFields(before: unknown, after: unknown): string[] {
  const a = (before ?? {}) as Record<string, unknown>;
  const b = (after ?? {}) as Record<string, unknown>;
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter((k) => k !== 'reason' && JSON.stringify(a[k] ?? null) !== JSON.stringify(b[k] ?? null))
    .sort();
}

function partyFields(input: PartyInputParsed) {
  const keys = [input.phone, input.mobile, input.whatsapp].map(phoneKey).filter(Boolean);
  return {
    code: input.code,
    kind: input.kind,
    name: input.name,
    otherName: input.other_name,
    status: input.status,
    ntn: input.ntn,
    strn: input.strn,
    email: input.email,
    phone: input.phone,
    mobile: input.mobile,
    whatsapp: input.whatsapp,
    phoneKeys: [...new Set(keys as string[])],
    website: input.website,
    tags: input.tags,
    ownerMembershipId: input.owner_membership_id,
    notes: input.notes,
  };
}

function contactData(c: PartyInputParsed['contacts'][number], sortOrder: number) {
  return {
    name: c.name,
    position: c.position,
    email: c.email,
    phone: c.phone,
    mobile: c.mobile,
    isPrimary: c.is_primary,
    notes: c.notes,
    sortOrder,
  };
}

function addressData(a: PartyInputParsed['addresses'][number], sortOrder: number) {
  return {
    kind: a.kind,
    label: a.label,
    line1: a.line1,
    line2: a.line2,
    city: a.city,
    region: a.region,
    postalCode: a.postal_code,
    country: a.country,
    isDefault: a.is_default,
    sortOrder,
  };
}

function customerData(c: NonNullable<PartyInputParsed['customer']>) {
  return {
    customerGroup: c.customer_group,
    currency: c.currency,
    paymentTermsDays: c.payment_terms_days,
    creditLimit: c.credit_limit,
    creditHold: c.credit_hold,
    discountPct: c.discount_pct,
    salesRepMembershipId: c.sales_rep_membership_id,
    priceListId: c.price_list_id,
  };
}

function supplierData(s: NonNullable<PartyInputParsed['supplier']>) {
  return {
    supplierGroup: s.supplier_group,
    currency: s.currency,
    paymentTermsDays: s.payment_terms_days,
    leadTimeDays: s.lead_time_days,
    rating: s.rating,
    withholdingProfile: s.withholding_profile,
    bankName: s.bank_name,
    bankAccountTitle: s.bank_account_title,
  };
}

function ref(id: string | null, names: Names): MemberRef | null {
  return id ? { id, name: names.get(id) ?? 'Former member' } : null;
}

@Injectable()
export class PartiesService {
  constructor(
    private readonly db: DatabaseService,
    private readonly scope: ScopeService,
    private readonly cls: ClsService,
    private readonly secrets: PartySecrets,
  ) {}

  // ───────────────────────────── reads ─────────────────────────────

  async list(query: ListQuery): Promise<PartyPage> {
    const and = this.listConditions(query, PERMISSIONS.view);
    if (query.cursor) {
      const c = decodeCursor(query.cursor);
      const name = typeof c.name === 'string' ? c.name : '';
      const id = typeof c.id === 'string' && UUID.test(c.id) ? c.id : null;
      if (id === null) {
        throw new ProblemException('validation_failed', 'The cursor is not valid', {
          errors: [{ field: 'cursor', message: 'Use the next_cursor value of the previous page' }],
        });
      }
      and.push({ OR: [{ name: { gt: name } }, { name, id: { gt: id } }] });
    }
    const rows = await this.db.tx.party.findMany({
      where: { AND: and },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      take: query.limit + 1,
      include: SUMMARY,
    });
    const page = toPage(rows, query.limit, (r) => ({ name: r.name, id: r.id }));
    const names = await this.memberNames(page.data.map((r) => r.ownerMembershipId));
    return { data: page.data.map((r) => this.summary(r, names)), next_cursor: page.next_cursor };
  }

  async get(id: string): Promise<PartyDetail> {
    return this.detail(await this.load(id, PERMISSIONS.view));
  }

  /** Possible duplicates of what a person is about to save (§6.2.1), within the caller's scope. */
  async duplicates(query: DuplicateQuery): Promise<PartyDuplicates> {
    const or: Prisma.PartyWhereInput[] = [];
    if (query.name) or.push({ name: { equals: query.name, mode: 'insensitive' } });
    if (query.email) or.push({ email: query.email });
    const keys = [...new Set(query.phones.map(phoneKey).filter((k): k is string => k !== null))];
    if (keys.length) or.push({ phoneKeys: { hasSome: keys } });
    const nationalHash =
      query.national_id && identifierCore(query.national_id).length >= 5
        ? this.secrets.nationalIdHash(query.national_id)
        : null;
    if (nationalHash) or.push({ nationalIdHash: nationalHash });
    if (!or.length) return { data: [] };

    const and: Prisma.PartyWhereInput[] = [{ OR: or }];
    const scope = this.scope.where(PERMISSIONS.view, SCOPE);
    if (scope) and.push(scope as Prisma.PartyWhereInput);
    if (query.exclude_id) and.push({ id: { not: query.exclude_id } });
    const rows = await this.db.tx.party.findMany({
      where: { AND: and },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      take: 10,
      include: SUMMARY,
    });
    const names = await this.memberNames(rows.map((r) => r.ownerMembershipId));
    return {
      data: rows.map((r) => ({
        ...this.summary(r, names),
        reasons: [
          ...(query.name && r.name.toLowerCase() === query.name.toLowerCase()
            ? (['name'] as const)
            : []),
          ...(query.email && r.email === query.email ? (['email'] as const) : []),
          ...(r.phoneKeys.some((k) => keys.includes(k)) ? (['phone'] as const) : []),
          ...(nationalHash && r.nationalIdHash === nationalHash ? (['national_id'] as const) : []),
        ],
      })),
    };
  }

  /** The record's history from the company audit log, newest first. */
  async activity(id: string): Promise<PartyActivity> {
    await this.load(id, PERMISSIONS.view);
    const rows = await this.db.tx.auditLog.findMany({
      where: { recordType: 'party', recordId: id },
      orderBy: [{ at: 'desc' }, { id: 'desc' }],
      take: 200,
    });
    const names = await this.memberNames(rows.map((r) => r.actorMembershipId));
    return {
      data: rows.flatMap((r) => {
        const action = ACTIONS[r.action as keyof typeof ACTIONS];
        if (!action) return [];
        const after = (r.after ?? {}) as { reason?: unknown };
        return [
          {
            id: r.id,
            at: r.at.toISOString(),
            action,
            actor: ref(r.actorMembershipId, names),
            fields: action === 'created' ? [] : changedFields(r.before, r.after),
            reason: typeof after.reason === 'string' ? after.reason : null,
          },
        ];
      }),
    };
  }

  /** Active members, for the account manager and sales rep pickers. */
  async members(): Promise<PartyMembers> {
    const rows = await this.db.tx.membership.findMany({
      where: { status: 'active', kind: 'member' },
      select: { id: true, displayName: true },
      orderBy: [{ displayName: 'asc' }, { id: 'asc' }],
      take: 1000,
    });
    return { data: rows.map((r) => ({ id: r.id, name: r.displayName })) };
  }

  /** The filtered list as CSV, up to 10,000 rows, with sensitive values masked as on screen. */
  async exportCsv(query: ListQuery): Promise<string> {
    const rows = await this.db.tx.party.findMany({
      where: { AND: this.listConditions(query, PERMISSIONS.export) },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      take: EXPORT_LIMIT,
      include: SUMMARY,
    });
    const names = await this.memberNames(rows.map((r) => r.ownerMembershipId));
    const header = [
      'code',
      'name',
      'other_name',
      'kind',
      'roles',
      'status',
      'archived',
      'email',
      'phone',
      'mobile',
      'whatsapp',
      'website',
      'ntn',
      'strn',
      'national_id',
      'city',
      'tags',
      'account_manager',
      'updated_at',
    ];
    const lines = rows.map((r) => {
      const s = this.summary(r, names);
      const national = r.nationalIdEncrypted
        ? this.sensitive(
            this.secrets.openNationalId(r.nationalIdEncrypted),
            PERMISSIONS.identityNumbers,
          ).value
        : null;
      return [
        s.code,
        s.name,
        s.other_name,
        s.kind,
        s.roles.join(' '),
        s.status,
        s.archived ? 'yes' : 'no',
        r.email,
        r.phone,
        r.mobile,
        r.whatsapp,
        r.website,
        r.ntn,
        r.strn,
        national,
        s.city,
        s.tags.join(' '),
        s.owner?.name ?? null,
        s.updated_at,
      ]
        .map(csvCell)
        .join(',');
    });
    return `${[header.map(csvCell).join(','), ...lines].join('\r\n')}\r\n`;
  }

  // ───────────────────────────── writes ─────────────────────────────

  async create(input: PartyInputParsed): Promise<PartyDetail> {
    const { membershipId: me, tenantId } = this.access();
    await this.checkCode(input.code, null);
    await this.checkMembers(input, null);
    await this.checkPriceList(input, null);
    const national = input.national_id ? this.secrets.sealNationalId(input.national_id) : null;
    const bank = input.supplier?.bank_account_number
      ? this.secrets.sealBankAccount(input.supplier.bank_account_number)
      : null;
    const created = await this.db.tx.party.create({
      data: {
        tenantId,
        ...partyFields(input),
        nationalIdEncrypted: national?.encrypted ?? null,
        nationalIdHash: national?.hash ?? null,
        createdBy: me,
        updatedBy: me,
        roles: { create: rolesOf(input).map((role) => ({ role, createdBy: me })) },
        contacts: { create: input.contacts.map(contactData) },
        addresses: { create: input.addresses.map(addressData) },
        ...(input.customer ? { customerProfile: { create: customerData(input.customer) } } : {}),
        ...(input.supplier
          ? {
              supplierProfile: {
                create: { ...supplierData(input.supplier), bankAccountEncrypted: bank },
              },
            }
          : {}),
      },
      include: DETAIL,
    });
    await this.audit('party.created', created.id, null, this.snapshot(created));
    return this.detail(created);
  }

  async update(
    id: string,
    ifMatch: string | undefined,
    input: PartyInputParsed,
  ): Promise<PartyDetail> {
    const tx = this.db.tx;
    const { membershipId: me, tenantId } = this.access();
    const current = await this.load(id, PERMISSIONS.update);
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) {
      throw new ProblemException('conflict', 'Restore the party before changing it');
    }
    await this.checkCode(input.code, id);
    await this.checkMembers(input, current);
    await this.checkPriceList(input, current);
    this.checkRows('contacts', input.contacts, current.contacts);
    this.checkRows('addresses', input.addresses, current.addresses);

    const national =
      input.national_id === undefined
        ? {}
        : input.national_id === null
          ? { nationalIdEncrypted: null, nationalIdHash: null }
          : (({ encrypted, hash }) => ({ nationalIdEncrypted: encrypted, nationalIdHash: hash }))(
              this.secrets.sealNationalId(input.national_id),
            );
    await this.bumpVersion(id, current.version, {
      ...partyFields(input),
      ...national,
      updatedBy: me,
    });

    const keepContacts = input.contacts.flatMap((c) => (c.id ? [c.id] : []));
    await tx.partyContact.deleteMany({ where: { partyId: id, id: { notIn: keepContacts } } });
    for (const [i, c] of input.contacts.entries()) {
      if (c.id) await tx.partyContact.update({ where: { id: c.id }, data: contactData(c, i) });
      else await tx.partyContact.create({ data: { ...contactData(c, i), tenantId, partyId: id } });
    }

    const keepAddresses = input.addresses.flatMap((a) => (a.id ? [a.id] : []));
    await tx.partyAddress.deleteMany({ where: { partyId: id, id: { notIn: keepAddresses } } });
    for (const [i, a] of input.addresses.entries()) {
      if (a.id) await tx.partyAddress.update({ where: { id: a.id }, data: addressData(a, i) });
      else await tx.partyAddress.create({ data: { ...addressData(a, i), tenantId, partyId: id } });
    }

    // A removed role keeps its profile, so adding the role back restores its terms.
    const roles = rolesOf(input);
    await tx.partyRole.deleteMany({ where: { partyId: id, role: { notIn: roles } } });
    if (roles.length) {
      await tx.partyRole.createMany({
        data: roles.map((role) => ({ tenantId, partyId: id, role, createdBy: me })),
        skipDuplicates: true,
      });
    }
    if (input.customer) {
      const data = customerData(input.customer);
      if (current.customerProfile) {
        await tx.customerProfile.update({ where: { id: current.customerProfile.id }, data });
      } else {
        await tx.customerProfile.create({ data: { ...data, tenantId, partyId: id } });
      }
    }
    if (input.supplier) {
      const number = input.supplier.bank_account_number;
      const data = {
        ...supplierData(input.supplier),
        ...(number === undefined
          ? {}
          : { bankAccountEncrypted: number ? this.secrets.sealBankAccount(number) : null }),
      };
      if (current.supplierProfile) {
        await tx.supplierProfile.update({ where: { id: current.supplierProfile.id }, data });
      } else {
        await tx.supplierProfile.create({ data: { ...data, tenantId, partyId: id } });
      }
    }

    const updated = await this.reload(id);
    const before = this.snapshot(current);
    const after = this.snapshot(updated);
    if (changedFields(before, after).length) await this.audit('party.updated', id, before, after);
    return this.detail(updated);
  }

  /** Archive (archived = true) or restore a party; it stays readable and keeps its history. */
  async archive(
    id: string,
    ifMatch: string | undefined,
    archived: boolean,
    reason: string | null,
  ): Promise<PartyDetail> {
    const current = await this.load(id, PERMISSIONS.update);
    assertIfMatch(ifMatch, current.version);
    if (archived === (current.archivedAt !== null)) {
      throw new ProblemException(
        'conflict',
        archived ? 'The party is already archived' : 'The party is not archived',
      );
    }
    const at = archived ? new Date() : null;
    await this.bumpVersion(id, current.version, {
      archivedAt: at,
      updatedBy: this.access().membershipId,
    });
    await this.audit(
      archived ? 'party.archived' : 'party.restored',
      id,
      { archived_at: current.archivedAt?.toISOString() ?? null },
      { archived_at: at?.toISOString() ?? null, reason },
    );
    return this.detail(await this.reload(id));
  }

  // ───────────────────────────── helpers ─────────────────────────────

  private access(): MemberAccess {
    const access = this.cls.get<MemberAccess | undefined>(CTX.access);
    if (!access) throw new Error('PartiesService used outside a company request');
    return access;
  }

  private can(permission: string): boolean {
    return (this.access().permissions[permission]?.length ?? 0) > 0;
  }

  private sensitive(value: string, permission: string): SensitiveValue {
    return this.can(permission)
      ? { value, masked: false }
      : { value: maskSensitive(value), masked: true };
  }

  private listConditions(query: ListQuery, permission: string): Prisma.PartyWhereInput[] {
    const and: Prisma.PartyWhereInput[] = [];
    const scope = this.scope.where(permission, SCOPE);
    if (scope) and.push(scope as Prisma.PartyWhereInput);
    and.push({ archivedAt: query.archived ? { not: null } : null });
    if (query.role) and.push({ roles: { some: { role: query.role } } });
    if (query.kind) and.push({ kind: query.kind });
    if (query.status) and.push({ status: query.status });
    if (query.tag) and.push({ tags: { has: query.tag } });
    if (query.q) {
      const q = query.q;
      const or: Prisma.PartyWhereInput[] = [
        { name: { contains: q, mode: 'insensitive' } },
        { otherName: { contains: q, mode: 'insensitive' } },
        { code: { contains: q.toUpperCase() } },
        { email: { contains: q.toLowerCase() } },
      ];
      const key = /^[+0-9 ()-]+$/.test(q) ? phoneKey(q) : null;
      if (key) or.push({ phoneKeys: { has: key } });
      and.push({ OR: or });
    }
    return and;
  }

  /** The party, or not_found when it does not exist or lies outside the caller's scope. */
  private load(id: string, permission: string): Promise<FullParty> {
    if (!UUID.test(id)) throw new ProblemException('not_found');
    return this.scope.one(permission, SCOPE, (scope) =>
      this.db.tx.party.findFirst({
        where: { AND: [{ id }, (scope ?? {}) as Prisma.PartyWhereInput] },
        include: DETAIL,
      }),
    );
  }

  private async reload(id: string): Promise<FullParty> {
    return this.db.tx.party.findUniqueOrThrow({ where: { id }, include: DETAIL });
  }

  /** Writes `data` and moves the version on, only if nobody saved in between (§11.9). */
  private async bumpVersion(
    id: string,
    version: number,
    data: Prisma.PartyUncheckedUpdateManyInput,
  ): Promise<void> {
    const { count } = await this.db.tx.party.updateMany({
      where: { id, version },
      data: { ...data, version: { increment: 1 } },
    });
    if (count !== 1) {
      throw new ProblemException(
        'precondition_failed',
        'The record was changed by someone else; reload it',
      );
    }
  }

  private async checkCode(code: string | null, exceptId: string | null): Promise<void> {
    if (!code) return;
    const taken = await this.db.tx.party.findFirst({
      where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
      select: { id: true },
    });
    if (taken) {
      throw new ProblemException('conflict', 'Another party already uses this code', {
        errors: [
          { field: 'code', message: 'Another party already uses this code', code: 'unique' },
        ],
      });
    }
  }

  /** The customer's price list must be one in use (or stay as it was). */
  private async checkPriceList(input: PartyInputParsed, current: FullParty | null) {
    const id = input.customer?.price_list_id;
    if (!id || id === current?.customerProfile?.priceListId) return;
    const found = await this.db.tx.priceList.findFirst({
      where: { id, archivedAt: null },
      select: { id: true },
    });
    if (!found) {
      throw new ProblemException('validation_failed', undefined, {
        errors: [{ field: 'customer.price_list_id', message: 'Choose a price list in use' }],
      });
    }
  }

  /** The account manager and sales rep must be active members (or stay as they were). */
  private async checkMembers(input: PartyInputParsed, current: FullParty | null): Promise<void> {
    const wanted: [field: string, id: string][] = [];
    const owner = input.owner_membership_id;
    if (owner && owner !== current?.ownerMembershipId) wanted.push(['owner_membership_id', owner]);
    const rep = input.customer?.sales_rep_membership_id;
    if (rep && rep !== current?.customerProfile?.salesRepMembershipId) {
      wanted.push(['customer.sales_rep_membership_id', rep]);
    }
    if (!wanted.length) return;
    const found = await this.db.tx.membership.findMany({
      where: { id: { in: wanted.map(([, id]) => id) }, status: 'active', kind: 'member' },
      select: { id: true },
    });
    const active = new Set(found.map((m) => m.id));
    const errors: FieldError[] = wanted
      .filter(([, id]) => !active.has(id))
      .map(([field]) => ({ field, message: 'Choose an active member of the company' }));
    if (errors.length) throw new ProblemException('validation_failed', undefined, { errors });
  }

  /** Rows sent with an id must already belong to this party. */
  private checkRows(
    list: 'contacts' | 'addresses',
    rows: readonly { id?: string }[],
    existing: readonly { id: string }[],
  ): void {
    const known = new Set(existing.map((r) => r.id));
    const errors: FieldError[] = rows.flatMap((row, i) =>
      row.id && !known.has(row.id)
        ? [
            {
              field: `${list}.${i}.id`,
              message: 'Not part of this party; leave the id out to add a new one',
            },
          ]
        : [],
    );
    if (errors.length) throw new ProblemException('validation_failed', undefined, { errors });
  }

  private async memberNames(ids: readonly (string | null)[]): Promise<Names> {
    const wanted = [...new Set(ids.filter((v): v is string => Boolean(v)))];
    if (!wanted.length) return new Map();
    const rows = await this.db.tx.membership.findMany({
      where: { id: { in: wanted } },
      select: { id: true, displayName: true },
    });
    return new Map(rows.map((r) => [r.id, r.displayName]));
  }

  private summary(p: SummaryRow, names: Names): PartySummary {
    const place =
      p.addresses.find((a) => a.kind === 'billing' && a.isDefault) ??
      p.addresses.find((a) => a.isDefault) ??
      p.addresses[0];
    return {
      id: p.id,
      code: p.code,
      kind: p.kind as PartySummary['kind'],
      name: p.name,
      other_name: p.otherName,
      status: p.status as PartySummary['status'],
      archived: p.archivedAt !== null,
      roles: sortedRoles(p.roles),
      email: p.email,
      phone: p.phone ?? p.mobile ?? p.whatsapp,
      city: place?.city ?? null,
      tags: p.tags,
      owner: ref(p.ownerMembershipId, names),
      updated_at: p.updatedAt.toISOString(),
    };
  }

  private async detail(p: FullParty): Promise<PartyDetail> {
    const roles = sortedRoles(p.roles);
    const c = roles.includes('customer') ? p.customerProfile : null;
    const s = roles.includes('supplier') ? p.supplierProfile : null;
    const names = await this.memberNames([
      p.ownerMembershipId,
      p.createdBy,
      p.updatedBy,
      c?.salesRepMembershipId ?? null,
    ]);
    return {
      id: p.id,
      code: p.code,
      kind: p.kind as PartyDetail['kind'],
      name: p.name,
      other_name: p.otherName,
      status: p.status as PartyDetail['status'],
      archived_at: p.archivedAt?.toISOString() ?? null,
      national_id: p.nationalIdEncrypted
        ? this.sensitive(
            this.secrets.openNationalId(p.nationalIdEncrypted),
            PERMISSIONS.identityNumbers,
          )
        : null,
      ntn: p.ntn,
      strn: p.strn,
      email: p.email,
      phone: p.phone,
      mobile: p.mobile,
      whatsapp: p.whatsapp,
      website: p.website,
      tags: p.tags,
      owner: ref(p.ownerMembershipId, names),
      notes: p.notes,
      roles,
      contacts: p.contacts.map((x) => ({
        id: x.id,
        name: x.name,
        position: x.position,
        email: x.email,
        phone: x.phone,
        mobile: x.mobile,
        is_primary: x.isPrimary,
        notes: x.notes,
      })),
      addresses: p.addresses.map((x) => ({
        id: x.id,
        kind: x.kind as PartyDetail['addresses'][number]['kind'],
        label: x.label,
        line1: x.line1,
        line2: x.line2,
        city: x.city,
        region: x.region,
        postal_code: x.postalCode,
        country: x.country,
        is_default: x.isDefault,
      })),
      customer: c
        ? {
            customer_group: c.customerGroup,
            currency: c.currency,
            payment_terms_days: c.paymentTermsDays,
            credit_limit: decimalText(c.creditLimit),
            credit_hold: c.creditHold,
            discount_pct: decimalText(c.discountPct),
            sales_rep: ref(c.salesRepMembershipId, names),
            price_list: c.priceListId
              ? await this.db.tx.priceList.findUnique({
                  where: { id: c.priceListId },
                  select: { id: true, code: true, name: true },
                })
              : null,
          }
        : null,
      supplier: s
        ? {
            supplier_group: s.supplierGroup,
            currency: s.currency,
            payment_terms_days: s.paymentTermsDays,
            lead_time_days: s.leadTimeDays,
            rating: s.rating,
            withholding_profile: s.withholdingProfile,
            bank_name: s.bankName,
            bank_account_title: s.bankAccountTitle,
            bank_account_number: s.bankAccountEncrypted
              ? this.sensitive(
                  this.secrets.openBankAccount(s.bankAccountEncrypted),
                  PERMISSIONS.bankDetails,
                )
              : null,
          }
        : null,
      created_at: p.createdAt.toISOString(),
      created_by: ref(p.createdBy, names),
      updated_at: p.updatedAt.toISOString(),
      updated_by: ref(p.updatedBy, names),
      version: p.version,
    };
  }

  /** What the audit log keeps of a party: sensitive values only as keyed fingerprints. */
  private snapshot(p: FullParty): Record<string, unknown> {
    const roles = sortedRoles(p.roles);
    const c = roles.includes('customer') ? p.customerProfile : null;
    const s = roles.includes('supplier') ? p.supplierProfile : null;
    return {
      code: p.code,
      kind: p.kind,
      name: p.name,
      other_name: p.otherName,
      status: p.status,
      national_id: p.nationalIdEncrypted
        ? this.secrets.fingerprint(this.secrets.openNationalId(p.nationalIdEncrypted))
        : null,
      ntn: p.ntn,
      strn: p.strn,
      email: p.email,
      phone: p.phone,
      mobile: p.mobile,
      whatsapp: p.whatsapp,
      website: p.website,
      tags: p.tags,
      owner_membership_id: p.ownerMembershipId,
      notes: p.notes,
      roles,
      contacts: p.contacts.map((x) => ({
        id: x.id,
        name: x.name,
        position: x.position,
        email: x.email,
        phone: x.phone,
        mobile: x.mobile,
        is_primary: x.isPrimary,
        notes: x.notes,
      })),
      addresses: p.addresses.map((x) => ({
        id: x.id,
        kind: x.kind,
        label: x.label,
        line1: x.line1,
        line2: x.line2,
        city: x.city,
        region: x.region,
        postal_code: x.postalCode,
        country: x.country,
        is_default: x.isDefault,
      })),
      customer: c
        ? {
            customer_group: c.customerGroup,
            currency: c.currency,
            payment_terms_days: c.paymentTermsDays,
            credit_limit: decimalText(c.creditLimit),
            credit_hold: c.creditHold,
            discount_pct: decimalText(c.discountPct),
            sales_rep_membership_id: c.salesRepMembershipId,
            price_list_id: c.priceListId,
          }
        : null,
      supplier: s
        ? {
            supplier_group: s.supplierGroup,
            currency: s.currency,
            payment_terms_days: s.paymentTermsDays,
            lead_time_days: s.leadTimeDays,
            rating: s.rating,
            withholding_profile: s.withholdingProfile,
            bank_name: s.bankName,
            bank_account_title: s.bankAccountTitle,
            bank_account_number: s.bankAccountEncrypted
              ? this.secrets.fingerprint(this.secrets.openBankAccount(s.bankAccountEncrypted))
              : null,
          }
        : null,
    };
  }

  private async audit(
    action: keyof typeof ACTIONS,
    id: string,
    before: Record<string, unknown> | null,
    after: Record<string, unknown>,
  ): Promise<void> {
    await this.db.tx.auditLog.create({
      data: {
        tenantId: this.access().tenantId,
        action,
        recordType: 'party',
        recordId: id,
        ...(before ? { before: before as Prisma.InputJsonValue } : {}),
        after: after as Prisma.InputJsonValue,
        actorMembershipId: this.access().membershipId,
        correlationId: this.cls.getId() ?? null,
      },
    });
  }
}

/** One CSV cell, quoted, with spreadsheet formulas neutralised (CSV injection). */
export function csvCell(value: string | null | undefined): string {
  const s = value ?? '';
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}
