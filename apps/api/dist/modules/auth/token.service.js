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
var TokenService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const common_1 = require("@nestjs/common");
const jose_1 = require("jose");
const auth_config_1 = require("./auth.config");
let TokenService = TokenService_1 = class TokenService {
    config;
    logger = new common_1.Logger(TokenService_1.name);
    keys;
    constructor(config) {
        this.config = config;
    }
    issuer(aud) {
        return aud === 'console'
            ? `${this.config.apiUrl}/api/platform/v1/auth`
            : `${this.config.apiUrl}/api/v1/auth`;
    }
    async sign(claims) {
        const [key] = await this.loadKeys();
        const { sub, aud, ...rest } = claims;
        const token = await new jose_1.SignJWT({ ...rest })
            .setProtectedHeader({ alg: 'EdDSA', kid: key.kid, typ: 'at+jwt' })
            .setSubject(sub)
            .setAudience(aud)
            .setIssuer(this.issuer(aud))
            .setIssuedAt()
            .setExpirationTime(`${this.config.accessTokenSeconds}s`)
            .sign(key.privateKey);
        return { token, expiresIn: this.config.accessTokenSeconds };
    }
    /** The claims of a valid token for `aud`, or null (bad signature, expired, other audience). */
    async verify(token, aud) {
        const keys = await this.loadKeys();
        try {
            const { payload } = await (0, jose_1.jwtVerify)(token, async (header) => {
                const key = keys.find((k) => k.kid === header.kid);
                if (!key)
                    throw new Error('unknown key');
                return (0, jose_1.importJWK)(key.publicJwk, 'EdDSA');
            }, {
                algorithms: ['EdDSA'],
                audience: aud,
                issuer: this.issuer(aud),
                typ: 'at+jwt',
                clockTolerance: 5,
            });
            if (typeof payload.sub !== 'string' || typeof payload.sid !== 'string')
                return null;
            return payload;
        }
        catch {
            return null;
        }
    }
    /** Public keys only, for /auth/jwks. */
    async jwks() {
        return { keys: (await this.loadKeys()).map((k) => k.publicJwk) };
    }
    loadKeys() {
        this.keys ??= this.readKeys();
        return this.keys;
    }
    async readKeys() {
        if (!this.config.jwks?.keys.length) {
            // Local-only mode without keys in .env (readAuthConfig refuses this elsewhere): one key for
            // this process. Tokens then end with it; `pnpm local:up` writes a lasting key instead.
            this.logger.warn('AUTH_JWKS is not set: using a temporary signing key for this process');
            const { privateKey, publicKey } = await (0, jose_1.generateKeyPair)('EdDSA', { crv: 'Ed25519' });
            const publicJwk = {
                ...(await (0, jose_1.exportJWK)(publicKey)),
                kid: 'temporary',
                alg: 'EdDSA',
                use: 'sig',
            };
            return [{ kid: 'temporary', privateKey, publicJwk }];
        }
        return Promise.all(this.config.jwks.keys.map(async (jwk) => {
            const kid = String(jwk.kid);
            const privateKey = (await (0, jose_1.importJWK)(jwk, 'EdDSA'));
            const { d: _d, ...rest } = jwk;
            void _d;
            return { kid, privateKey, publicJwk: { ...rest, alg: 'EdDSA', use: 'sig' } };
        }));
    }
};
exports.TokenService = TokenService;
exports.TokenService = TokenService = TokenService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(auth_config_1.AUTH_CONFIG)),
    __metadata("design:paramtypes", [Object])
], TokenService);
//# sourceMappingURL=token.service.js.map