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
exports.AccountService = void 0;
const common_1 = require("@nestjs/common");
const problem_1 = require("../../common/problem");
const auth_database_service_1 = require("./auth-database.service");
const auth_config_1 = require("./auth.config");
const crypto_1 = require("./crypto");
const links_service_1 = require("./links.service");
const mailer_service_1 = require("./mailer.service");
const mfa_service_1 = require("./mfa.service");
const passwords_1 = require("./passwords");
const rate_limit_service_1 = require("./rate-limit.service");
const sessions_service_1 = require("./sessions.service");
const sign_in_service_1 = require("./sign-in.service");
const totp_1 = require("./totp");
// Account security self-service (Part 05 §5.3.7, §5.3.9–5.3.11) and the staff setup link (D5).
/** A step-up (§10.6) counts for 10 minutes. */
const STEP_UP_MS = 10 * 60_000;
const RESET_MINUTES = 30;
const EMAIL_CHANGE_HOURS = 24;
let AccountService = class AccountService {
    config;
    authDb;
    sessions;
    mfa;
    links;
    mailer;
    limits;
    signIn;
    constructor(config, authDb, sessions, mfa, links, mailer, limits, signIn) {
        this.config = config;
        this.authDb = authDb;
        this.sessions = sessions;
        this.mfa = mfa;
        this.links = links;
        this.mailer = mailer;
        this.limits = limits;
        this.signIn = signIn;
    }
    get members() {
        return this.authDb.store('member');
    }
    async me(claims) {
        const account = await this.account(this.members, claims.sub);
        const credential = await this.credential(this.members, account.id);
        return {
            id: account.id,
            email: account.email,
            name: account.name,
            locale: account.locale,
            mfa: {
                enrolled: await this.mfa.isEnrolled(this.members, account.id),
                required: await this.members.mfaRequiredByCompany(account.id),
            },
            password_single_factor_ok: credential?.singleFactorOk ?? false,
            membership_id: claims.mid ?? null,
        };
    }
    // ── Forgotten password (§5.3.7) ──────────────────────────────────────────────────────
    /** Always the same answer; a link goes out only to an existing, active account. */
    async forgotPassword(email) {
        const normalized = (0, sign_in_service_1.normalizeEmail)(email);
        const perEmail = await this.limits.take(rate_limit_service_1.LIMITS.forgotPerEmail, (0, crypto_1.sha256)(normalized));
        if (!perEmail.ok)
            return; // quietly: the answer must not differ
        const account = await this.members.findByEmail(normalized);
        if (!account || account.status !== 'active')
            return;
        const token = await this.links.issue(this.members, account.id, 'reset', RESET_MINUTES);
        await this.mailer.send({
            template: 'password_reset',
            to: account.email,
            data: {
                name: account.name,
                link: `${this.config.webUrl}/reset/${token}`,
                expires_minutes: String(RESET_MINUTES),
            },
        });
    }
    /** Sets a new password from a reset, lockout or first-password link; ends every session. */
    async resetPassword(token, password) {
        const link = await this.links.peek(this.members, token, ['reset', 'lockout', 'setup']);
        const account = await this.account(this.members, link.userId);
        const mfa = await this.mfa.isEnrolled(this.members, account.id);
        (0, passwords_1.assertPasswordAllowed)(password, { mfa, email: account.email });
        await this.links.consume(this.members, link.id);
        await this.setPassword(this.members, account.id, password);
        if (account.status === 'invited') {
            await this.members.db.user.update({ where: { id: account.id }, data: { status: 'active' } });
        }
        await this.sessions.revoke(this.members, { userId: account.id }, 'password_reset');
        await this.signIn.clearFailures('member', account.emailNormalized);
        await this.mailer.send({
            template: 'password_changed',
            to: account.email,
            data: { name: account.name },
        });
    }
    // ── Change password (§5.3.10) ────────────────────────────────────────────────────────
    async changePassword(claims, current, next) {
        const account = await this.account(this.members, claims.sub);
        const credential = await this.credential(this.members, account.id);
        if (!credential || !(await (0, passwords_1.verifyPassword)(credential.hash, current))) {
            throw new problem_1.ProblemException('validation_failed', 'The current password is not right', {
                errors: [{ field: 'current_password', message: 'The current password is not right' }],
            });
        }
        const mfa = await this.mfa.isEnrolled(this.members, account.id);
        (0, passwords_1.assertPasswordAllowed)(next, { mfa, email: account.email }, 'new_password');
        await this.setPassword(this.members, account.id, next);
        await this.sessions.revoke(this.members, { userId: account.id, notId: claims.sid }, 'password_changed');
        await this.mailer.send({
            template: 'password_changed',
            to: account.email,
            data: { name: account.name },
        });
    }
    // ── MFA (§5.3.9) ─────────────────────────────────────────────────────────────────────
    async startTotp(claims) {
        const account = await this.account(this.members, claims.sub);
        // Replacing an authenticator someone already has needs a fresh check of the old one.
        if (await this.mfa.isEnrolled(this.members, account.id))
            await this.assertStepUp(this.members, claims);
        const { secret, uri } = await this.mfa.startEnrolment(this.members, account.id, account.email, 'ERP System');
        return { secret: (0, totp_1.base32Encode)(secret), otpauth_uri: uri };
    }
    async confirmTotp(claims, code) {
        const account = await this.account(this.members, claims.sub);
        const codes = await this.mfa.confirmEnrolment(this.members, account.id, code);
        if (!codes)
            throw new problem_1.ProblemException('mfa_invalid');
        await this.members.updateSession(claims.sid, { mfaVerifiedAt: new Date() });
        await this.mailer.send({
            template: 'mfa_changed',
            to: account.email,
            data: { name: account.name, change: 'enabled' },
        });
        return codes;
    }
    /** Turning MFA off (gap G16): after a step-up, never with a short password or a company rule. */
    async disableMfa(claims) {
        const account = await this.account(this.members, claims.sub);
        await this.assertStepUp(this.members, claims);
        const credential = await this.credential(this.members, account.id);
        if (await this.members.mfaRequiredByCompany(account.id)) {
            throw new problem_1.ProblemException('conflict', 'Your company requires MFA, so it cannot be turned off');
        }
        if (!credential?.singleFactorOk) {
            throw new problem_1.ProblemException('conflict', 'Set a password of at least 15 characters before turning MFA off');
        }
        await this.mfa.disable(this.members, account.id);
        await this.mailer.send({
            template: 'mfa_changed',
            to: account.email,
            data: { name: account.name, change: 'disabled' },
        });
    }
    async regenerateRecoveryCodes(claims) {
        await this.assertStepUp(this.members, claims);
        if (!(await this.mfa.isEnrolled(this.members, claims.sub))) {
            throw new problem_1.ProblemException('conflict', 'Turn on MFA first');
        }
        const codes = await this.mfa.replaceRecoveryCodes(this.members, claims.sub);
        const account = await this.account(this.members, claims.sub);
        await this.mailer.send({
            template: 'mfa_changed',
            to: account.email,
            data: { name: account.name, change: 'recovery_codes_replaced' },
        });
        return codes;
    }
    /** Re-checks MFA for a sensitive action (§10.6); valid for 10 minutes. */
    async stepUp(realm, claims, input, meta) {
        await this.limits.enforce(rate_limit_service_1.LIMITS.stepUpPerSession, claims.sid);
        // Wrong codes count towards the account's sign-in lock (QA finding F6).
        await this.signIn.checkSecondFactor(realm, claims.sub, meta, (store) => this.mfa.check(store, claims.sub, input));
        await this.authDb.store(realm).updateSession(claims.sid, { mfaVerifiedAt: new Date() });
    }
    // ── Sessions (§5.3.10) ───────────────────────────────────────────────────────────────
    async listSessions(realm, claims) {
        const rows = await this.authDb.store(realm).listSessions(claims.sub);
        return rows.map((s) => ({
            id: s.id,
            client: s.client,
            user_agent: s.userAgent,
            ip: s.ip,
            created_at: s.createdAt.toISOString(),
            last_seen_at: s.lastSeenAt.toISOString(),
            current: s.id === claims.sid,
        }));
    }
    async revokeSession(realm, claims, sessionId) {
        const ids = await this.sessions.revoke(this.authDb.store(realm), { userId: claims.sub, id: sessionId }, 'signed_out');
        if (ids.length === 0)
            throw new problem_1.ProblemException('not_found');
    }
    // ── Change of e-mail (§5.3.11) ───────────────────────────────────────────────────────
    async requestEmailChange(claims, newEmail, password) {
        const account = await this.account(this.members, claims.sub);
        const credential = await this.credential(this.members, account.id);
        if (!credential || !(await (0, passwords_1.verifyPassword)(credential.hash, password))) {
            throw new problem_1.ProblemException('validation_failed', 'The password is not right', {
                errors: [{ field: 'password', message: 'The password is not right' }],
            });
        }
        const normalized = (0, sign_in_service_1.normalizeEmail)(newEmail);
        // Taken or the same: answer as usual and send nothing, so addresses cannot be probed.
        if (normalized === account.emailNormalized || (await this.members.findByEmail(normalized)))
            return;
        const raw = (0, crypto_1.randomToken)();
        await this.members.db.emailChange.updateMany({
            where: { userId: account.id, usedAt: null },
            data: { usedAt: new Date() },
        });
        await this.members.db.emailChange.create({
            data: {
                userId: account.id,
                newEmail: newEmail.trim(),
                newEmailNormalized: normalized,
                tokenHash: (0, crypto_1.sha256)(raw),
                expiresAt: new Date(Date.now() + EMAIL_CHANGE_HOURS * 3_600_000),
            },
        });
        await this.mailer.send({
            template: 'email_change_confirm',
            to: newEmail.trim(),
            data: {
                name: account.name,
                link: `${this.config.webUrl}/email/confirm/${raw}`,
                new_email: newEmail.trim(),
            },
        });
        await this.mailer.send({
            template: 'email_change_notice',
            to: account.email,
            data: { name: account.name, new_email: newEmail.trim() },
        });
    }
    async confirmEmailChange(token) {
        const change = await this.members.db.emailChange.findUnique({
            where: { tokenHash: (0, crypto_1.sha256)(token) },
        });
        if (!change || change.usedAt || change.expiresAt <= new Date()) {
            throw new problem_1.ProblemException('link_invalid');
        }
        if (await this.members.findByEmail(change.newEmailNormalized)) {
            throw new problem_1.ProblemException('conflict', 'That address is already in use');
        }
        const used = await this.members.db.emailChange.updateMany({
            where: { id: change.id, usedAt: null },
            data: { usedAt: new Date() },
        });
        if (used.count !== 1)
            throw new problem_1.ProblemException('link_invalid');
        await this.members.db.user.update({
            where: { id: change.userId },
            data: { email: change.newEmail, emailNormalized: change.newEmailNormalized },
        });
    }
    // ── Staff (D5) ───────────────────────────────────────────────────────────────────────
    async staffMe(claims) {
        const store = this.authDb.store('staff');
        const account = await this.account(store, claims.sub);
        return {
            id: account.id,
            email: account.email,
            name: account.name,
            roles: await store.staffRoles(account.id),
        };
    }
    async staffSetupInfo(token) {
        const store = this.authDb.store('staff');
        const link = await this.links.peek(store, token, ['setup', 'reset']);
        const account = await this.account(store, link.userId);
        return { email: account.email, name: account.name };
    }
    /** The first password from the setup link; MFA is enrolled at the first sign-in. */
    async completeStaffSetup(token, password) {
        const store = this.authDb.store('staff');
        const link = await this.links.peek(store, token, ['setup', 'reset']);
        const account = await this.account(store, link.userId);
        if (account.status === 'suspended' || account.status === 'removed')
            throw new problem_1.ProblemException('link_invalid');
        // Staff always use MFA, so the MFA minimum applies.
        (0, passwords_1.assertPasswordAllowed)(password, { mfa: true, email: account.email });
        await this.links.consume(store, link.id);
        await this.setPassword(store, account.id, password);
        if (account.status === 'invited')
            await store.activateStaff(account.id);
        await this.sessions.revoke(store, { userId: account.id }, 'password_reset');
    }
    // ── Helpers ──────────────────────────────────────────────────────────────────────────
    async account(store, id) {
        const account = await store.findById(id);
        if (!account)
            throw new problem_1.ProblemException('unauthenticated');
        return account;
    }
    credential(store, userId) {
        return store.t.credential.findUnique({ where: { userId_kind: { userId, kind: 'password' } } });
    }
    async setPassword(store, userId, password) {
        const data = {
            hash: await (0, passwords_1.hashPassword)(password),
            algorithm: passwords_1.ARGON2_ALGORITHM,
            params: { ...passwords_1.ARGON2_PARAMS },
            singleFactorOk: (0, passwords_1.singleFactorOk)(password),
            changedAt: new Date(),
        };
        await store.t.credential.upsert({
            where: { userId_kind: { userId, kind: 'password' } },
            create: { userId, kind: 'password', ...data },
            update: data,
        });
    }
    async assertStepUp(store, claims) {
        const session = await store.findSession(claims.sid);
        const at = session?.mfaVerifiedAt?.getTime() ?? 0;
        if (Date.now() - at > STEP_UP_MS) {
            throw new problem_1.ProblemException('step_up_required', 'Enter a code from your authenticator first');
        }
    }
};
exports.AccountService = AccountService;
exports.AccountService = AccountService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(auth_config_1.AUTH_CONFIG)),
    __metadata("design:paramtypes", [Object, auth_database_service_1.AuthDatabase,
        sessions_service_1.SessionsService,
        mfa_service_1.MfaService,
        links_service_1.LinksService,
        mailer_service_1.MailerService,
        rate_limit_service_1.RateLimitService,
        sign_in_service_1.SignInService])
], AccountService);
//# sourceMappingURL=account.service.js.map