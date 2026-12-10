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
exports.StaffService = void 0;
const common_1 = require("@nestjs/common");
const contracts_1 = require("@erp/contracts");
const problem_1 = require("../../common/problem");
const staff_accounts_service_1 = require("../auth/staff-accounts.service");
const sign_in_service_1 = require("../auth/sign-in.service");
const platform_audit_service_1 = require("./platform-audit.service");
const platform_database_service_1 = require("./platform-database.service");
const staff_access_service_1 = require("./staff-access.service");
// Staff accounts (Part 03 §3.2, §3.19): the Platform Owner invites staff, changes their roles and
// deactivates them. Two Owners at most, never none. Invited staff get a one-time setup link and
// enrol MFA at their first sign-in (D5); deactivation ends their sessions at once.
let StaffService = class StaffService {
    platform;
    audit;
    access;
    accounts;
    constructor(platform, audit, access, accounts) {
        this.platform = platform;
        this.audit = audit;
        this.access = access;
        this.accounts = accounts;
    }
    async list() {
        const rows = await this.platform.db.staffUser.findMany({
            include: { roles: { select: { roleKey: true } } },
            orderBy: [{ status: 'asc' }, { name: 'asc' }],
        });
        return rows.map(view);
    }
    async invite(staff, input) {
        const email = input.email.trim();
        const id = (0, contracts_1.uuidv7)();
        await this.platform.db.$transaction(async (tx) => {
            if (await tx.staffUser.findUnique({ where: { emailNormalized: (0, sign_in_service_1.normalizeEmail)(email) } })) {
                throw new problem_1.ProblemException('conflict', 'A staff account with this e-mail already exists');
            }
            if (input.roles.includes('platform_owner'))
                await this.assertOwnerRoom(tx, null);
            await tx.staffUser.create({
                data: {
                    id,
                    email,
                    emailNormalized: (0, sign_in_service_1.normalizeEmail)(email),
                    name: input.name,
                    status: 'invited',
                },
            });
            await tx.staffRoleAssignment.createMany({
                data: [...new Set(input.roles)].map((roleKey) => ({
                    staffUserId: id,
                    roleKey,
                    assignedBy: staff.id,
                })),
            });
            await this.audit.write(tx, {
                actor: staff.id,
                action: 'staff.invited',
                targetType: 'staff_user',
                targetId: id,
                after: { email, name: input.name, roles: input.roles },
                reason: input.reason,
            });
        });
        await this.accounts.sendSetupLink({ id, email, name: input.name });
        return this.get(id);
    }
    /** A new setup link for someone who has not finished setting up (older links stop working). */
    async resendSetupLink(staff, id, reason) {
        const member = await this.get(id);
        if (member.status !== 'invited')
            throw new problem_1.ProblemException('conflict', 'Only invited staff need a setup link');
        await this.platform.db.$transaction((tx) => this.audit.write(tx, {
            actor: staff.id,
            action: 'staff.setup_link_sent',
            targetType: 'staff_user',
            targetId: id,
            reason,
        }));
        await this.accounts.sendSetupLink({ id, email: member.email, name: member.name });
    }
    async changeRoles(staff, id, roles, reason) {
        const wanted = [...new Set(roles)];
        await this.platform.db.$transaction(async (tx) => {
            const member = await tx.staffUser.findUnique({ where: { id }, include: { roles: true } });
            if (!member || member.status === 'removed')
                throw new problem_1.ProblemException('not_found');
            const before = member.roles.map((r) => r.roleKey).sort();
            const wasOwner = before.includes('platform_owner');
            const isOwner = wanted.includes('platform_owner');
            if (!wasOwner && isOwner)
                await this.assertOwnerRoom(tx, id);
            if (wasOwner && !isOwner)
                await this.assertAnotherOwner(tx, id);
            await tx.staffRoleAssignment.deleteMany({
                where: { staffUserId: id, roleKey: { notIn: wanted } },
            });
            await tx.staffRoleAssignment.createMany({
                data: wanted
                    .filter((r) => !before.includes(r))
                    .map((roleKey) => ({ staffUserId: id, roleKey, assignedBy: staff.id })),
            });
            await this.audit.write(tx, {
                actor: staff.id,
                action: 'staff.roles_changed',
                targetType: 'staff_user',
                targetId: id,
                before: { roles: before },
                after: { roles: [...wanted].sort() },
                reason,
            });
        });
        await this.access.forget(id);
        return this.get(id);
    }
    async deactivate(staff, id, reason) {
        if (id === staff.id)
            throw new problem_1.ProblemException('conflict', 'You cannot deactivate yourself');
        await this.platform.db.$transaction(async (tx) => {
            const member = await tx.staffUser.findUnique({ where: { id }, include: { roles: true } });
            if (!member)
                throw new problem_1.ProblemException('not_found');
            if (member.status === 'suspended' || member.status === 'removed') {
                throw new problem_1.ProblemException('conflict', 'This account is already deactivated');
            }
            if (member.roles.some((r) => r.roleKey === 'platform_owner'))
                await this.assertAnotherOwner(tx, id);
            await tx.staffUser.update({
                where: { id },
                data: { status: 'suspended', version: { increment: 1 } },
            });
            await this.audit.write(tx, {
                actor: staff.id,
                action: 'staff.deactivated',
                targetType: 'staff_user',
                targetId: id,
                before: { status: member.status },
                after: { status: 'suspended' },
                reason,
            });
        });
        await this.access.forget(id);
        await this.accounts.endSessions(id, 'staff_deactivated');
        return this.get(id);
    }
    async get(id) {
        const row = await this.platform.db.staffUser.findUnique({
            where: { id },
            include: { roles: { select: { roleKey: true } } },
        });
        if (!row)
            throw new problem_1.ProblemException('not_found');
        return view(row);
    }
    /** Two Platform Owners at most (§3.2), counting invited ones. */
    async assertOwnerRoom(tx, exceptId) {
        const owners = await tx.staffRoleAssignment.count({
            where: {
                roleKey: 'platform_owner',
                staffUserId: exceptId ? { not: exceptId } : undefined,
                staffUser: { status: { in: ['invited', 'active'] } },
            },
        });
        if (owners >= contracts_1.MAX_PLATFORM_OWNERS) {
            throw new problem_1.ProblemException('conflict', `There are already ${contracts_1.MAX_PLATFORM_OWNERS} Platform Owners`);
        }
    }
    /** At least one active Platform Owner remains. */
    async assertAnotherOwner(tx, leavingId) {
        const others = await tx.staffRoleAssignment.count({
            where: {
                roleKey: 'platform_owner',
                staffUserId: { not: leavingId },
                staffUser: { status: 'active' },
            },
        });
        if (others === 0)
            throw new problem_1.ProblemException('conflict', 'At least one active Platform Owner must remain');
    }
};
exports.StaffService = StaffService;
exports.StaffService = StaffService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [platform_database_service_1.PlatformDatabase,
        platform_audit_service_1.PlatformAuditService,
        staff_access_service_1.StaffAccessService,
        staff_accounts_service_1.StaffAccountsService])
], StaffService);
function view(row) {
    return {
        id: row.id,
        email: row.email,
        name: row.name,
        status: row.status,
        roles: row.roles.map((r) => r.roleKey).sort(),
        last_sign_in_at: row.lastSignInAt?.toISOString() ?? null,
        created_at: row.createdAt.toISOString(),
    };
}
//# sourceMappingURL=staff.service.js.map