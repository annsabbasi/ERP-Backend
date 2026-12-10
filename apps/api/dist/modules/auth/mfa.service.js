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
exports.MfaService = void 0;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
const auth_config_1 = require("./auth.config");
const crypto_1 = require("./crypto");
const recovery_codes_1 = require("./recovery-codes");
const totp_1 = require("./totp");
// TOTP factors and recovery codes (§5.3.9, §10.6). Secrets are kept encrypted (AES-256-GCM);
// recovery codes as keyed hashes; a code is accepted once.
let MfaService = class MfaService {
    secretKey;
    codeKey;
    constructor(config) {
        // Local-only mode without a key in .env: one for this process (enrolments end with it).
        const master = config.encryptionKey ?? (0, node_crypto_1.randomBytes)(32);
        this.secretKey = (0, crypto_1.deriveKey)(master, 'totp-secrets');
        this.codeKey = (0, crypto_1.deriveKey)(master, 'recovery-codes');
    }
    /** The confirmed TOTP factor, if any. */
    activeFactor(store, userId) {
        return store.t.mfaFactor.findFirst({
            where: { userId, kind: 'totp', confirmedAt: { not: null }, disabledAt: null },
        });
    }
    async isEnrolled(store, userId) {
        return (await this.activeFactor(store, userId)) !== null;
    }
    /** Starts an enrolment: a new secret, stored but not active until a code confirms it. */
    async startEnrolment(store, userId, account, issuer) {
        await store.t.mfaFactor.deleteMany({ where: { userId, confirmedAt: null } });
        const secret = (0, totp_1.newTotpSecret)();
        const factor = await store.t.mfaFactor.create({
            data: {
                userId,
                kind: 'totp',
                secret: new Uint8Array((0, crypto_1.encrypt)(this.secretKey, secret)),
                label: 'Authenticator app',
            },
        });
        return { factorId: factor.id, secret, uri: (0, totp_1.otpauthUri)(secret, issuer, account) };
    }
    /** Confirms the pending enrolment with a first code; returns the new recovery codes. */
    async confirmEnrolment(store, userId, code) {
        const pending = await store.t.mfaFactor.findFirst({
            where: { userId, kind: 'totp', confirmedAt: null, disabledAt: null },
            orderBy: { createdAt: 'desc' },
        });
        if (!pending?.secret)
            return null;
        const step = (0, totp_1.verifyTotp)((0, crypto_1.decrypt)(this.secretKey, Buffer.from(pending.secret)), code);
        if (step === null)
            return null;
        const now = new Date();
        await store.t.mfaFactor.updateMany({
            where: { userId, kind: 'totp', confirmedAt: { not: null }, disabledAt: null },
            data: { disabledAt: now },
        });
        await store.t.mfaFactor.update({
            where: { id: pending.id },
            data: { confirmedAt: now, lastUsedAt: now, lastUsedStep: step },
        });
        return this.replaceRecoveryCodes(store, userId);
    }
    /** Checks a TOTP code or a recovery code against the active factor, once. */
    async check(store, userId, input) {
        if (input.code) {
            const factor = await this.activeFactor(store, userId);
            if (!factor?.secret)
                return null;
            const step = (0, totp_1.verifyTotp)((0, crypto_1.decrypt)(this.secretKey, Buffer.from(factor.secret)), input.code, {
                lastStep: factor.lastUsedStep,
            });
            if (step === null)
                return null;
            // Conditional update: two requests with the same code cannot both succeed.
            const used = await store.t.mfaFactor.updateMany({
                where: { id: factor.id, OR: [{ lastUsedStep: null }, { lastUsedStep: { lt: step } }] },
                data: { lastUsedStep: step, lastUsedAt: new Date() },
            });
            return used.count === 1 ? 'otp' : null;
        }
        if (input.recovery_code) {
            const used = await store.t.recoveryCode.updateMany({
                where: {
                    userId,
                    codeHash: (0, recovery_codes_1.hashRecoveryCode)(this.codeKey, input.recovery_code),
                    usedAt: null,
                },
                data: { usedAt: new Date() },
            });
            return used.count === 1 ? 'recovery' : null;
        }
        return null;
    }
    async replaceRecoveryCodes(store, userId) {
        const codes = (0, recovery_codes_1.newRecoveryCodes)();
        await store.t.recoveryCode.deleteMany({ where: { userId } });
        await store.t.recoveryCode.createMany({
            data: codes.map((code) => ({ userId, codeHash: (0, recovery_codes_1.hashRecoveryCode)(this.codeKey, code) })),
        });
        return codes;
    }
    async disable(store, userId) {
        await store.t.mfaFactor.updateMany({
            where: { userId, disabledAt: null },
            data: { disabledAt: new Date() },
        });
        await store.t.recoveryCode.deleteMany({ where: { userId } });
    }
};
exports.MfaService = MfaService;
exports.MfaService = MfaService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(auth_config_1.AUTH_CONFIG)),
    __metadata("design:paramtypes", [Object])
], MfaService);
//# sourceMappingURL=mfa.service.js.map