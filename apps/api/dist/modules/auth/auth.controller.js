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
exports.AuthController = void 0;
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
// Sign-in for company members (Part 11 §11.10.2), audience `app`.
let AuthController = class AuthController {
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
    jwks() {
        return this.tokens.jwks();
    }
    async login(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.loginPerIp, request.ip ?? 'unknown', response);
        return this.answer(request, response, await this.signIn.login('member', body, (0, http_1.clientMeta)(request)));
    }
    async verifyMfa(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.mfaPerIp, request.ip ?? 'unknown', response);
        return this.answer(request, response, await this.signIn.verifyMfa('member', body));
    }
    async refresh(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.refreshPerIp, request.ip ?? 'unknown', response);
        const presented = (0, http_1.refreshTokenOf)(request, 'app', this.config, body.refresh_token);
        if (!presented)
            throw new problem_1.ProblemException('unauthenticated', 'Sign in again');
        try {
            const started = await this.sessions.refresh(this.authDb.store('member'), presented.token);
            return (0, http_1.deliver)(request, response, 'app', this.config, started.body, started.refreshToken, presented);
        }
        catch (error) {
            (0, http_1.clearRefreshCookie)(response, 'app', this.config);
            throw error;
        }
    }
    /** Ends this session, found from the access token or the refresh token. */
    async logout(body, request, response) {
        const store = this.authDb.store('member');
        const access = (0, auth_guard_1.bearerToken)(request);
        const claims = access ? await this.tokens.verify(access, 'app') : null;
        if (claims) {
            await this.sessions.revoke(store, { userId: claims.sub, id: claims.sid }, 'signed_out');
        }
        else {
            const presented = (0, http_1.refreshTokenOf)(request, 'app', this.config, body.refresh_token);
            if (presented)
                await this.revokeByRefresh(presented.token);
        }
        (0, http_1.clearRefreshCookie)(response, 'app', this.config);
        return { status: 'done' };
    }
    async logoutAll(claims, response) {
        await this.sessions.revoke(this.authDb.store('member'), { userId: claims.sub }, 'signed_out_all');
        (0, http_1.clearRefreshCookie)(response, 'app', this.config);
        return { status: 'done' };
    }
    switch(claims, body) {
        return this.sessions.switch(this.authDb.store('member'), claims, body.membership_id);
    }
    async stepUp(request, claims, body) {
        await this.account.stepUp('member', claims, body, (0, http_1.clientMeta)(request));
        return { status: 'done' };
    }
    async forgot(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.forgotPerIp, request.ip ?? 'unknown', response);
        await this.account.forgotPassword(body.email);
        return { status: 'accepted' };
    }
    async reset(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.linkPerIp, request.ip ?? 'unknown', response);
        await this.account.resetPassword(body.token, body.password);
        return { status: 'done' };
    }
    async confirmEmail(body, request, response) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.linkPerIp, request.ip ?? 'unknown', response);
        await this.account.confirmEmailChange(body.token);
        return { status: 'done' };
    }
    answer(request, response, result) {
        if (result.response.status !== 'signed_in')
            return result.response;
        return (0, http_1.deliver)(request, response, 'app', this.config, result.response, result.refreshToken);
    }
    async revokeByRefresh(raw) {
        const store = this.authDb.store('member');
        const row = await store.t.refreshToken.findUnique({ where: { tokenHash: (0, crypto_1.sha256)(raw) } });
        const session = row ? await store.findSession(row.sessionId) : null;
        if (session)
            await this.sessions.revoke(store, { userId: session.userId, id: session.id }, 'signed_out');
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Get)('jwks'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.JwksSchema, 'Public keys that verify access tokens'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "jwks", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.LoginResponseSchema, 'Signed in, or the second factor is needed'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.LoginRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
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
], AuthController.prototype, "verifyMfa", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('refresh'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.SignedInSchema, 'A new access token; the refresh token is rotated'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.RefreshRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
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
], AuthController.prototype, "logout", null);
__decorate([
    (0, access_decorators_1.SignedIn)(),
    (0, common_1.Post)('logout-all'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Every session of this person ended'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logoutAll", null);
__decorate([
    (0, access_decorators_1.SignedIn)(),
    (0, common_1.Post)('switch'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.SignedInSchema, 'An access token for the chosen company'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.SwitchRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "switch", null);
__decorate([
    (0, access_decorators_1.SignedIn)(),
    (0, common_1.Post)('step-up'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'MFA checked again; sensitive actions are open for 10 minutes'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, auth_guard_1.Auth)()),
    __param(2, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.StepUpRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "stepUp", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('password/forgot'),
    (0, common_1.HttpCode)(202),
    (0, openapi_1.ApiZodResponse)(202, contracts_1.AcceptedSchema, 'The same answer whether or not the address has an account'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.ForgotPasswordRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "forgot", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('password/reset'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Password set; every session ended'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.ResetPasswordRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "reset", null);
__decorate([
    (0, auth_guard_1.Public)(),
    (0, common_1.Post)('email/confirm'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'The new address is in use'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.LinkTokenRequestSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "confirmEmail", null);
exports.AuthController = AuthController = __decorate([
    (0, swagger_1.ApiTags)('auth'),
    (0, common_1.Controller)('auth'),
    __param(0, (0, common_1.Inject)(auth_config_1.AUTH_CONFIG)),
    __metadata("design:paramtypes", [Object, sign_in_service_1.SignInService,
        sessions_service_1.SessionsService,
        account_service_1.AccountService,
        auth_database_service_1.AuthDatabase,
        token_service_1.TokenService,
        rate_limit_service_1.RateLimitService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map