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
exports.CurrentStaff = exports.StaffPermissionGuard = exports.StaffAccessService = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const contracts_1 = require("@erp/contracts");
const problem_1 = require("../../common/problem");
const access_decorators_1 = require("../access/access.decorators");
const redis_service_1 = require("../redis/redis.service");
const platform_database_service_1 = require("./platform-database.service");
const CACHE_SECONDS = () => Number(process.env.ACCESS_STAMP_SECONDS ?? 15);
let StaffAccessService = class StaffAccessService {
    platform;
    redis;
    constructor(platform, redis) {
        this.platform = platform;
        this.redis = redis;
    }
    /** The active staff member's context, or null when they are not active any more. */
    async load(staffId) {
        const key = this.key(staffId);
        const cached = await this.redis.client.get(key);
        let stamp = cached
            ? JSON.parse(cached)
            : undefined;
        if (stamp === undefined) {
            const user = await this.platform.db.staffUser.findUnique({
                where: { id: staffId },
                select: { name: true, status: true, roles: { select: { roleKey: true } } },
            });
            stamp = user
                ? { name: user.name, status: user.status, roles: user.roles.map((r) => r.roleKey) }
                : null;
            await this.redis.client.set(key, JSON.stringify(stamp), 'EX', CACHE_SECONDS());
        }
        if (!stamp || stamp.status !== 'active')
            return null;
        const roles = stamp.roles.filter((r) => contracts_1.STAFF_ROLES.includes(r));
        return { id: staffId, name: stamp.name, roles, permissions: (0, contracts_1.staffPermissionsOf)(roles) };
    }
    /** Forget a staff member's cached roles at once (after a role change or deactivation). */
    async forget(staffId) {
        await this.redis.client.del(this.key(staffId));
    }
    key(staffId) {
        return this.redis.key('access', 'staff', staffId);
    }
};
exports.StaffAccessService = StaffAccessService;
exports.StaffAccessService = StaffAccessService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [platform_database_service_1.PlatformDatabase,
        redis_service_1.RedisService])
], StaffAccessService);
/**
 * Console routes name the staff permissions that open them (@StaffPermission, any of them).
 * The staff member must still be active; their context is kept for the handler.
 */
let StaffPermissionGuard = class StaffPermissionGuard {
    reflector;
    access;
    constructor(reflector, access) {
        this.reflector = reflector;
        this.access = access;
    }
    async canActivate(context) {
        const needed = this.reflector.getAllAndOverride(access_decorators_1.ACCESS_META.staff, [context.getHandler(), context.getClass()]);
        if (!needed)
            return true;
        const request = context.switchToHttp().getRequest();
        const claims = request.auth;
        if (!claims || claims.aud !== 'console')
            throw new problem_1.ProblemException('unauthenticated');
        const staff = await this.access.load(claims.sub);
        if (!staff)
            throw new problem_1.ProblemException('unauthenticated', 'Your console access has ended');
        if (!needed.some((p) => staff.permissions[p])) {
            throw new problem_1.ProblemException('permission_denied', 'Your staff role does not allow this');
        }
        request.staff = staff;
        return true;
    }
};
exports.StaffPermissionGuard = StaffPermissionGuard;
exports.StaffPermissionGuard = StaffPermissionGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        StaffAccessService])
], StaffPermissionGuard);
/** The calling staff member (on routes with @StaffPermission). */
exports.CurrentStaff = (0, common_1.createParamDecorator)((_, ctx) => {
    const staff = ctx.switchToHttp().getRequest().staff;
    if (!staff)
        throw new problem_1.ProblemException('permission_denied');
    return staff;
});
//# sourceMappingURL=staff-access.service.js.map