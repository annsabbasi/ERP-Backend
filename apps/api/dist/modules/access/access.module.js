"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccessModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const access_controller_1 = require("./access.controller");
const access_guards_1 = require("./access.guards");
const access_service_1 = require("./access.service");
const limits_service_1 = require("./limits.service");
const scope_service_1 = require("./scope.service");
// The access engine (Part 10 §10.7). Imported after AuthModule and FlagsModule, so its global
// guards run after authentication and after unfinished routes are hidden; their order here is
// the gate order.
let AccessModule = class AccessModule {
};
exports.AccessModule = AccessModule;
exports.AccessModule = AccessModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        controllers: [access_controller_1.AccessController],
        providers: [
            access_service_1.AccessService,
            scope_service_1.ScopeService,
            limits_service_1.LimitsService,
            { provide: core_1.APP_GUARD, useClass: access_guards_1.TenantGuard },
            { provide: core_1.APP_GUARD, useClass: access_guards_1.EntitlementGuard },
            { provide: core_1.APP_GUARD, useClass: access_guards_1.PermissionGuard },
        ],
        exports: [access_service_1.AccessService, scope_service_1.ScopeService, limits_service_1.LimitsService],
    })
], AccessModule);
//# sourceMappingURL=access.module.js.map