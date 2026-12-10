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
exports.MeController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const openapi_1 = require("../../common/openapi");
const access_decorators_1 = require("../access/access.decorators");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const account_store_1 = require("./account-store");
const account_service_1 = require("./account.service");
const auth_database_service_1 = require("./auth-database.service");
const auth_guard_1 = require("./auth.guard");
// The signed-in person's own account (Part 05 §5.3.10, Part 11 §11.10.2), audience `app`.
let MeController = class MeController {
    account;
    authDb;
    constructor(account, authDb) {
        this.account = account;
        this.authDb = authDb;
    }
    me(claims) {
        return this.account.me(claims);
    }
    async memberships(claims) {
        const rows = await this.authDb.store('member').memberships(claims.sub);
        return { data: rows.map(account_store_1.summary) };
    }
    async sessions(claims) {
        return { data: await this.account.listSessions('member', claims) };
    }
    async revokeSession(claims, id) {
        await this.account.revokeSession('member', claims, id);
        return { status: 'done' };
    }
    async changePassword(claims, body) {
        await this.account.changePassword(claims, body.current_password, body.new_password);
        return { status: 'done' };
    }
    startTotp(claims) {
        return this.account.startTotp(claims);
    }
    async confirmTotp(claims, body) {
        return { recovery_codes: await this.account.confirmTotp(claims, body.code) };
    }
    async disableMfa(claims) {
        await this.account.disableMfa(claims);
        return { status: 'done' };
    }
    async recoveryCodes(claims) {
        return { recovery_codes: await this.account.regenerateRecoveryCodes(claims) };
    }
    async changeEmail(claims, body) {
        await this.account.requestEmailChange(claims, body.new_email, body.password);
        return { status: 'accepted' };
    }
};
exports.MeController = MeController;
__decorate([
    (0, common_1.Get)(),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.MeSchema, 'Profile and account security status'),
    __param(0, (0, auth_guard_1.Auth)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MeController.prototype, "me", null);
__decorate([
    (0, common_1.Get)('memberships'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.MembershipsSchema, 'Companies this person can open'),
    __param(0, (0, auth_guard_1.Auth)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "memberships", null);
__decorate([
    (0, common_1.Get)('sessions'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.SessionsSchema, 'Signed-in sessions, the current one marked'),
    __param(0, (0, auth_guard_1.Auth)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "sessions", null);
__decorate([
    (0, common_1.Delete)('sessions/:id'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'That session is signed out'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "revokeSession", null);
__decorate([
    (0, common_1.Post)('password'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Password changed; other sessions signed out'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.ChangePasswordRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "changePassword", null);
__decorate([
    (0, common_1.Post)('mfa/totp'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.TotpEnrolmentSchema, 'A new authenticator secret, active once confirmed'),
    __param(0, (0, auth_guard_1.Auth)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MeController.prototype, "startTotp", null);
__decorate([
    (0, common_1.Post)('mfa/totp/confirm'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.RecoveryCodesSchema, 'MFA is on; the recovery codes are shown once'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.TotpConfirmRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "confirmTotp", null);
__decorate([
    (0, common_1.Delete)('mfa'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'MFA turned off (needs a step-up and a 15-character password)'),
    __param(0, (0, auth_guard_1.Auth)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "disableMfa", null);
__decorate([
    (0, common_1.Post)('mfa/recovery-codes'),
    (0, common_1.HttpCode)(200),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.RecoveryCodesSchema, 'New recovery codes; the old ones stop working'),
    __param(0, (0, auth_guard_1.Auth)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "recoveryCodes", null);
__decorate([
    (0, common_1.Post)('email'),
    (0, common_1.HttpCode)(202),
    (0, openapi_1.ApiZodResponse)(202, contracts_1.AcceptedSchema, 'A confirmation link went to the new address'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(contracts_1.EmailChangeRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], MeController.prototype, "changeEmail", null);
exports.MeController = MeController = __decorate([
    (0, swagger_1.ApiTags)('me'),
    (0, access_decorators_1.SignedIn)(),
    (0, common_1.Controller)('me'),
    __metadata("design:paramtypes", [account_service_1.AccountService,
        auth_database_service_1.AuthDatabase])
], MeController);
//# sourceMappingURL=me.controller.js.map