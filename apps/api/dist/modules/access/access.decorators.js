"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CurrentAccess = exports.SignedIn = exports.ACCESS_META = void 0;
exports.RequirePermission = RequirePermission;
exports.RequireFeature = RequireFeature;
exports.StaffPermission = StaffPermission;
const common_1 = require("@nestjs/common");
const contracts_1 = require("@erp/contracts");
const problem_1 = require("../../common/problem");
// How a route says who may call it (Part 10 §10.7.4). Every route that is not @Public() carries
// exactly one rule; the route audit test fails the build otherwise.
exports.ACCESS_META = {
    permission: 'erp:require-permission',
    feature: 'erp:require-feature',
    signedIn: 'erp:signed-in',
    staff: 'erp:staff-permission',
};
/** Gates 1 and 2 (Part 02 §2.12): a feature that unlocks the key is effective, a role grants it. */
function RequirePermission(permission) {
    if (!contracts_1.CATALOGUE.permissionKeys.includes(permission)) {
        throw new Error(`RequirePermission: ${permission} is not in the registry`);
    }
    return (0, common_1.SetMetadata)(exports.ACCESS_META.permission, permission);
}
/** Gate 1 for a route that belongs to one feature, for example the waiter app's order screen. */
function RequireFeature(feature) {
    if (!contracts_1.CATALOGUE.getFeature(feature)) {
        throw new Error(`RequireFeature: ${feature} is not in the registry`);
    }
    return (0, common_1.SetMetadata)(exports.ACCESS_META.feature, feature);
}
/** Any signed-in person, about their own account (profile, sessions, MFA, /me/access). */
const SignedIn = () => (0, common_1.SetMetadata)(exports.ACCESS_META.signedIn, true);
exports.SignedIn = SignedIn;
/** A Platform Console route and the staff permissions that open it, any of them (Part 03 §3.2.1). */
function StaffPermission(...permissions) {
    for (const p of permissions) {
        if (!contracts_1.STAFF_PERMISSIONS.includes(p)) {
            throw new Error(`StaffPermission: ${p} is not a staff permission`);
        }
    }
    return (0, common_1.SetMetadata)(exports.ACCESS_META.staff, permissions);
}
/** The caller's effective access in the current company. */
exports.CurrentAccess = (0, common_1.createParamDecorator)((_, ctx) => {
    const access = ctx.switchToHttp().getRequest().access;
    if (!access)
        throw new problem_1.ProblemException('permission_denied', 'Choose a company first');
    return access;
});
//# sourceMappingURL=access.decorators.js.map