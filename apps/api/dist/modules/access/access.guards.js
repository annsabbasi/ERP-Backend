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
exports.PermissionGuard = exports.EntitlementGuard = exports.TenantGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const contracts_1 = require("@erp/contracts");
const nestjs_cls_1 = require("nestjs-cls");
const problem_1 = require("../../common/problem");
const request_context_1 = require("../../common/request-context");
const auth_guard_1 = require("../auth/auth.guard");
const access_decorators_1 = require("./access.decorators");
const access_service_1 = require("./access.service");
const compute_access_1 = require("./compute-access");
function metaOf(reflector, context) {
    const targets = [context.getHandler(), context.getClass()];
    const get = (key) => reflector.getAllAndOverride(key, targets);
    return {
        public: get(auth_guard_1.PUBLIC) ?? false,
        permission: get(access_decorators_1.ACCESS_META.permission),
        feature: get(access_decorators_1.ACCESS_META.feature),
        signedIn: get(access_decorators_1.ACCESS_META.signedIn),
        staff: get(access_decorators_1.ACCESS_META.staff),
    };
}
/**
 * The membership is still active, the company's status lets this member in and allows the
 * action, and the member's access is loaded for the gates and for ScopeService. A token whose
 * membership has ended gets 401, so the client refreshes into a token without that company.
 */
let TenantGuard = class TenantGuard {
    reflector;
    access;
    cls;
    constructor(reflector, access, cls) {
        this.reflector = reflector;
        this.access = access;
        this.cls = cls;
    }
    async canActivate(context) {
        const meta = metaOf(this.reflector, context);
        if (meta.public || meta.staff)
            return true;
        const request = context.switchToHttp().getRequest();
        const claims = request.auth;
        if (!claims || claims.aud !== 'app')
            return true;
        if (!meta.permission && !meta.feature && !meta.signedIn) {
            // Fail closed; the route audit test stops such a route before it ships.
            throw new problem_1.ProblemException('permission_denied', 'This route declares no access rule');
        }
        if (!claims.tid || !claims.mid) {
            if (meta.permission || meta.feature) {
                throw new problem_1.ProblemException('permission_denied', 'Choose a company first');
            }
            return true;
        }
        const stamp = await this.access.stamp(claims.tid, claims.mid);
        if (!stamp ||
            stamp.membershipStatus !== 'active' ||
            !(0, contracts_1.canEnterTenant)(stamp.tenantStatus, stamp.isOwner)) {
            throw new problem_1.ProblemException('unauthenticated', 'Your access to this company has ended');
        }
        context.switchToHttp().getResponse().setHeader(contracts_1.ACCESS_VERSION_HEADER, `${stamp.pv}`);
        const access = await this.access.access(claims.tid, claims.mid, stamp);
        request.access = access;
        this.cls.set(request_context_1.CTX.access, access);
        if (meta.permission && !(0, contracts_1.allowedByTenantStatus)(access.status, access.isOwner, meta.permission)) {
            throw new problem_1.ProblemException('tenant_read_only', (0, compute_access_1.readOnlyDetail)(access.status));
        }
        return true;
    }
};
exports.TenantGuard = TenantGuard;
exports.TenantGuard = TenantGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        access_service_1.AccessService,
        nestjs_cls_1.ClsService])
], TenantGuard);
/** Gate 1: the route's feature, or a feature that unlocks its permission, is effective. */
let EntitlementGuard = class EntitlementGuard {
    reflector;
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const meta = metaOf(this.reflector, context);
        const access = context.switchToHttp().getRequest().access;
        if (!access || (!meta.feature && !meta.permission))
            return true;
        const entitled = meta.feature
            ? Boolean(access.features[meta.feature])
            : contracts_1.CATALOGUE.featuresOfPermission(meta.permission).some((f) => access.features[f]);
        if (!entitled) {
            throw new problem_1.ProblemException('feature_not_entitled', 'Your company’s plan does not include this');
        }
        return true;
    }
};
exports.EntitlementGuard = EntitlementGuard;
exports.EntitlementGuard = EntitlementGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], EntitlementGuard);
/** Gate 2: one of the member's roles (or an exception) grants the permission. */
let PermissionGuard = class PermissionGuard {
    reflector;
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const { permission } = metaOf(this.reflector, context);
        const access = context.switchToHttp().getRequest().access;
        if (!permission || !access)
            return true;
        if (!access.permissions[permission]) {
            const refusal = (0, compute_access_1.refusalOf)(access, permission);
            throw new problem_1.ProblemException(refusal.code, refusal.detail);
        }
        return true;
    }
};
exports.PermissionGuard = PermissionGuard;
exports.PermissionGuard = PermissionGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], PermissionGuard);
//# sourceMappingURL=access.guards.js.map