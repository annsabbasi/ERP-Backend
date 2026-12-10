"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PartiesService = exports.PERMISSIONS = void 0;
exports.decimalText = decimalText;
exports.changedFields = changedFields;
exports.csvCell = csvCell;
const common_1 = require("@nestjs/common");
const contracts_1 = require("@erp/contracts");
const nestjs_cls_1 = require("nestjs-cls");
const etag_1 = require("../../common/etag");
const pagination_1 = require("../../common/pagination");
const problem_1 = require("../../common/problem");
const request_context_1 = require("../../common/request-context");
const scope_service_1 = require("../access/scope.service");
const database_service_1 = require("../database/database.service");
const party_secrets_1 = require("./party-secrets");
// Parties (Part 06 §6.2.1): list, record, create, update, archive, duplicates, history and
// export. Every read and write runs in the request's tenant transaction (RLS) and within the
// caller's scope (gate 3); sensitive fields are encrypted at rest and masked for callers
// without their permission (Part 04 §4.9.4); every change is written to the audit log.
exports.PERMISSIONS = {
    view: 'core.parties.view',
    create: 'core.parties.create',
    update: 'core.parties.update',
    export: 'core.parties.export',
    identityNumbers: 'core.identity_numbers.view',
    bankDetails: 'finance.bank_details.view',
};
/** Own scope: parties I created or manage; team scope: parties my team members manage. */
const SCOPE = {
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
};
const DETAIL = {
    roles: { select: { role: true } },
    contacts: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
    addresses: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
    customerProfile: true,
    supplierProfile: true,
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACTIONS = {
    'party.created': 'created',
    'party.updated': 'updated',
    'party.archived': 'archived',
    'party.restored': 'restored',
};
const EXPORT_LIMIT = 10_000;
/** A decimal with at least two and at most four decimals: 250000.00, 7.50, 100.1234. */
function decimalText(value) {
    return value === null ? null : value.toFixed(4).replace(/(\.\d{2}\d*?)0+$/, '$1');
}
/** Roles in registry order, so lists and audit snapshots compare equal. */
function sortedRoles(rows) {
    const held = new Set(rows.map((r) => r.role));
    return contracts_1.PARTY_ROLES.filter((r) => held.has(r));
}
function rolesOf(input) {
    return contracts_1.PARTY_ROLES.filter((r) => input[r] !== null);
}
/** Top-level fields whose value differs between two audit snapshots. */
function changedFields(before, after) {
    const a = (before ?? {});
    const b = (after ?? {});
    return [...new Set([...Object.keys(a), ...Object.keys(b)])]
        .filter((k) => k !== 'reason' && JSON.stringify(a[k] ?? null) !== JSON.stringify(b[k] ?? null))
        .sort();
}
function partyFields(input) {
    const keys = [input.phone, input.mobile, input.whatsapp].map(party_secrets_1.phoneKey).filter(Boolean);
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
        phoneKeys: [...new Set(keys)],
        website: input.website,
        tags: input.tags,
        ownerMembershipId: input.owner_membership_id,
        notes: input.notes,
    };
}
function contactData(c, sortOrder) {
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
function addressData(a, sortOrder) {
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
function customerData(c) {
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
function supplierData(s) {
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
function ref(id, names) {
    return id ? { id, name: names.get(id) ?? 'Former member' } : null;
}
let PartiesService = class PartiesService {
    db;
    scope;
    cls;
    secrets;
    constructor(db, scope, cls, secrets) {
        this.db = db;
        this.scope = scope;
        this.cls = cls;
        this.secrets = secrets;
    }
    // ───────────────────────────── reads ─────────────────────────────
    async list(query) {
        const and = this.listConditions(query, exports.PERMISSIONS.view);
        if (query.cursor) {
            const c = (0, pagination_1.decodeCursor)(query.cursor);
            const name = typeof c.name === 'string' ? c.name : '';
            const id = typeof c.id === 'string' && UUID.test(c.id) ? c.id : null;
            if (id === null) {
                throw new problem_1.ProblemException('validation_failed', 'The cursor is not valid', {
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
        const page = (0, pagination_1.toPage)(rows, query.limit, (r) => ({ name: r.name, id: r.id }));
        const names = await this.memberNames(page.data.map((r) => r.ownerMembershipId));
        return { data: page.data.map((r) => this.summary(r, names)), next_cursor: page.next_cursor };
    }
    async get(id) {
        return this.detail(await this.load(id, exports.PERMISSIONS.view));
    }
    /** Possible duplicates of what a person is about to save (§6.2.1), within the caller's scope. */
    async duplicates(query) {
        const or = [];
        if (query.name)
            or.push({ name: { equals: query.name, mode: 'insensitive' } });
        if (query.email)
            or.push({ email: query.email });
        const keys = [...new Set(query.phones.map(party_secrets_1.phoneKey).filter((k) => k !== null))];
        if (keys.length)
            or.push({ phoneKeys: { hasSome: keys } });
        const nationalHash = query.national_id && (0, party_secrets_1.identifierCore)(query.national_id).length >= 5
            ? this.secrets.nationalIdHash(query.national_id)
            : null;
        if (nationalHash)
            or.push({ nationalIdHash: nationalHash });
        if (!or.length)
            return { data: [] };
        const and = [{ OR: or }];
        const scope = this.scope.where(exports.PERMISSIONS.view, SCOPE);
        if (scope)
            and.push(scope);
        if (query.exclude_id)
            and.push({ id: { not: query.exclude_id } });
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
                        ? ['name']
                        : []),
                    ...(query.email && r.email === query.email ? ['email'] : []),
                    ...(r.phoneKeys.some((k) => keys.includes(k)) ? ['phone'] : []),
                    ...(nationalHash && r.nationalIdHash === nationalHash ? ['national_id'] : []),
                ],
            })),
        };
    }
    /** The record's history from the company audit log, newest first. */
    async activity(id) {
        await this.load(id, exports.PERMISSIONS.view);
        const rows = await this.db.tx.auditLog.findMany({
            where: { recordType: 'party', recordId: id },
            orderBy: [{ at: 'desc' }, { id: 'desc' }],
            take: 200,
        });
        const names = await this.memberNames(rows.map((r) => r.actorMembershipId));
        return {
            data: rows.flatMap((r) => {
                const action = ACTIONS[r.action];
                if (!action)
                    return [];
                const after = (r.after ?? {});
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
    async members() {
        const rows = await this.db.tx.membership.findMany({
            where: { status: 'active', kind: 'member' },
            select: { id: true, displayName: true },
            orderBy: [{ displayName: 'asc' }, { id: 'asc' }],
            take: 1000,
        });
        return { data: rows.map((r) => ({ id: r.id, name: r.displayName })) };
    }
    /** The filtered list as CSV, up to 10,000 rows, with sensitive values masked as on screen. */
    async exportCsv(query) {
        const rows = await this.db.tx.party.findMany({
            where: { AND: this.listConditions(query, exports.PERMISSIONS.export) },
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
                ? this.sensitive(this.secrets.openNationalId(r.nationalIdEncrypted), exports.PERMISSIONS.identityNumbers).value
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
    async create(input) {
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
    async update(id, ifMatch, input) {
        const tx = this.db.tx;
        const { membershipId: me, tenantId } = this.access();
        const current = await this.load(id, exports.PERMISSIONS.update);
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (current.archivedAt) {
            throw new problem_1.ProblemException('conflict', 'Restore the party before changing it');
        }
        await this.checkCode(input.code, id);
        await this.checkMembers(input, current);
        await this.checkPriceList(input, current);
        this.checkRows('contacts', input.contacts, current.contacts);
        this.checkRows('addresses', input.addresses, current.addresses);
        const national = input.national_id === undefined
            ? {}
            : input.national_id === null
                ? { nationalIdEncrypted: null, nationalIdHash: null }
                : (({ encrypted, hash }) => ({ nationalIdEncrypted: encrypted, nationalIdHash: hash }))(this.secrets.sealNationalId(input.national_id));
        await this.bumpVersion(id, current.version, {
            ...partyFields(input),
            ...national,
            updatedBy: me,
        });
        const keepContacts = input.contacts.flatMap((c) => (c.id ? [c.id] : []));
        await tx.partyContact.deleteMany({ where: { partyId: id, id: { notIn: keepContacts } } });
        for (const [i, c] of input.contacts.entries()) {
            if (c.id)
                await tx.partyContact.update({ where: { id: c.id }, data: contactData(c, i) });
            else
                await tx.partyContact.create({ data: { ...contactData(c, i), tenantId, partyId: id } });
        }
        const keepAddresses = input.addresses.flatMap((a) => (a.id ? [a.id] : []));
        await tx.partyAddress.deleteMany({ where: { partyId: id, id: { notIn: keepAddresses } } });
        for (const [i, a] of input.addresses.entries()) {
            if (a.id)
                await tx.partyAddress.update({ where: { id: a.id }, data: addressData(a, i) });
            else
                await tx.partyAddress.create({ data: { ...addressData(a, i), tenantId, partyId: id } });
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
            }
            else {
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
            }
            else {
                await tx.supplierProfile.create({ data: { ...data, tenantId, partyId: id } });
            }
        }
        const updated = await this.reload(id);
        const before = this.snapshot(current);
        const after = this.snapshot(updated);
        if (changedFields(before, after).length)
            await this.audit('party.updated', id, before, after);
        return this.detail(updated);
    }
    /** Archive (archived = true) or restore a party; it stays readable and keeps its history. */
    async archive(id, ifMatch, archived, reason) {
        const current = await this.load(id, exports.PERMISSIONS.update);
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (archived === (current.archivedAt !== null)) {
            throw new problem_1.ProblemException('conflict', archived ? 'The party is already archived' : 'The party is not archived');
        }
        const at = archived ? new Date() : null;
        await this.bumpVersion(id, current.version, {
            archivedAt: at,
            updatedBy: this.access().membershipId,
        });
        await this.audit(archived ? 'party.archived' : 'party.restored', id, { archived_at: current.archivedAt?.toISOString() ?? null }, { archived_at: at?.toISOString() ?? null, reason });
        return this.detail(await this.reload(id));
    }
    // ───────────────────────────── helpers ─────────────────────────────
    access() {
        const access = this.cls.get(request_context_1.CTX.access);
        if (!access)
            throw new Error('PartiesService used outside a company request');
        return access;
    }
    can(permission) {
        return (this.access().permissions[permission]?.length ?? 0) > 0;
    }
    sensitive(value, permission) {
        return this.can(permission)
            ? { value, masked: false }
            : { value: (0, contracts_1.maskSensitive)(value), masked: true };
    }
    listConditions(query, permission) {
        const and = [];
        const scope = this.scope.where(permission, SCOPE);
        if (scope)
            and.push(scope);
        and.push({ archivedAt: query.archived ? { not: null } : null });
        if (query.role)
            and.push({ roles: { some: { role: query.role } } });
        if (query.kind)
            and.push({ kind: query.kind });
        if (query.status)
            and.push({ status: query.status });
        if (query.tag)
            and.push({ tags: { has: query.tag } });
        if (query.q) {
            const q = query.q;
            const or = [
                { name: { contains: q, mode: 'insensitive' } },
                { otherName: { contains: q, mode: 'insensitive' } },
                { code: { contains: q.toUpperCase() } },
                { email: { contains: q.toLowerCase() } },
            ];
            const key = /^[+0-9 ()-]+$/.test(q) ? (0, party_secrets_1.phoneKey)(q) : null;
            if (key)
                or.push({ phoneKeys: { has: key } });
            and.push({ OR: or });
        }
        return and;
    }
    /** The party, or not_found when it does not exist or lies outside the caller's scope. */
    load(id, permission) {
        if (!UUID.test(id))
            throw new problem_1.ProblemException('not_found');
        return this.scope.one(permission, SCOPE, (scope) => this.db.tx.party.findFirst({
            where: { AND: [{ id }, (scope ?? {})] },
            include: DETAIL,
        }));
    }
    async reload(id) {
        return this.db.tx.party.findUniqueOrThrow({ where: { id }, include: DETAIL });
    }
    /** Writes `data` and moves the version on, only if nobody saved in between (§11.9). */
    async bumpVersion(id, version, data) {
        const { count } = await this.db.tx.party.updateMany({
            where: { id, version },
            data: { ...data, version: { increment: 1 } },
        });
        if (count !== 1) {
            throw new problem_1.ProblemException('precondition_failed', 'The record was changed by someone else; reload it');
        }
    }
    async checkCode(code, exceptId) {
        if (!code)
            return;
        const taken = await this.db.tx.party.findFirst({
            where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
            select: { id: true },
        });
        if (taken) {
            throw new problem_1.ProblemException('conflict', 'Another party already uses this code', {
                errors: [
                    { field: 'code', message: 'Another party already uses this code', code: 'unique' },
                ],
            });
        }
    }
    /** The customer's price list must be one in use (or stay as it was). */
    async checkPriceList(input, current) {
        const id = input.customer?.price_list_id;
        if (!id || id === current?.customerProfile?.priceListId)
            return;
        const found = await this.db.tx.priceList.findFirst({
            where: { id, archivedAt: null },
            select: { id: true },
        });
        if (!found) {
            throw new problem_1.ProblemException('validation_failed', undefined, {
                errors: [{ field: 'customer.price_list_id', message: 'Choose a price list in use' }],
            });
        }
    }
    /** The account manager and sales rep must be active members (or stay as they were). */
    async checkMembers(input, current) {
        const wanted = [];
        const owner = input.owner_membership_id;
        if (owner && owner !== current?.ownerMembershipId)
            wanted.push(['owner_membership_id', owner]);
        const rep = input.customer?.sales_rep_membership_id;
        if (rep && rep !== current?.customerProfile?.salesRepMembershipId) {
            wanted.push(['customer.sales_rep_membership_id', rep]);
        }
        if (!wanted.length)
            return;
        const found = await this.db.tx.membership.findMany({
            where: { id: { in: wanted.map(([, id]) => id) }, status: 'active', kind: 'member' },
            select: { id: true },
        });
        const active = new Set(found.map((m) => m.id));
        const errors = wanted
            .filter(([, id]) => !active.has(id))
            .map(([field]) => ({ field, message: 'Choose an active member of the company' }));
        if (errors.length)
            throw new problem_1.ProblemException('validation_failed', undefined, { errors });
    }
    /** Rows sent with an id must already belong to this party. */
    checkRows(list, rows, existing) {
        const known = new Set(existing.map((r) => r.id));
        const errors = rows.flatMap((row, i) => row.id && !known.has(row.id)
            ? [
                {
                    field: `${list}.${i}.id`,
                    message: 'Not part of this party; leave the id out to add a new one',
                },
            ]
            : []);
        if (errors.length)
            throw new problem_1.ProblemException('validation_failed', undefined, { errors });
    }
    async memberNames(ids) {
        const wanted = [...new Set(ids.filter((v) => Boolean(v)))];
        if (!wanted.length)
            return new Map();
        const rows = await this.db.tx.membership.findMany({
            where: { id: { in: wanted } },
            select: { id: true, displayName: true },
        });
        return new Map(rows.map((r) => [r.id, r.displayName]));
    }
    summary(p, names) {
        const place = p.addresses.find((a) => a.kind === 'billing' && a.isDefault) ??
            p.addresses.find((a) => a.isDefault) ??
            p.addresses[0];
        return {
            id: p.id,
            code: p.code,
            kind: p.kind,
            name: p.name,
            other_name: p.otherName,
            status: p.status,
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
    async detail(p) {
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
            kind: p.kind,
            name: p.name,
            other_name: p.otherName,
            status: p.status,
            archived_at: p.archivedAt?.toISOString() ?? null,
            national_id: p.nationalIdEncrypted
                ? this.sensitive(this.secrets.openNationalId(p.nationalIdEncrypted), exports.PERMISSIONS.identityNumbers)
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
                        ? this.sensitive(this.secrets.openBankAccount(s.bankAccountEncrypted), exports.PERMISSIONS.bankDetails)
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
    snapshot(p) {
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
    async audit(action, id, before, after) {
        await this.db.tx.auditLog.create({
            data: {
                tenantId: this.access().tenantId,
                action,
                recordType: 'party',
                recordId: id,
                ...(before ? { before: before } : {}),
                after: after,
                actorMembershipId: this.access().membershipId,
                correlationId: this.cls.getId() ?? null,
            },
        });
    }
};
exports.PartiesService = PartiesService;
exports.PartiesService = PartiesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        scope_service_1.ScopeService,
        nestjs_cls_1.ClsService,
        party_secrets_1.PartySecrets])
], PartiesService);
/** One CSV cell, quoted, with spreadsheet formulas neutralised (CSV injection). */
function csvCell(value) {
    const s = value ?? '';
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
}
//# sourceMappingURL=parties.service.js.map