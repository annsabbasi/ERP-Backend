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
exports.PlatformAuditService = void 0;
const common_1 = require("@nestjs/common");
const contracts_1 = require("@erp/contracts");
const db_1 = require("@erp/db");
const nestjs_cls_1 = require("nestjs-cls");
const platform_database_service_1 = require("./platform-database.service");
const json = (value) => value === undefined || value === null ? null : JSON.stringify(value);
let PlatformAuditService = class PlatformAuditService {
    platform;
    cls;
    constructor(platform, cls) {
        this.platform = platform;
        this.cls = cls;
    }
    /** Appends one entry inside `tx`, so the entry and the change commit together. */
    async write(tx, entry) {
        let correlation;
        try {
            correlation = this.cls.getId() ?? null;
        }
        catch {
            correlation = null; // outside a request (commands, tests)
        }
        await tx.$queryRaw `
      SELECT platform.append_audit(${(0, contracts_1.uuidv7)()}::uuid, ${entry.actor}::uuid, ${entry.action},
        ${entry.targetTenantId ?? null}::uuid, ${entry.targetType}, ${entry.targetId},
        ${json(entry.before)}::jsonb, ${json(entry.after)}::jsonb, ${entry.reason},
        ${correlation}, ${entry.result ?? 'success'})`;
    }
    async list(viewer, query) {
        const rows = await this.rows(viewer, query, query.limit + 1);
        const page = rows.slice(0, query.limit);
        return {
            data: page.map(toEntry),
            next_cursor: rows.length > query.limit ? String(page[page.length - 1].seq) : null,
        };
    }
    /** The export (Owner and Auditor): up to 10,000 entries as CSV. */
    async csv(viewer, query) {
        const rows = await this.rows(viewer, query, 10_000);
        const header = [
            'seq',
            'at',
            'actor',
            'action',
            'target_type',
            'target_id',
            'target_tenant_id',
            'reason',
            'result',
            'before',
            'after',
            'correlation_id',
        ];
        const cell = (v) => {
            const s = v === null || v === undefined ? '' : typeof v === 'string' ? v : JSON.stringify(v);
            // Quote everything; neutralise spreadsheet formulas (CSV injection).
            const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
            return `"${safe.replace(/"/g, '""')}"`;
        };
        const lines = rows.map((r) => [
            r.seq.toString(),
            r.at.toISOString(),
            r.actor_name ?? r.actor_staff_id ?? 'system',
            r.action,
            r.target_type,
            r.target_id,
            r.target_tenant_id,
            r.reason,
            r.result,
            r.before,
            r.after,
            r.correlation_id,
        ]
            .map(cell)
            .join(','));
        return [header.join(','), ...lines].join('\r\n') + '\r\n';
    }
    async rows(viewer, q, limit) {
        const where = [];
        // What this staff member may see (§3.2.1 last row).
        if (!viewer.permissions['audit.view']) {
            const scopes = [];
            if (viewer.permissions['audit.view_own'])
                scopes.push(db_1.Prisma.sql `l.actor_staff_id = ${viewer.id}::uuid`);
            if (viewer.permissions['audit.view_billing'])
                scopes.push(db_1.Prisma.sql `l.action LIKE 'billing.%'`);
            if (viewer.permissions['audit.view_ops'])
                scopes.push(db_1.Prisma.sql `l.action LIKE 'ops.%'`);
            where.push(scopes.length ? db_1.Prisma.sql `(${db_1.Prisma.join(scopes, ' OR ')})` : db_1.Prisma.sql `false`);
        }
        if (q.cursor)
            where.push(db_1.Prisma.sql `l.seq < ${BigInt(q.cursor)}`);
        if (q.actor)
            where.push(db_1.Prisma.sql `l.actor_staff_id = ${q.actor}::uuid`);
        if (q.action)
            where.push(db_1.Prisma.sql `(l.action = ${q.action} OR l.action LIKE ${`${q.action.replace(/[%_\\]/g, '\\$&')}%`})`);
        if (q.target_type)
            where.push(db_1.Prisma.sql `l.target_type = ${q.target_type}`);
        if (q.target_id)
            where.push(db_1.Prisma.sql `l.target_id = ${q.target_id}`);
        if (q.from)
            where.push(db_1.Prisma.sql `l.at >= ${new Date(q.from)}`);
        if (q.to)
            where.push(db_1.Prisma.sql `l.at < ${new Date(q.to)}`);
        const filter = where.length ? db_1.Prisma.sql `WHERE ${db_1.Prisma.join(where, ' AND ')}` : db_1.Prisma.empty;
        return this.platform.db.$queryRaw `
      SELECT l.seq, l.id::text, l.at, l.actor_staff_id::text, s.name AS actor_name, l.action,
             l.target_tenant_id::text, l.target_type, l.target_id, l.before, l.after, l.reason,
             l.correlation_id, l.result
      FROM platform.platform_audit_log l
      LEFT JOIN platform.staff_users s ON s.id = l.actor_staff_id
      ${filter}
      ORDER BY l.seq DESC
      LIMIT ${limit}`;
    }
};
exports.PlatformAuditService = PlatformAuditService;
exports.PlatformAuditService = PlatformAuditService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [platform_database_service_1.PlatformDatabase,
        nestjs_cls_1.ClsService])
], PlatformAuditService);
function toEntry(r) {
    return {
        seq: r.seq.toString(),
        id: r.id,
        at: r.at.toISOString(),
        actor: r.actor_staff_id ? { id: r.actor_staff_id, name: r.actor_name ?? 'Unknown' } : null,
        action: r.action,
        target_tenant_id: r.target_tenant_id,
        target_type: r.target_type,
        target_id: r.target_id,
        before: r.before ?? null,
        after: r.after ?? null,
        reason: r.reason,
        correlation_id: r.correlation_id,
        result: r.result,
    };
}
//# sourceMappingURL=platform-audit.service.js.map