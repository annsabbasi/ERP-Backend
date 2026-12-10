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
exports.AccessService = void 0;
const common_1 = require("@nestjs/common");
const db_1 = require("@erp/db");
const database_service_1 = require("../database/database.service");
const redis_service_1 = require("../redis/redis.service");
const compute_access_1 = require("./compute-access");
// Loads a member's access and caches it (Part 10 §10.7.3). Two layers:
//
// - The stamp: membership status, tenant status, Owner or not, and the two versions. Read on
//   every company request, cached 15 seconds, so a removed permission, a suspended member or a
//   suspended company is refused within 15 seconds whatever the token says (AC-U07: 60).
// - The access itself, cached under (tenant, membership, pv, status) for at most a minute, and
//   no longer than until an entitlement, trial or exception ends.
const ACCESS_SECONDS = 60;
const stampSeconds = () => Number(process.env.ACCESS_STAMP_SECONDS ?? 15);
let AccessService = class AccessService {
    db;
    redis;
    constructor(db, redis) {
        this.db = db;
        this.redis = redis;
    }
    async stamp(tenantId, membershipId) {
        const key = this.stampKey(tenantId, membershipId);
        const cached = await this.redis.client.get(key);
        if (cached)
            return JSON.parse(cached);
        const stamp = await (0, db_1.withTenant)(this.db.client, tenantId, (tx) => this.readStamp(tx, membershipId));
        await this.redis.client.set(key, JSON.stringify(stamp), 'EX', stampSeconds());
        return stamp;
    }
    async access(tenantId, membershipId, stamp) {
        const key = this.redis.key('access', 'member', tenantId, membershipId, `${stamp.pv}`, stamp.tenantStatus);
        const cached = await this.redis.client.get(key);
        if (cached)
            return JSON.parse(cached);
        const access = await (0, db_1.withTenant)(this.db.client, tenantId, (tx) => this.compute(tx, tenantId, membershipId, stamp));
        const untilChange = access.validUntil
            ? Math.ceil((Date.parse(access.validUntil) - Date.now()) / 1000)
            : ACCESS_SECONDS;
        await this.redis.client.set(key, JSON.stringify(access), 'EX', Math.max(1, Math.min(ACCESS_SECONDS, untilChange)));
        return access;
    }
    /** Forget a member's stamp at once, for writes that should not wait 15 seconds. */
    async forget(tenantId, membershipId) {
        await this.redis.client.del(this.stampKey(tenantId, membershipId));
    }
    stampKey(tenantId, membershipId) {
        return this.redis.key('access', 'stamp', tenantId, membershipId);
    }
    async readStamp(tx, membershipId) {
        const [row] = await tx.$queryRaw `
      SELECT m.status, m.permissions_version, t.code AS tenant_code, t.status AS tenant_status,
             t.entitlements_version,
             EXISTS (SELECT 1 FROM app.membership_roles mr
                     JOIN app.roles r ON r.tenant_id = mr.tenant_id AND r.id = mr.role_id
                     WHERE mr.tenant_id = m.tenant_id AND mr.membership_id = m.id
                       AND r.key = 'owner' AND r.is_protected AND r.archived_at IS NULL) AS is_owner
      FROM app.memberships m CROSS JOIN platform.current_tenant t
      WHERE m.id = ${membershipId}::uuid`;
        if (!row)
            return null;
        return {
            membershipStatus: row.status,
            tenantStatus: row.tenant_status,
            tenantCode: row.tenant_code,
            isOwner: row.is_owner,
            permissionsVersion: row.permissions_version,
            entitlementsVersion: row.entitlements_version,
            pv: row.permissions_version + row.entitlements_version,
        };
    }
    async compute(tx, tenantId, membershipId, stamp) {
        const [membership] = await tx.$queryRaw `
      SELECT m.primary_branch_id::text, m.department_id::text, b.legal_entity_id::text
      FROM app.memberships m
      LEFT JOIN app.branches b ON b.tenant_id = m.tenant_id AND b.id = m.primary_branch_id
      WHERE m.id = ${membershipId}::uuid`;
        const entitlements = await tx.$queryRaw `SELECT feature_key, state, source, valid_from, valid_to FROM platform.current_tenant_entitlements`;
        const roleGrants = await tx.$queryRaw `
      SELECT g.permission_key, g.scope_type, g.thresholds, mr.scope_values
      FROM app.membership_roles mr
      JOIN app.roles r ON r.tenant_id = mr.tenant_id AND r.id = mr.role_id AND r.archived_at IS NULL
      JOIN app.role_grants g ON g.tenant_id = r.tenant_id AND g.role_id = r.id
      WHERE mr.membership_id = ${membershipId}::uuid`;
        const exceptions = await tx.$queryRaw `
      SELECT permission_key, effect, scope_type, scope_values, expires_at
      FROM app.membership_exceptions
      WHERE membership_id = ${membershipId}::uuid AND expires_at > now()`;
        const departments = await tx.$queryRaw `
      SELECT id::text, parent_id::text FROM app.departments`;
        const led = await tx.$queryRaw `
      SELECT DISTINCT tm.membership_id::text
      FROM app.teams t JOIN app.team_members tm ON tm.tenant_id = t.tenant_id AND tm.team_id = t.id
      WHERE t.lead_membership_id = ${membershipId}::uuid`;
        return (0, compute_access_1.computeAccess)({
            now: new Date(),
            tenant: {
                id: tenantId,
                code: stamp.tenantCode,
                status: stamp.tenantStatus,
                entitlementsVersion: stamp.entitlementsVersion,
            },
            membership: {
                id: membershipId,
                permissionsVersion: stamp.permissionsVersion,
                primaryBranchId: membership?.primary_branch_id ?? null,
                departmentId: membership?.department_id ?? null,
                primaryLegalEntityId: membership?.legal_entity_id ?? null,
            },
            isOwner: stamp.isOwner,
            entitlements: entitlements.map((e) => ({
                featureKey: e.feature_key,
                state: e.state,
                source: e.source,
                validFrom: e.valid_from,
                validTo: e.valid_to,
            })),
            roleGrants: roleGrants.map((g) => ({
                permissionKey: g.permission_key,
                scopeType: g.scope_type,
                thresholds: g.thresholds,
                scopeValues: g.scope_values,
            })),
            exceptions: exceptions.map((e) => ({
                permissionKey: e.permission_key,
                effect: e.effect,
                scopeType: e.scope_type,
                scopeValues: e.scope_values,
                expiresAt: e.expires_at,
            })),
            departments: departments.map((d) => ({ id: d.id, parentId: d.parent_id })),
            ledTeamMemberIds: led.map((l) => l.membership_id),
        });
    }
};
exports.AccessService = AccessService;
exports.AccessService = AccessService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        redis_service_1.RedisService])
], AccessService);
//# sourceMappingURL=access.service.js.map