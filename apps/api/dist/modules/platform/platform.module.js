"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlatformModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const auth_module_1 = require("../auth/auth.module");
const approvals_service_1 = require("./approvals.service");
const catalogue_service_1 = require("./catalogue.service");
const platform_audit_service_1 = require("./platform-audit.service");
const platform_database_service_1 = require("./platform-database.service");
const platform_controllers_1 = require("./platform.controllers");
const staff_access_service_1 = require("./staff-access.service");
const staff_service_1 = require("./staff.service");
const versions_service_1 = require("./versions.service");
// Platform Console I (Part 03 §3.2–3.3, §3.11, §3.17): staff, catalogue, plans, industry
// templates, country packs, four-eyes approvals and the platform audit log, over the
// app_platform connection. Imported after the access module, so the staff guard runs after
// authentication and the release flags.
let PlatformModule = class PlatformModule {
};
exports.PlatformModule = PlatformModule;
exports.PlatformModule = PlatformModule = __decorate([
    (0, common_1.Module)({
        imports: [auth_module_1.AuthModule],
        controllers: [platform_controllers_1.ConsoleController, platform_controllers_1.StaffController, platform_controllers_1.CatalogueController, platform_controllers_1.GovernanceController],
        providers: [
            platform_database_service_1.PlatformDatabase,
            staff_access_service_1.StaffAccessService,
            platform_audit_service_1.PlatformAuditService,
            approvals_service_1.ApprovalsService,
            catalogue_service_1.CatalogueService,
            versions_service_1.VersionsService,
            staff_service_1.StaffService,
            { provide: core_1.APP_GUARD, useClass: staff_access_service_1.StaffPermissionGuard },
        ],
    })
], PlatformModule);
//# sourceMappingURL=platform.module.js.map