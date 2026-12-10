"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const account_service_1 = require("./account.service");
const auth_database_service_1 = require("./auth-database.service");
const auth_config_1 = require("./auth.config");
const auth_controller_1 = require("./auth.controller");
const auth_guard_1 = require("./auth.guard");
const links_service_1 = require("./links.service");
const mailer_service_1 = require("./mailer.service");
const me_controller_1 = require("./me.controller");
const mfa_service_1 = require("./mfa.service");
const rate_limit_service_1 = require("./rate-limit.service");
const sessions_service_1 = require("./sessions.service");
const sign_in_service_1 = require("./sign-in.service");
const staff_accounts_service_1 = require("./staff-accounts.service");
const staff_auth_controller_1 = require("./staff-auth.controller");
const token_service_1 = require("./token.service");
// Identity, sessions and MFA (Part 05, Part 10 §10.6). AuthDatabase, the app_auth connection, is
// deliberately not exported: no other module reaches sign-in secrets (ADR 0008).
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        controllers: [auth_controller_1.AuthController, me_controller_1.MeController, staff_auth_controller_1.StaffAuthController, staff_auth_controller_1.StaffMeController],
        providers: [
            { provide: auth_config_1.AUTH_CONFIG, useFactory: () => (0, auth_config_1.readAuthConfig)() },
            auth_database_service_1.AuthDatabase,
            token_service_1.TokenService,
            sessions_service_1.SessionsService,
            mfa_service_1.MfaService,
            links_service_1.LinksService,
            mailer_service_1.MailerService,
            rate_limit_service_1.RateLimitService,
            sign_in_service_1.SignInService,
            account_service_1.AccountService,
            staff_accounts_service_1.StaffAccountsService,
            { provide: core_1.APP_GUARD, useClass: auth_guard_1.AuthGuard },
        ],
        exports: [token_service_1.TokenService, sessions_service_1.SessionsService, mailer_service_1.MailerService, staff_accounts_service_1.StaffAccountsService],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map