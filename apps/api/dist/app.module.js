"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const nestjs_cls_1 = require("nestjs-cls");
const problem_filter_1 = require("./common/problem.filter");
const request_context_1 = require("./common/request-context");
const access_module_1 = require("./modules/access/access.module");
const auth_module_1 = require("./modules/auth/auth.module");
const database_module_1 = require("./modules/database/database.module");
const flags_module_1 = require("./modules/flags/flags.module");
const health_module_1 = require("./modules/health/health.module");
const budgets_module_1 = require("./modules/budgets/budgets.module");
const inventory_module_1 = require("./modules/inventory/inventory.module");
const pricing_module_1 = require("./modules/pricing/pricing.module");
const org_module_1 = require("./modules/org/org.module");
const parties_module_1 = require("./modules/parties/parties.module");
const platform_module_1 = require("./modules/platform/platform.module");
const redis_service_1 = require("./modules/redis/redis.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        // Guards run in import order: authentication, then the release flags (an unfinished route is
        // not found for everyone), then the access gates.
        imports: [
            nestjs_cls_1.ClsModule.forRoot(request_context_1.clsOptions),
            redis_service_1.RedisModule,
            database_module_1.DatabaseModule,
            auth_module_1.AuthModule,
            flags_module_1.FlagsModule,
            access_module_1.AccessModule,
            parties_module_1.PartiesModule,
            org_module_1.OrgModule,
            budgets_module_1.BudgetsModule,
            inventory_module_1.InventoryModule,
            pricing_module_1.PricingModule,
            platform_module_1.PlatformModule,
            health_module_1.HealthModule,
        ],
        providers: [problem_filter_1.ProblemFilter],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map