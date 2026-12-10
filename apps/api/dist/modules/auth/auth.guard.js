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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthGuard = exports.Auth = exports.ForAudience = exports.Public = exports.PUBLIC = void 0;
exports.bearerToken = bearerToken;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const nestjs_cls_1 = require("nestjs-cls");
const problem_1 = require("../../common/problem");
const request_context_1 = require("../../common/request-context");
const sessions_service_1 = require("./sessions.service");
const token_service_1 = require("./token.service");
// Authentication for every route (§10.7.4: the first global guard). Routes are private unless
// marked @Public(); each controller names its audience, so a staff token is refused on company
// routes and a member token on Platform Console routes.
exports.PUBLIC = 'erp:public';
const AUDIENCE = 'erp:audience';
const Public = () => (0, common_1.SetMetadata)(exports.PUBLIC, true);
exports.Public = Public;
const ForAudience = (audience) => (0, common_1.SetMetadata)(AUDIENCE, audience);
exports.ForAudience = ForAudience;
/** The verified claims of the caller's access token. */
exports.Auth = (0, common_1.createParamDecorator)((_, ctx) => {
    const claims = ctx.switchToHttp().getRequest().auth;
    if (!claims)
        throw new problem_1.ProblemException('unauthenticated');
    return claims;
});
function bearerToken(request) {
    const match = /^Bearer\s+(\S+)$/i.exec(request.headers.authorization ?? '');
    return match?.[1];
}
let AuthGuard = class AuthGuard {
    reflector;
    tokens;
    sessions;
    cls;
    constructor(reflector, tokens, sessions, cls) {
        this.reflector = reflector;
        this.tokens = tokens;
        this.sessions = sessions;
        this.cls = cls;
    }
    async canActivate(context) {
        const targets = [context.getHandler(), context.getClass()];
        if (this.reflector.getAllAndOverride(exports.PUBLIC, targets))
            return true;
        const audience = this.reflector.getAllAndOverride(AUDIENCE, targets) ?? 'app';
        const request = context.switchToHttp().getRequest();
        const token = bearerToken(request);
        const claims = token ? await this.tokens.verify(token, audience) : null;
        // A revoked session (sign-out, reset, theft detection) loses access at once, not in 10 minutes.
        if (!claims || (await this.sessions.isRevoked(claims.sid))) {
            throw new problem_1.ProblemException('unauthenticated', 'Sign in again');
        }
        request.auth = claims;
        // The tenant comes from the token, never from a header (§10.5.3). Stage 3 adds the check
        // that the membership is still active on every request.
        if (audience === 'app' && claims.tid) {
            this.cls.set(request_context_1.CTX.tenantId, claims.tid);
            this.cls.set(request_context_1.CTX.membershipId, claims.mid);
        }
        return true;
    }
};
exports.AuthGuard = AuthGuard;
exports.AuthGuard = AuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        token_service_1.TokenService,
        sessions_service_1.SessionsService,
        nestjs_cls_1.ClsService])
], AuthGuard);
//# sourceMappingURL=auth.guard.js.map