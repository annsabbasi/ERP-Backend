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
exports.SessionsService = exports.REFRESH_GRACE_MS = void 0;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
const promises_1 = require("node:timers/promises");
const problem_1 = require("../../common/problem");
const redis_service_1 = require("../redis/redis.service");
const account_store_1 = require("./account-store");
const auth_config_1 = require("./auth.config");
const crypto_1 = require("./crypto");
const token_service_1 = require("./token.service");
// Sessions and refresh tokens (§10.6): one session per sign-in, refresh tokens rotated on
// every use; reusing an old one revokes the whole family (theft detection). Members' sessions
// last 30 days at most; staff sessions end after 30 minutes without use (D5).
//
// Grace window (QA ruling, 27 Oct): for 30 seconds after a rotation, the token just replaced is
// accepted again and answered with the same successor, so a retry after a dropped response or
// a parallel request does not sign the person out. Each successor is an HMAC of the token it
// replaces under a server key, so it can be given again without being stored.
/** How long a just-rotated refresh token still gets its successor. */
exports.REFRESH_GRACE_MS = 30_000;
let SessionsService = class SessionsService {
    config;
    tokens;
    redis;
    successorKey;
    constructor(config, tokens, redis) {
        this.config = config;
        this.tokens = tokens;
        this.redis = redis;
        // Local-only mode without a key in .env: one for this process.
        this.successorKey = (0, crypto_1.deriveKey)(config.encryptionKey ?? (0, node_crypto_1.randomBytes)(32), 'refresh-successor');
    }
    async start(store, account, meta, amr) {
        const memberships = await store.memberships(account.id);
        const chosen = memberships.length === 1 ? memberships[0] : null;
        const expiresAt = new Date(Date.now() + this.config.sessionDays * 86_400_000);
        const session = await store.createSession({
            userId: account.id,
            client: meta.client,
            ip: meta.ip,
            userAgent: meta.userAgent?.slice(0, 512) ?? null,
            deviceHash: meta.deviceId ? (0, crypto_1.sha256)(meta.deviceId) : null,
            amr,
            expiresAt,
            // A sign-in with an authenticator code counts as a fresh MFA check.
            mfaVerifiedAt: amr.includes('otp') ? new Date() : null,
            membershipId: chosen?.membership_id ?? null,
        });
        const refreshToken = await this.newRefreshToken(store, session.id, session.id, expiresAt);
        await store.markSignedIn(account.id);
        return {
            body: await this.signedIn(store, account.id, session.id, amr, chosen, memberships),
            refreshToken,
            sessionId: session.id,
        };
    }
    /** Rotates a refresh token. Throws 401 unauthenticated, revoking the family on reuse. */
    async refresh(store, raw) {
        const row = await store.t.refreshToken.findUnique({ where: { tokenHash: (0, crypto_1.sha256)(raw) } });
        if (!row)
            throw new problem_1.ProblemException('unauthenticated', 'Sign in again');
        const session = await store.findSession(row.sessionId);
        if (!session)
            throw new problem_1.ProblemException('unauthenticated', 'Sign in again');
        if (row.usedAt || row.revokedAt) {
            const successor = await this.graceSuccessor(store, raw, session);
            if (successor)
                return this.answer(store, session, successor);
            // An old token came back: someone else may hold a copy. End the whole family.
            await this.revoke(store, { userId: session.userId, id: session.id }, 'refresh_reuse');
            throw new problem_1.ProblemException('unauthenticated', 'Sign in again');
        }
        const now = Date.now();
        const idleLimit = this.config.staffIdleMinutes * 60_000;
        if (session.revokedAt ||
            session.expiresAt.getTime() <= now ||
            row.expiresAt.getTime() <= now ||
            (store.realm === 'staff' && now - session.lastSeenAt.getTime() > idleLimit)) {
            if (!session.revokedAt) {
                const reason = store.realm === 'staff' && session.expiresAt.getTime() > now ? 'idle' : 'expired';
                await this.revoke(store, { userId: session.userId, id: session.id }, reason);
            }
            throw new problem_1.ProblemException('unauthenticated', 'Sign in again');
        }
        // Conditional: of two requests with the same token, only one rotates it; the other gets
        // the same successor through the grace window.
        const used = await store.t.refreshToken.updateMany({
            where: { id: row.id, usedAt: null, revokedAt: null },
            data: { usedAt: new Date() },
        });
        if (used.count !== 1) {
            const successor = await this.graceSuccessor(store, raw, session);
            if (successor)
                return this.answer(store, session, successor);
            await this.revoke(store, { userId: session.userId, id: session.id }, 'refresh_reuse');
            throw new problem_1.ProblemException('unauthenticated', 'Sign in again');
        }
        const refreshToken = await this.newRefreshToken(store, session.id, row.familyId, session.expiresAt, raw);
        return this.answer(store, session, refreshToken);
    }
    /**
     * The successor of a token rotated in the last 30 seconds, if that successor is still unused
     * and the session alive; null otherwise (then it is reuse). The request that rotated it may
     * still be writing the successor, so it is looked for a few times.
     */
    async graceSuccessor(store, raw, session) {
        if (session.revokedAt || session.expiresAt.getTime() <= Date.now())
            return null;
        const row = await store.t.refreshToken.findUnique({ where: { tokenHash: (0, crypto_1.sha256)(raw) } });
        if (!row?.usedAt || row.revokedAt)
            return null;
        if (Date.now() - row.usedAt.getTime() > exports.REFRESH_GRACE_MS)
            return null;
        const next = this.successorOf(raw);
        for (let attempt = 0; attempt < 10; attempt++) {
            const successor = await store.t.refreshToken.findUnique({
                where: { tokenHash: (0, crypto_1.sha256)(next) },
            });
            if (successor)
                return successor.usedAt || successor.revokedAt ? null : next;
            await (0, promises_1.setTimeout)(50);
        }
        return null;
    }
    successorOf(raw) {
        return (0, node_crypto_1.createHmac)('sha256', this.successorKey).update(raw).digest('base64url');
    }
    /** The signed-in answer for a session, with its current company if still open to the person. */
    async answer(store, session, refreshToken) {
        const memberships = await store.memberships(session.userId);
        const current = memberships.find((m) => m.membership_id === session.membershipId) ?? null;
        await store.updateSession(session.id, {
            lastSeenAt: new Date(),
            ...(session.membershipId && !current ? { membershipId: null } : {}),
        });
        return {
            body: await this.signedIn(store, session.userId, session.id, session.amr, current, memberships),
            refreshToken,
            sessionId: session.id,
        };
    }
    /** A new access token for another of the person's companies (§5.3.5). */
    async switch(store, claims, membershipId) {
        const memberships = await store.memberships(claims.sub);
        const target = memberships.find((m) => m.membership_id === membershipId);
        // Not one of theirs, or not active: not found, so other companies' ids reveal nothing.
        if (!target)
            throw new problem_1.ProblemException('not_found');
        await store.updateSession(claims.sid, { membershipId, lastSeenAt: new Date() });
        return this.signedIn(store, claims.sub, claims.sid, claims.amr, target, memberships);
    }
    async revoke(store, where, reason) {
        const ids = await store.revokeSessions(where, reason);
        // Access tokens live 10 minutes; the guard refuses those of revoked sessions at once.
        for (const id of ids) {
            await this.redis.client.set(this.revokedKey(id), reason, 'EX', this.config.accessTokenSeconds + 60);
        }
        return ids;
    }
    async isRevoked(sessionId) {
        return (await this.redis.client.exists(this.revokedKey(sessionId))) === 1;
    }
    revokedKey(sessionId) {
        return this.redis.key('auth', 'revoked', sessionId);
    }
    /** A new refresh token: random at sign-in, derived from the token it replaces on rotation. */
    async newRefreshToken(store, sessionId, familyId, expiresAt, replaces) {
        const raw = replaces ? this.successorOf(replaces) : (0, crypto_1.randomToken)();
        await store.t.refreshToken.create({
            data: { sessionId, familyId, tokenHash: (0, crypto_1.sha256)(raw), expiresAt },
        });
        return raw;
    }
    async signedIn(store, userId, sessionId, amr, membership, memberships) {
        const { token, expiresIn } = await this.tokens.sign({
            sub: userId,
            sid: sessionId,
            aud: store.realm === 'staff' ? 'console' : 'app',
            amr,
            ...(membership
                ? {
                    mid: membership.membership_id,
                    tid: membership.tenant_id,
                    // The access version (Part 10 §10.7.3): member's plus company's.
                    pv: membership.permissions_version + membership.entitlements_version,
                }
                : {}),
        });
        return {
            status: 'signed_in',
            access_token: token,
            token_type: 'Bearer',
            expires_in: expiresIn,
            membership: membership ? (0, account_store_1.summary)(membership) : null,
            memberships: memberships.map(account_store_1.summary),
        };
    }
};
exports.SessionsService = SessionsService;
exports.SessionsService = SessionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(auth_config_1.AUTH_CONFIG)),
    __metadata("design:paramtypes", [Object, token_service_1.TokenService,
        redis_service_1.RedisService])
], SessionsService);
//# sourceMappingURL=sessions.service.js.map