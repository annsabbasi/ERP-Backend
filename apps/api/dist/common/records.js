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
exports.Records = void 0;
exports.assertId = assertId;
exports.moneyText = moneyText;
exports.quantityText = quantityText;
exports.fieldConflict = fieldConflict;
exports.fieldInvalid = fieldInvalid;
exports.ref = ref;
const common_1 = require("@nestjs/common");
const nestjs_cls_1 = require("nestjs-cls");
const database_service_1 = require("../modules/database/database.service");
const problem_1 = require("./problem");
const request_context_1 = require("./request-context");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** A route parameter that is not an id is simply not found. */
function assertId(id) {
    if (!UUID.test(id))
        throw new problem_1.ProblemException('not_found');
}
/** A decimal with at least two and at most four decimals: 250000.00, 7.50, 100.1234. */
function moneyText(value) {
    return value === null ? null : value.toFixed(4).replace(/(\.\d{2}\d*?)0+$/, '$1');
}
/** A quantity without trailing zeros: 5, 2.5, 0.125. */
function quantityText(value) {
    const s = value.toFixed(4);
    return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
}
/** 409 conflict naming the field, for unique codes and similar. */
function fieldConflict(field, message) {
    return new problem_1.ProblemException('conflict', message, {
        errors: [{ field, message, code: 'unique' }],
    });
}
function fieldInvalid(field, message) {
    return new problem_1.ProblemException('validation_failed', undefined, { errors: [{ field, message }] });
}
let Records = class Records {
    db;
    cls;
    constructor(db, cls) {
        this.db = db;
        this.cls = cls;
    }
    access() {
        const access = this.cls.get(request_context_1.CTX.access);
        if (!access)
            throw new Error('Records used outside a company request');
        return access;
    }
    /** The member holds the permission at all (any scope). */
    can(permission) {
        return (this.access().permissions[permission]?.length ?? 0) > 0;
    }
    /** The member holds the permission for the whole company. */
    companyWide(permission) {
        return (this.access().permissions[permission] ?? []).some((g) => g.scope === 'company');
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
    /** Active members (people, not devices), for pickers such as a department's head. */
    async activeMembers() {
        const rows = await this.db.tx.membership.findMany({
            where: { status: 'active', kind: 'member' },
            select: { id: true, displayName: true },
            orderBy: [{ displayName: 'asc' }, { id: 'asc' }],
            take: 1000,
        });
        return { data: rows.map((r) => ({ id: r.id, name: r.displayName })) };
    }
    /** The member must be an active member of the company (unless it stays as it was). */
    async assertActiveMember(field, id, unchanged) {
        if (!id || id === unchanged)
            return;
        const found = await this.db.tx.membership.findFirst({
            where: { id, status: 'active', kind: 'member' },
            select: { id: true },
        });
        if (!found)
            throw fieldInvalid(field, 'Choose an active member of the company');
    }
    async audit(action, recordType, recordId, before, after) {
        const access = this.access();
        await this.db.tx.auditLog.create({
            data: {
                tenantId: access.tenantId,
                action,
                recordType,
                recordId,
                ...(before ? { before: before } : {}),
                ...(after ? { after: after } : {}),
                actorMembershipId: access.membershipId,
                correlationId: this.cls.getId() ?? null,
            },
        });
    }
};
exports.Records = Records;
exports.Records = Records = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        nestjs_cls_1.ClsService])
], Records);
function ref(id, names) {
    return id ? { id, name: names.get(id) ?? 'Former member' } : null;
}
//# sourceMappingURL=records.js.map