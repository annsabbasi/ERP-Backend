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
exports.SignInService = exports.LOCK_FAILURES = void 0;
exports.normalizeEmail = normalizeEmail;
exports.failureDelay = failureDelay;
const common_1 = require("@nestjs/common");
const promises_1 = require("node:timers/promises");
const problem_1 = require("../../common/problem");
const redis_service_1 = require("../redis/redis.service");
const auth_database_service_1 = require("./auth-database.service");
const auth_config_1 = require("./auth.config");
const crypto_1 = require("./crypto");
const links_service_1 = require("./links.service");
const mailer_service_1 = require("./mailer.service");
const mfa_service_1 = require("./mfa.service");
const passwords_1 = require("./passwords");
const sessions_service_1 = require("./sessions.service");
const totp_1 = require("./totp");
// Sign-in (Part 05 §5.3.4, §5.3.8): the same answer for an unknown e-mail and a wrong
// password, a growing delay after failures, a 15-minute lock after 10 failures in 15 minutes
// with a "this wasn't me" e-mail, then the second factor. Staff enrol an authenticator at
// their first sign-in (D5).
//
// Wrong second-factor codes (at sign-in and at step-up) count towards the same lock as wrong
// passwords. Only a completed sign-in ends the count; a password reset ends the count of wrong
// passwords but not of wrong codes, so neither the right password nor a reset buys an attacker
// fresh guesses at the authenticator (QA finding F6).
exports.LOCK_FAILURES = 10;
const LOCK_WINDOW_MS = 15 * 60_000;
const SECOND_FACTOR_FAILURES = ['mfa_failed', 'step_up_failed', 'mfa_locked'];
const CHALLENGE_SECONDS = 300;
const CHALLENGE_ATTEMPTS = 5;
function normalizeEmail(email) {
    return email.normalize('NFKC').trim().toLowerCase();
}
/** Delay before answering the nth failure in a row: none for the first three, then doubling. */
function failureDelay(previousFailures, baseMs) {
    if (baseMs <= 0 || previousFailures < 3)
        return 0;
    return Math.min(baseMs * 2 ** (previousFailures - 3), 8_000);
}
let SignInService = class SignInService {
    config;
    authDb;
    sessions;
    mfa;
    links;
    mailer;
    redis;
    constructor(config, authDb, sessions, mfa, links, mailer, redis) {
        this.config = config;
        this.authDb = authDb;
        this.sessions = sessions;
        this.mfa = mfa;
        this.links = links;
        this.mailer = mailer;
        this.redis = redis;
    }
    async login(realm, input, meta) {
        const store = this.authDb.store(realm);
        const email = normalizeEmail(input.email);
        const failures = await this.recentFailures(store, email);
        const account = await store.findByEmail(email);
        const credential = account
            ? await store.t.credential.findUnique({
                where: { userId_kind: { userId: account.id, kind: 'password' } },
            })
            : null;
        // Always one Argon2 check, so an unknown e-mail takes as long as a wrong password.
        const passwordOk = (await (0, passwords_1.verifyPassword)(credential?.hash ?? (await (0, passwords_1.dummyPasswordHash)()), input.password)) &&
            credential !== null;
        const locked = failures >= exports.LOCK_FAILURES;
        const active = account?.status === 'active';
        if (!account || !passwordOk || !active || locked) {
            const reason = !account
                ? 'unknown_email'
                : locked
                    ? 'locked'
                    : !passwordOk
                        ? 'bad_password'
                        : 'inactive';
            await this.countFailure(store, account, email, meta, reason, failures);
            // One answer for every case (§5.3.4): nothing tells whether the account exists.
            throw new problem_1.ProblemException('invalid_credentials', 'Check the e-mail and password and try again');
        }
        if ((0, passwords_1.needsRehash)(credential.hash)) {
            await store.t.credential.update({
                where: { id: credential.id },
                data: { hash: await (0, passwords_1.hashPassword)(input.password), changedAt: credential.changedAt },
            });
        }
        const loginMeta = { ...meta, deviceId: input.device_id };
        // The password alone ends nothing: the count goes on until the sign-in completes.
        if (await this.mfa.isEnrolled(store, account.id)) {
            await this.record(store, email, meta, true, 'password');
            return { response: await this.challenge(realm, account.id, 'verify', loginMeta) };
        }
        if (realm === 'staff') {
            await this.record(store, email, meta, true, 'password');
            const issuer = 'ERP System Console';
            const enrolment = await this.mfa.startEnrolment(store, account.id, account.email, issuer);
            const challenge = await this.newChallenge({
                realm,
                userId: account.id,
                purpose: 'enrol',
                meta: loginMeta,
                attempts: 0,
            });
            return {
                response: {
                    status: 'mfa_enrolment_required',
                    challenge,
                    secret: (0, totp_1.base32Encode)(enrolment.secret),
                    otpauth_uri: enrolment.uri,
                },
            };
        }
        return this.complete(store, account, loginMeta, ['pwd']);
    }
    /** The second factor after the password (§5.3.4 step 2). */
    async verifyMfa(realm, input) {
        const { key, challenge } = await this.loadChallenge(realm, input.challenge, 'verify');
        const store = this.authDb.store(realm);
        const account = await store.findById(challenge.userId);
        if (!account || account.status !== 'active') {
            await this.redis.client.del(key);
            throw new problem_1.ProblemException('mfa_invalid');
        }
        await this.refuseWhileLocked(store, account, challenge.meta, key);
        const method = await this.mfa.check(store, challenge.userId, input);
        if (!method)
            return this.failChallenge(store, key, challenge, account);
        await this.redis.client.del(key);
        if (method === 'recovery') {
            await this.mailer.send({
                template: 'mfa_changed',
                to: account.email,
                data: { name: account.name, change: 'recovery_code_used' },
            });
        }
        return this.complete(store, account, challenge.meta, [
            'pwd',
            method === 'otp' ? 'otp' : 'recovery',
        ]);
    }
    /** Staff confirm their first authenticator; they get their recovery codes once. */
    async confirmEnrolment(input) {
        const { key, challenge } = await this.loadChallenge('staff', input.challenge, 'enrol');
        const store = this.authDb.store('staff');
        const account = await store.findById(challenge.userId);
        if (!account || account.status !== 'active') {
            await this.redis.client.del(key);
            throw new problem_1.ProblemException('mfa_invalid');
        }
        await this.refuseWhileLocked(store, account, challenge.meta, key);
        const codes = await this.mfa.confirmEnrolment(store, challenge.userId, input.code);
        if (!codes)
            return this.failChallenge(store, key, challenge, account);
        await this.redis.client.del(key);
        await this.mailer.send({
            template: 'mfa_changed',
            to: account.email,
            data: { name: account.name, change: 'enabled' },
        });
        const result = await this.complete(store, account, challenge.meta, ['pwd', 'otp']);
        return { ...result, recoveryCodes: codes };
    }
    /** Marks a successful reset, so earlier failures no longer count towards a lock. */
    async clearFailures(realm, email) {
        const store = this.authDb.store(realm);
        await this.record(store, normalizeEmail(email), { client: 'web', ip: null, userAgent: null }, true, 'password_reset');
    }
    /**
     * A second factor checked outside sign-in (step-up, §10.6): refused while the account is
     * locked, and a wrong code counts towards the lock.
     */
    async checkSecondFactor(realm, userId, meta, check) {
        const store = this.authDb.store(realm);
        const account = await store.findById(userId);
        if (!account)
            throw new problem_1.ProblemException('unauthenticated');
        await this.refuseWhileLocked(store, account, meta);
        const result = await check(store);
        if (result !== null)
            return result;
        const failures = await this.recentFailures(store, account.emailNormalized);
        await this.countFailure(store, account, account.emailNormalized, meta, 'step_up_failed', failures);
        throw new problem_1.ProblemException('mfa_invalid');
    }
    async complete(store, account, meta, amr) {
        await this.record(store, account.emailNormalized, meta, true, 'signed_in');
        const device = meta.deviceId
            ? await store.knownDevice(account.id, (0, crypto_1.sha256)(meta.deviceId))
            : null;
        const started = await this.sessions.start(store, account, meta, amr);
        // A new device for someone who has signed in before (§5.3.8): tell them.
        if (device && device.any && !device.known) {
            await this.mailer.send({
                template: 'new_sign_in',
                to: account.email,
                data: {
                    name: account.name,
                    when: new Date().toISOString(),
                    device: meta.userAgent?.slice(0, 120) ?? meta.client,
                },
            });
        }
        return { response: started.body, refreshToken: started.refreshToken };
    }
    async challenge(realm, userId, purpose, meta) {
        const challenge = await this.newChallenge({ realm, userId, purpose, meta, attempts: 0 });
        return { status: 'mfa_required', challenge, methods: ['totp', 'recovery_code'] };
    }
    async newChallenge(data) {
        const raw = (0, crypto_1.randomToken)();
        await this.redis.client.set(this.challengeKey(raw), JSON.stringify(data), 'EX', CHALLENGE_SECONDS);
        return raw;
    }
    async loadChallenge(realm, raw, purpose) {
        const key = this.challengeKey(raw);
        const json = await this.redis.client.get(key);
        const challenge = json ? JSON.parse(json) : null;
        if (!challenge || challenge.realm !== realm || challenge.purpose !== purpose) {
            throw new problem_1.ProblemException('mfa_invalid', 'The sign-in expired; start again');
        }
        return { key, challenge };
    }
    async failChallenge(store, key, challenge, account) {
        const failures = await this.recentFailures(store, account.emailNormalized);
        const locked = await this.countFailure(store, account, account.emailNormalized, challenge.meta, 'mfa_failed', failures);
        if (locked || challenge.attempts + 1 >= CHALLENGE_ATTEMPTS) {
            await this.redis.client.del(key);
        }
        else {
            await this.redis.client.set(key, JSON.stringify({ ...challenge, attempts: challenge.attempts + 1 }), 'KEEPTTL');
        }
        throw new problem_1.ProblemException('mfa_invalid');
    }
    challengeKey(raw) {
        return this.redis.key('auth', 'challenge', (0, crypto_1.sha256)(raw));
    }
    /** While locked, a second factor is not even checked; the challenge ends (QA finding F6). */
    async refuseWhileLocked(store, account, meta, challengeKey) {
        if ((await this.recentFailures(store, account.emailNormalized)) < exports.LOCK_FAILURES)
            return;
        await this.record(store, account.emailNormalized, meta, false, 'mfa_locked');
        if (challengeKey)
            await this.redis.client.del(challengeKey);
        throw new problem_1.ProblemException('mfa_invalid', 'Too many wrong codes; try again in 15 minutes');
    }
    /**
     * Records a failure towards the lock, sends the lock notice when it is the tenth, and waits
     * the growing delay. Returns whether the account is now locked.
     */
    async countFailure(store, account, emailNormalized, meta, reason, failures) {
        await this.record(store, emailNormalized, meta, false, reason);
        if (account && failures + 1 === exports.LOCK_FAILURES)
            await this.sendLockedNotice(store, account);
        await (0, promises_1.setTimeout)(failureDelay(failures, this.config.failureDelayMs));
        return failures + 1 >= exports.LOCK_FAILURES;
    }
    /**
     * Failures for this e-mail in the last 15 minutes. Wrong codes count since the last completed
     * sign-in; wrong passwords since the last completed sign-in or password reset.
     */
    async recentFailures(store, emailNormalized) {
        const since = new Date(Date.now() - LOCK_WINDOW_MS);
        const lastOf = async (reasons) => (await store.t.loginAttempt.findFirst({
            where: { emailNormalized, success: true, reason: { in: reasons }, at: { gte: since } },
            orderBy: { at: 'desc' },
        }))?.at ?? since;
        const [signedIn, reset] = await Promise.all([
            lastOf(['signed_in']),
            lastOf(['signed_in', 'password_reset']),
        ]);
        const [codes, passwords] = await Promise.all([
            store.t.loginAttempt.count({
                where: {
                    emailNormalized,
                    success: false,
                    reason: { in: SECOND_FACTOR_FAILURES },
                    at: { gt: signedIn },
                },
            }),
            store.t.loginAttempt.count({
                where: {
                    emailNormalized,
                    success: false,
                    reason: { notIn: SECOND_FACTOR_FAILURES },
                    at: { gt: reset },
                },
            }),
        ]);
        return codes + passwords;
    }
    async record(store, emailNormalized, meta, success, reason) {
        await store.t.loginAttempt.create({ data: { emailNormalized, ip: meta.ip, success, reason } });
    }
    /** "This wasn't me": the lock notice carries a link that resets the password (§5.3.8). */
    async sendLockedNotice(store, account) {
        const link = store.realm === 'member'
            ? `${this.config.webUrl}/reset/${await this.links.issue(store, account.id, 'lockout', 60)}`
            : `${this.config.consoleUrl}/signin`;
        await this.mailer.send({
            template: 'account_locked',
            to: account.email,
            data: { name: account.name, link, minutes: '15' },
        });
    }
};
exports.SignInService = SignInService;
exports.SignInService = SignInService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(auth_config_1.AUTH_CONFIG)),
    __metadata("design:paramtypes", [Object, auth_database_service_1.AuthDatabase,
        sessions_service_1.SessionsService,
        mfa_service_1.MfaService,
        links_service_1.LinksService,
        mailer_service_1.MailerService,
        redis_service_1.RedisService])
], SignInService);
//# sourceMappingURL=sign-in.service.js.map