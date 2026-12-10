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
exports.StaffAccountsService = void 0;
const common_1 = require("@nestjs/common");
const problem_1 = require("../../common/problem");
const auth_database_service_1 = require("./auth-database.service");
const auth_config_1 = require("./auth.config");
const links_service_1 = require("./links.service");
const mailer_service_1 = require("./mailer.service");
const sessions_service_1 = require("./sessions.service");
// What the Platform Console needs from staff sign-in, without reaching sign-in secrets itself
// (ADR 0008): setup links for invited staff, ending a staff member's sessions, and the step-up
// check before sensitive actions (Part 03 §3.3.1).
const SETUP_HOURS = 72;
const STEP_UP_MS = 10 * 60_000;
let StaffAccountsService = class StaffAccountsService {
    config;
    authDb;
    links;
    mailer;
    sessions;
    constructor(config, authDb, links, mailer, sessions) {
        this.config = config;
        this.authDb = authDb;
        this.links = links;
        this.mailer = mailer;
        this.sessions = sessions;
    }
    /** E-mails a one-time setup link (72 hours); a newer link ends older ones. */
    async sendSetupLink(staff) {
        const token = await this.links.issue(this.authDb.store('staff'), staff.id, 'setup', SETUP_HOURS * 60);
        await this.mailer.send({
            template: 'staff_setup',
            to: staff.email,
            data: {
                name: staff.name,
                link: `${this.config.consoleUrl}/setup/${token}`,
                expires_hours: String(SETUP_HOURS),
            },
        });
    }
    /** Ends every session of a staff member at once (deactivation, role changes). */
    async endSessions(staffId, reason) {
        return (await this.sessions.revoke(this.authDb.store('staff'), { userId: staffId }, reason))
            .length;
    }
    /** When this session last checked MFA, or null. */
    async mfaVerifiedAt(claims) {
        const session = await this.authDb.store('staff').findSession(claims.sid);
        return session?.mfaVerifiedAt ?? null;
    }
    /** Sensitive console actions need an MFA check within the last 10 minutes. */
    async assertStepUp(claims) {
        const at = (await this.mfaVerifiedAt(claims))?.getTime() ?? 0;
        if (Date.now() - at > STEP_UP_MS) {
            throw new problem_1.ProblemException('step_up_required', 'Enter a code from your authenticator first');
        }
    }
};
exports.StaffAccountsService = StaffAccountsService;
exports.StaffAccountsService = StaffAccountsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(auth_config_1.AUTH_CONFIG)),
    __metadata("design:paramtypes", [Object, auth_database_service_1.AuthDatabase,
        links_service_1.LinksService,
        mailer_service_1.MailerService,
        sessions_service_1.SessionsService])
], StaffAccountsService);
//# sourceMappingURL=staff-accounts.service.js.map