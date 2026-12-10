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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccessController = void 0;
exports.menuOf = menuOf;
exports.toMeAccess = toMeAccess;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const openapi_1 = require("../../common/openapi");
const access_decorators_1 = require("./access.decorators");
/**
 * The navigation of Part 05 §5.5.1: an entry shows when its feature is effective and the member
 * holds the permission it names; groups without entries are left out; registry order.
 */
function menuOf(access) {
    const groups = new Map();
    for (const module of contracts_1.CATALOGUE.modules) {
        for (const feature of module.features) {
            if (!access.features[feature.key])
                continue;
            for (const entry of feature.menu) {
                if (!access.permissions[entry.requires])
                    continue;
                const list = groups.get(module.group) ?? [];
                if (!list.some((e) => e.path === entry.path)) {
                    list.push({
                        path: entry.path,
                        label: entry.label,
                        feature: feature.key,
                        requires: entry.requires,
                    });
                }
                groups.set(module.group, list);
            }
        }
    }
    return [...groups].map(([group, entries]) => ({ group, entries }));
}
function toMeAccess(access) {
    return contracts_1.MeAccessSchema.parse({
        tenant: { id: access.tenantId, code: access.tenantCode, status: access.status },
        membership_id: access.membershipId,
        is_owner: access.isOwner,
        pv: access.pv,
        valid_until: access.validUntil,
        features: Object.entries(access.features).map(([key, state]) => ({ key, state })),
        permissions: access.permissions,
        menu: menuOf(access),
        // Role home pages and quick-create items arrive with the role workspaces (Stage 7).
        home: 'home',
        quick_create: [],
    });
}
let AccessController = class AccessController {
    /** Effective access in the current company (Part 10 §10.7.5): what the client builds menus from. */
    get(access) {
        return toMeAccess(access);
    }
};
exports.AccessController = AccessController;
__decorate([
    (0, common_1.Get)('access'),
    (0, access_decorators_1.SignedIn)(),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.MeAccessSchema, 'Features, permissions with scopes, menu and home page'),
    __param(0, (0, access_decorators_1.CurrentAccess)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Object)
], AccessController.prototype, "get", null);
exports.AccessController = AccessController = __decorate([
    (0, swagger_1.ApiTags)('me'),
    (0, common_1.Controller)('me')
], AccessController);
//# sourceMappingURL=access.controller.js.map