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
exports.StaffMeController = exports.StaffAuthController = exports.PLATFORM_PREFIX = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const openapi_1 = require("../../common/openapi");
const access_decorators_1 = require("../access/access.decorators");
const problem_1 = require("../../common/problem");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const account_service_1 = require("./account.service");
const auth_database_service_1 = require("./auth-database.service");
const auth_config_1 = require("./auth.config");
const auth_guard_1 = require("./auth.guard");
const crypto_1 = require("./crypto");
const http_1 = require("./http");
const rate_limit_service_1 = require("./rate-limit.service");
const sessions_service_1 = require("./sessions.service");
const sign_in_service_1 = require("./sign-in.service");
const token_service_1 = require("./token.service");
// Platform staff sign-in (D5): built-in accounts, TOTP enrolled at the first sign-in, sessions
// ending after 30 minutes without use. Served under /api/platform/v1 (§11.9), audience `console`.
exports.PLATFORM_PREFIX = 'api/platform/v1';
let StaffAuthController = class StaffAuthController {
    config;
    signIn;
    sessions;
    account;
    authDb;
    tokens;
    limits;
    constructor(config, signIn, sessions, account, authDb, tokens, limits) {
        this.config = config;
        this.signIn = signIn;
        this.sessions = sessions;
        this.account = account;
        this.authDb = authDb;
        this.tokens = tokens;
        this.limits = limits;
    }
    async login(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.loginPerIp, `staff:${request.ip ?? 'unknown'}`, response);
        return (await this.signIn.login('staff', body, (0, http_1.clientMeta)(request))).response;
    }
    async verifyMfa(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.mfaPerIp, `staff:${request.ip ?? 'unknown'}`, response);
        const result = await this.signIn.verifyMfa('staff', body);
        if (result.response.status !== 'signed_in')
            throw new problem_1.ProblemException('mfa_invalid');
        return (0, http_1.deliver)(request, response, 'console', this.config, result.response, result.refreshToken);
    }
    async enrol(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.mfaPerIp, `staff:${request.ip ?? 'unknown'}`, response);
        const result = await this.signIn.confirmEnrolment(body);
        if (result.response.status !== 'signed_in')
            throw new problem_1.ProblemException('mfa_invalid');
        const signedIn = (0, http_1.deliver)(request, response, 'console', this.config, result.response, result.refreshToken);
        return { ...signedIn, recovery_codes: result.recoveryCodes };
    }
    async refresh(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.refreshPerIp, `staff:${request.ip ?? 'unknown'}`, response);
        const presented = (0, http_1.refreshTokenOf)(request, 'console', this.config, body.refresh_token);
        if (!presented)
            throw new problem_1.ProblemException('unauthenticated', 'Sign in again');
        try {
            const started = await this.sessions.refresh(this.authDb.store('staff'), presented.token);
            return (0, http_1.deliver)(request, response, 'console', this.config, started.body, started.refreshToken, presented);
        }
        catch (error) {
            (0, http_1.clearRefreshCookie)(response, 'console', this.config);
            throw error;
        }
    }
    async logout(body, request, response) {
        const store = this.authDb.store('staff');
        const access = (0, auth_guard_1.bearerToken)(request);
        const claims = access ? await this.tokens.verify(access, 'console') : null;
        if (claims) {
            await this.sessions.revoke(store, { userId: claims.sub, id: claims.sid }, 'signed_out');
        }
        else {
            const presented = (0, http_1.refreshTokenOf)(request, 'console', this.config, body.refresh_token);
            const row = presented
                ? await store.t.refreshToken.findUnique({ where: { tokenHash: (0, crypto_1.sha256)(presented.token) } })
                : null;
            const session = row ? await store.findSession(row.sessionId) : null;
            if (session)
                await this.sessions.revoke(store, { userId: session.userId, id: session.id }, 'signed_out');
        }
        (0, http_1.clearRefreshCookie)(response, 'console', this.config);
        return { status: 'done' };
    }
    /** The person a setup link is for, to greet them by name (§5.3.1 step 2). */
    async setupInfo(query, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.linkPerIp, `staff:${request.ip ?? 'unknown'}`, response);
        return this.account.staffSetupInfo(query.token);
    }
    async setup(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.linkPerIp, `staff:${request.ip ?? 'unknown'}`, response);
        await this.account.completeStaffSetup(body.token, body.password);
        return { status: 'done' };
    }
};
exports.StaffAuthController = StaffAuthController;
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.LoginResponseSchema, 'Staff always continue with MFA (verify or enrol)'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.LoginRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StaffAuthController.prototype, "login", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('mfa/verify'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.SignedInSchema, 'Signed in'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.MfaVerifyRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StaffAuthController.prototype, "verifyMfa", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('mfa/enrol'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StaffEnrolledSchema, 'Authenticator confirmed; signed in; recovery codes shown once'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.MfaEnrolConfirmRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StaffAuthController.prototype, "enrol", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('refresh'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.SignedInSchema, 'A new access token, unless the session has been idle 30 minutes'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.RefreshRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StaffAuthController.prototype, "refresh", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('logout'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Signed out'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.RefreshRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StaffAuthController.prototype, "logout", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Get)('setup'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StaffSetupInfoSchema, 'Who the setup link is for'),
    __param(0, (0, common_1.Query)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.LinkTokenRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StaffAuthController.prototype, "setupInfo", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('setup'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Password set; sign in to enrol the authenticator'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.StaffSetupRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StaffAuthController.prototype, "setup", null);
exports.StaffAuthController = StaffAuthController = __decorate([
    (0, swagger_1.ApiTags)('platform auth'),
    (0, auth_guard_1.ForAudience)('console'),
    (0, common_1.Controller)(`${exports.PLATFORM_PREFIX}/auth`),
    __param(0, (0, common_1.Inject)(auth_config_1.AUTH_CONFIG)),
    __metadata("design:paramtypes", [Object, sign_in_service_1.SignInService,
        sessions_service_1.SessionsService,
        account_service_1.AccountService,
        auth_database_service_1.AuthDatabase,
        token_service_1.TokenService,
        rate_limit_service_1.RateLimitService])
], StaffAuthController);
let StaffMeController = class StaffMeController {
    account;
    constructor(account) {
        this.account = account;
    }
    me(claims) {
        return this.account.staffMe(claims);
    }
    /** Step-up (Part 03 §3.3.1): MFA again before sensitive actions; valid for 10 minutes. */
    async stepUp(request, claims, body) {
        await this.account.stepUp('staff', claims, body, (0, http_1.clientMeta)(request));
        return { status: 'done' };
    }
};
exports.StaffMeController = StaffMeController;
__decorate([
    (0, common_1.Get)(),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StaffMeSchema, 'The signed-in staff member and their roles'),
    __param(0, (0, auth_guard_1.Auth)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StaffMeController.prototype, "me", null);
__decorate([
    (0, common_1.Post)('step-up'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'MFA checked again; sensitive actions are open for 10 minutes'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, auth_guard_1.Auth)()),
    __param(2, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.StepUpRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StaffMeController.prototype, "stepUp", null);
exports.StaffMeController = StaffMeController = __decorate([
    (0, swagger_1.ApiTags)('platform me'),
    (0, auth_guard_1.ForAudience)('console'),
    (0, access_decorators_1.SignedIn)(),
    (0, common_1.Controller)(`${exports.PLATFORM_PREFIX}/me`),
    __metadata("design:paramtypes", [account_service_1.AccountService])
], StaffMeController);
//# sourceMappingURL=staff-auth.controller.js.map