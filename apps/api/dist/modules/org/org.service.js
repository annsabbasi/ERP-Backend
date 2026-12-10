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
exports.OrgService = void 0;
const common_1 = require("@nestjs/common");
const etag_1 = require("../../common/etag");
const problem_1 = require("../../common/problem");
const records_1 = require("../../common/records");
const scope_service_1 = require("../access/scope.service");
const database_service_1 = require("../database/database.service");
const DEPARTMENT_SCOPE = { createdBy: 'createdBy', department: 'id' };
function search(q) {
    return q
        ? {
            OR: [
                { code: { contains: q.toUpperCase() } },
                { name: { contains: q, mode: 'insensitive' } },
            ],
        }
        : {};
}
let OrgService = class OrgService {
    db;
    scope;
    records;
    constructor(db, scope, records) {
        this.db = db;
        this.scope = scope;
        this.records = records;
    }
    // ───────────────────────────── departments ─────────────────────────────
    async departments(query) {
        const scope = this.scope.where('core.departments.view', DEPARTMENT_SCOPE);
        const rows = await this.db.tx.department.findMany({
            where: {
                AND: [
                    (scope ?? {}),
                    { archivedAt: query.archived ? { not: null } : null },
                    search(query.q),
                ],
            },
            orderBy: [{ code: 'asc' }],
            take: 1000,
        });
        return { data: await this.toDepartments(rows) };
    }
    async createDepartment(input) {
        const { membershipId, tenantId } = this.records.access();
        await this.checkDepartmentCode(input.code, null);
        await this.checkParent(null, input.parent_id);
        await this.records.assertActiveMember('head_membership_id', input.head_membership_id);
        const row = await this.db.tx.department.create({
            data: {
                tenantId,
                code: input.code,
                name: input.name,
                parentId: input.parent_id,
                headMembershipId: input.head_membership_id,
                createdBy: membershipId,
                updatedBy: membershipId,
            },
        });
        await this.records.audit('department.created', 'department', row.id, null, { ...input });
        return (await this.toDepartments([row]))[0];
    }
    async updateDepartment(id, ifMatch, input) {
        const current = await this.loadDepartment(id, 'core.departments.update');
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (current.archivedAt)
            throw new problem_1.ProblemException('conflict', 'Restore the department first');
        await this.checkDepartmentCode(input.code, id);
        await this.checkParent(id, input.parent_id);
        await this.records.assertActiveMember('head_membership_id', input.head_membership_id, current.headMembershipId);
        await this.bump('department', id, current.version, {
            code: input.code,
            name: input.name,
            parentId: input.parent_id,
            headMembershipId: input.head_membership_id,
            updatedBy: this.records.access().membershipId,
        });
        await this.records.audit('department.updated', 'department', id, {
            code: current.code,
            name: current.name,
            parent_id: current.parentId,
            head_membership_id: current.headMembershipId,
        }, { ...input });
        const row = await this.db.tx.department.findUniqueOrThrow({ where: { id } });
        return (await this.toDepartments([row]))[0];
    }
    async archiveDepartment(id, ifMatch, archived) {
        const current = await this.loadDepartment(id, 'core.departments.delete');
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (archived === (current.archivedAt !== null)) {
            throw new problem_1.ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
        }
        await this.bump('department', id, current.version, {
            archivedAt: archived ? new Date() : null,
            updatedBy: this.records.access().membershipId,
        });
        await this.records.audit(archived ? 'department.archived' : 'department.restored', 'department', id, null, null);
        const row = await this.db.tx.department.findUniqueOrThrow({ where: { id } });
        return (await this.toDepartments([row]))[0];
    }
    // ───────────────────────────── cost centres ─────────────────────────────
    async costCentres(query) {
        const rows = await this.db.tx.costCentre.findMany({
            where: { AND: [{ archivedAt: query.archived ? { not: null } : null }, search(query.q)] },
            orderBy: [{ code: 'asc' }],
            take: 1000,
        });
        return { data: await this.toCostCentres(rows) };
    }
    async createCostCentre(input) {
        const { membershipId, tenantId } = this.records.access();
        await this.checkCostCentreCode(input.code, null);
        await this.checkActiveDepartment('department_id', input.department_id);
        const row = await this.db.tx.costCentre.create({
            data: {
                tenantId,
                code: input.code,
                name: input.name,
                departmentId: input.department_id,
                createdBy: membershipId,
                updatedBy: membershipId,
            },
        });
        await this.records.audit('cost_centre.created', 'cost_centre', row.id, null, { ...input });
        return (await this.toCostCentres([row]))[0];
    }
    async updateCostCentre(id, ifMatch, input) {
        (0, records_1.assertId)(id);
        const current = await this.db.tx.costCentre.findUnique({ where: { id } });
        if (!current)
            throw new problem_1.ProblemException('not_found');
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (current.archivedAt)
            throw new problem_1.ProblemException('conflict', 'Restore the cost centre first');
        await this.checkCostCentreCode(input.code, id);
        if (input.department_id !== current.departmentId) {
            await this.checkActiveDepartment('department_id', input.department_id);
        }
        await this.bump('costCentre', id, current.version, {
            code: input.code,
            name: input.name,
            departmentId: input.department_id,
            updatedBy: this.records.access().membershipId,
        });
        await this.records.audit('cost_centre.updated', 'cost_centre', id, { code: current.code, name: current.name, department_id: current.departmentId }, { ...input });
        const row = await this.db.tx.costCentre.findUniqueOrThrow({ where: { id } });
        return (await this.toCostCentres([row]))[0];
    }
    async archiveCostCentre(id, ifMatch, archived) {
        (0, records_1.assertId)(id);
        const current = await this.db.tx.costCentre.findUnique({ where: { id } });
        if (!current)
            throw new problem_1.ProblemException('not_found');
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (archived === (current.archivedAt !== null)) {
            throw new problem_1.ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
        }
        await this.bump('costCentre', id, current.version, {
            archivedAt: archived ? new Date() : null,
            updatedBy: this.records.access().membershipId,
        });
        await this.records.audit(archived ? 'cost_centre.archived' : 'cost_centre.restored', 'cost_centre', id, null, null);
        const row = await this.db.tx.costCentre.findUniqueOrThrow({ where: { id } });
        return (await this.toCostCentres([row]))[0];
    }
    // ───────────────────────────── helpers ─────────────────────────────
    async loadDepartment(id, permission) {
        (0, records_1.assertId)(id);
        return this.scope.one(permission, DEPARTMENT_SCOPE, (scope) => this.db.tx.department.findFirst({
            where: { AND: [{ id }, (scope ?? {})] },
        }));
    }
    /** Writes and moves the version on, only if nobody saved in between (§11.9). */
    async bump(model, id, version, data) {
        const delegate = this.db.tx[model];
        const { count } = await delegate.updateMany({
            where: { id, version },
            data: { ...data, version: { increment: 1 } },
        });
        if (count !== 1) {
            throw new problem_1.ProblemException('precondition_failed', 'The record was changed by someone else; reload it');
        }
    }
    async checkDepartmentCode(code, exceptId) {
        const taken = await this.db.tx.department.findFirst({
            where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
            select: { id: true },
        });
        if (taken)
            throw (0, records_1.fieldConflict)('code', 'Another department already uses this code');
    }
    async checkCostCentreCode(code, exceptId) {
        const taken = await this.db.tx.costCentre.findFirst({
            where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
            select: { id: true },
        });
        if (taken)
            throw (0, records_1.fieldConflict)('code', 'Another cost centre already uses this code');
    }
    async checkActiveDepartment(field, id) {
        if (!id)
            return;
        const found = await this.db.tx.department.findFirst({
            where: { id, archivedAt: null },
            select: { id: true },
        });
        if (!found)
            throw (0, records_1.fieldInvalid)(field, 'Choose an active department');
    }
    /** The parent must be an active department, and not the department itself or below it. */
    async checkParent(id, parentId) {
        if (!parentId)
            return;
        if (parentId === id)
            throw (0, records_1.fieldInvalid)('parent_id', 'A department cannot be its own parent');
        await this.checkActiveDepartment('parent_id', parentId);
        if (!id)
            return;
        const all = await this.db.tx.department.findMany({ select: { id: true, parentId: true } });
        const parentOf = new Map(all.map((d) => [d.id, d.parentId]));
        for (let at = parentId, steps = 0; at && steps < 1000; steps++) {
            if (at === id)
                throw (0, records_1.fieldInvalid)('parent_id', 'A department cannot sit below itself');
            at = parentOf.get(at) ?? null;
        }
    }
    async toDepartments(rows) {
        const parentIds = rows.map((r) => r.parentId).filter((v) => Boolean(v));
        const parents = parentIds.length
            ? await this.db.tx.department.findMany({
                where: { id: { in: parentIds } },
                select: { id: true, code: true, name: true },
            })
            : [];
        const byId = new Map(parents.map((p) => [p.id, p]));
        const names = await this.records.memberNames(rows.map((r) => r.headMembershipId));
        return rows.map((r) => ({
            id: r.id,
            code: r.code,
            name: r.name,
            parent: r.parentId ? (byId.get(r.parentId) ?? null) : null,
            head: (0, records_1.ref)(r.headMembershipId, names),
            archived_at: r.archivedAt?.toISOString() ?? null,
            updated_at: r.updatedAt.toISOString(),
            version: r.version,
        }));
    }
    async toCostCentres(rows) {
        const ids = rows.map((r) => r.departmentId).filter((v) => Boolean(v));
        const departments = ids.length
            ? await this.db.tx.department.findMany({
                where: { id: { in: ids } },
                select: { id: true, code: true, name: true },
            })
            : [];
        const byId = new Map(departments.map((d) => [d.id, d]));
        return rows.map((r) => ({
            id: r.id,
            code: r.code,
            name: r.name,
            department: r.departmentId ? (byId.get(r.departmentId) ?? null) : null,
            archived_at: r.archivedAt?.toISOString() ?? null,
            updated_at: r.updatedAt.toISOString(),
            version: r.version,
        }));
    }
};
exports.OrgService = OrgService;
exports.OrgService = OrgService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        scope_service_1.ScopeService,
        records_1.Records])
], OrgService);
//# sourceMappingURL=org.service.js.map