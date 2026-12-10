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
exports.LimitsService = void 0;
exports.effectiveLimit = effectiveLimit;
const common_1 = require("@nestjs/common");
const contracts_1 = require("@erp/contracts");
const problem_1 = require("../../common/problem");
const database_service_1 = require("../database/database.service");
/** The limit in force from a tenant's rows, or null when none is set (unlimited). */
function effectiveLimit(rows, now) {
    const live = rows.filter((r) => !r.valid_to || r.valid_to > now);
    const of = (source) => live.filter((r) => r.source === source).map((r) => Number(r.value));
    const manual = of('manual');
    if (manual.length)
        return Math.max(...manual);
    const base = [...of('plan'), ...of('template')];
    const addons = of('addon').reduce((sum, v) => sum + v, 0);
    if (!base.length && !addons)
        return null;
    return (base.length ? Math.max(...base) : 0) + addons;
}
const MESSAGES = {
    'users.max': (u, l) => `Seat limit reached (${u}/${l}). Ask your Owner to add seats.`,
    'branches.max': (u, l) => `Branch limit reached (${u}/${l}). Ask your Owner to request more.`,
};
let LimitsService = class LimitsService {
    db;
    constructor(db) {
        this.db = db;
    }
    async limitOf(key) {
        const rows = await this.db.tx.$queryRaw `
      SELECT value, source, valid_to FROM platform.current_tenant_limits WHERE limit_key = ${key}`;
        return effectiveLimit(rows, new Date());
    }
    /** Usage of the limits this stage can count; modules pass their own count for the rest. */
    async usage(key) {
        const count = async (rows) => (await rows)[0]?.n ?? 0;
        switch (key) {
            case 'users.max': // seats: invited, active and suspended members (Part 04 §4.8.2)
                return count(this.db.tx.$queryRaw `
          SELECT count(*)::int AS n FROM app.memberships
          WHERE kind IN ('member', 'device') AND status IN ('invited', 'active', 'suspended')`);
            case 'branches.max':
                return count(this.db.tx.$queryRaw `
          SELECT count(*)::int AS n FROM app.branches WHERE status = 'active' AND archived_at IS NULL`);
            default:
                throw new Error(`No usage count for ${key}; pass { used }`);
        }
    }
    /**
     * Refuses with limit_reached (and the key, usage and limit) when adding would pass the limit,
     * or its grace; `warn` is true past the warning share.
     */
    async check(key, options = {}) {
        const adding = options.adding ?? 1;
        // One after the other: both run on the request's transaction.
        const limit = await this.limitOf(key);
        const used = options.used ?? (await this.usage(key));
        if (limit === null)
            return { used, limit, warn: false };
        const policy = contracts_1.LIMIT_POLICIES[key] ?? {};
        if (used + adding > Math.floor(limit * (1 + (policy.grace ?? 0)))) {
            const message = MESSAGES[key]?.(used, limit) ?? `Limit reached for ${key} (${used}/${limit})`;
            throw new problem_1.ProblemException('limit_reached', message, { limit: { key, used, limit } });
        }
        const warn = policy.warnAt !== undefined && used + adding >= limit * policy.warnAt;
        return { used, limit, warn };
    }
};
exports.LimitsService = LimitsService;
exports.LimitsService = LimitsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], LimitsService);
//# sourceMappingURL=limits.service.js.map