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
exports.ApprovalsService = exports.APPROVER_PERMISSION = void 0;
const common_1 = require("@nestjs/common");
const contracts_1 = require("@erp/contracts");
const problem_1 = require("../../common/problem");
const platform_audit_service_1 = require("./platform-audit.service");
const platform_database_service_1 = require("./platform-database.service");
// Four-eyes (◐ in Part 03 §3.2.1): a change that runs only after a second eligible staff member
// approves it. Eligible means holding the action's permission; nobody decides their own request
// (also a CHECK in the database). A request expires after 7 days. The services that own each
// action register what approval runs and what rejection undoes.
const EXPIRY_DAYS = 7;
/** The permission an approver must hold, per action. */
exports.APPROVER_PERMISSION = {
    'template.publish': 'catalogue.publish',
    'country_pack.publish': 'country_packs.publish',
    'plan.prices': 'catalogue.prices',
};
let ApprovalsService = class ApprovalsService {
    platform;
    audit;
    handlers = new Map();
    constructor(platform, audit) {
        this.platform = platform;
        this.audit = audit;
    }
    register(action, handler) {
        this.handlers.set(action, handler);
    }
    /** Opens a request; refused while another one for the same change is pending. */
    async request(tx, staff, input) {
        const pending = await tx.staffApproval.findFirst({
            where: {
                action: input.action,
                targetType: input.targetType,
                targetId: input.targetId,
                status: 'pending',
                expiresAt: { gt: new Date() },
            },
        });
        if (pending)
            throw new problem_1.ProblemException('conflict', 'A request for this change is already waiting for approval');
        const id = (0, contracts_1.uuidv7)();
        await tx.staffApproval.create({
            data: {
                id,
                action: input.action,
                targetType: input.targetType,
                targetId: input.targetId,
                payload: (input.payload ?? {}),
                reason: input.reason,
                requestedBy: staff.id,
                expiresAt: new Date(Date.now() + EXPIRY_DAYS * 86_400_000),
            },
        });
        await this.audit.write(tx, {
            actor: staff.id,
            action: 'approval.requested',
            targetType: input.targetType,
            targetId: input.targetId,
            after: { approval_id: id, action: input.action, payload: input.payload ?? {} },
            reason: input.reason,
        });
        return id;
    }
    async list(viewer, status) {
        const rows = await this.platform.db.staffApproval.findMany({
            where: status ? { status } : undefined,
            include: {
                requester: { select: { id: true, name: true } },
                decider: { select: { id: true, name: true } },
            },
            orderBy: { requestedAt: 'desc' },
            take: 200,
        });
        return rows.map((r) => {
            const expired = r.status === 'pending' && r.expiresAt <= new Date();
            return {
                id: r.id,
                action: r.action,
                target_type: r.targetType,
                target_id: r.targetId,
                payload: r.payload,
                reason: r.reason,
                status: expired ? 'expired' : r.status,
                requested_by: r.requester,
                requested_at: r.requestedAt.toISOString(),
                expires_at: r.expiresAt.toISOString(),
                decided_by: r.decider,
                decided_at: r.decidedAt?.toISOString() ?? null,
                decision_note: r.decisionNote,
                can_decide: !expired &&
                    r.status === 'pending' &&
                    this.mayDecide(viewer, r.action, r.requestedBy),
            };
        });
    }
    /** Approvals waiting for this person (the console's badge). */
    async waitingFor(viewer) {
        const actions = Object.keys(exports.APPROVER_PERMISSION).filter((a) => viewer.permissions[exports.APPROVER_PERMISSION[a]]);
        if (!actions.length)
            return 0;
        return this.platform.db.staffApproval.count({
            where: {
                status: 'pending',
                action: { in: actions },
                requestedBy: { not: viewer.id },
                expiresAt: { gt: new Date() },
            },
        });
    }
    async approve(viewer, id, note) {
        await this.platform.db.$transaction(async (tx) => {
            const approval = await this.lockPending(tx, viewer, id);
            const handler = this.handlers.get(approval.action);
            if (!handler)
                throw new Error(`No handler for ${approval.action}`);
            const result = await handler.execute(tx, approval, viewer);
            await tx.staffApproval.update({
                where: { id },
                data: {
                    status: 'approved',
                    decidedBy: viewer.id,
                    decidedAt: new Date(),
                    decisionNote: note ?? null,
                    executedAt: new Date(),
                    result: result,
                },
            });
            await this.audit.write(tx, {
                actor: viewer.id,
                action: 'approval.approved',
                targetType: approval.targetType,
                targetId: approval.targetId,
                after: {
                    approval_id: id,
                    action: approval.action,
                    requested_by: approval.requestedBy,
                    result,
                },
                reason: note ?? `approved request ${id}`,
            });
        });
    }
    async reject(viewer, id, note) {
        await this.close(viewer, id, 'rejected', note);
    }
    /** The requester withdraws their own request. */
    async cancel(viewer, id) {
        await this.close(viewer, id, 'cancelled', 'withdrawn by the requester');
    }
    async close(viewer, id, status, note) {
        await this.platform.db.$transaction(async (tx) => {
            const approval = status === 'cancelled'
                ? await this.lockOwnPending(tx, viewer, id)
                : await this.lockPending(tx, viewer, id);
            await this.handlers.get(approval.action)?.release?.(tx, approval);
            await tx.staffApproval.update({
                where: { id },
                data: {
                    status,
                    decidedBy: status === 'rejected' ? viewer.id : null,
                    decidedAt: new Date(),
                    decisionNote: note,
                },
            });
            await this.audit.write(tx, {
                actor: viewer.id,
                action: `approval.${status}`,
                targetType: approval.targetType,
                targetId: approval.targetId,
                after: { approval_id: id, action: approval.action },
                reason: note,
            });
        });
    }
    mayDecide(viewer, action, requestedBy) {
        return requestedBy !== viewer.id && Boolean(viewer.permissions[exports.APPROVER_PERMISSION[action]]);
    }
    /** The pending request, locked; refused when expired, own, or the viewer is not eligible. */
    async lockPending(tx, viewer, id) {
        const row = await this.lock(tx, id);
        if (row.requested_by === viewer.id) {
            throw new problem_1.ProblemException('permission_denied', 'You cannot decide your own request; a second person must');
        }
        if (!viewer.permissions[exports.APPROVER_PERMISSION[row.action]]) {
            throw new problem_1.ProblemException('permission_denied', 'Your staff role cannot decide this request');
        }
        return this.pending(row);
    }
    async lockOwnPending(tx, viewer, id) {
        const row = await this.lock(tx, id);
        if (row.requested_by !== viewer.id)
            throw new problem_1.ProblemException('permission_denied', 'Only the requester can withdraw a request');
        return this.pending(row);
    }
    async lock(tx, id) {
        const [row] = await tx.$queryRaw `SELECT id::text, action, target_type, target_id, payload, requested_by::text, status, expires_at
      FROM platform.staff_approvals WHERE id = ${id}::uuid FOR UPDATE`;
        if (!row)
            throw new problem_1.ProblemException('not_found');
        return row;
    }
    pending(row) {
        if (row.status !== 'pending')
            throw new problem_1.ProblemException('conflict', `This request is already ${row.status}`);
        // Shown as expired in lists; it stays pending in the table until someone asks again.
        if (row.expires_at <= new Date()) {
            throw new problem_1.ProblemException('conflict', 'This request has expired; ask again');
        }
        return {
            id: row.id,
            action: row.action,
            targetType: row.target_type,
            targetId: row.target_id,
            payload: row.payload,
            requestedBy: row.requested_by,
        };
    }
};
exports.ApprovalsService = ApprovalsService;
exports.ApprovalsService = ApprovalsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [platform_database_service_1.PlatformDatabase,
        platform_audit_service_1.PlatformAuditService])
], ApprovalsService);
//# sourceMappingURL=approvals.service.js.map