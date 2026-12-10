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
exports.BudgetsService = void 0;
const common_1 = require("@nestjs/common");
const contracts_1 = require("@erp/contracts");
const db_1 = require("@erp/db");
const etag_1 = require("../../common/etag");
const problem_1 = require("../../common/problem");
const records_1 = require("../../common/records");
const scope_service_1 = require("../access/scope.service");
const database_service_1 = require("../database/database.service");
const PROPOSAL_SCOPE = { createdBy: 'createdBy', department: 'departmentId' };
const EDITABLE = ['draft', 'returned'];
const PROPOSAL_DETAIL = {
    department: { select: { id: true, code: true, name: true, headMembershipId: true } },
    lines: {
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        include: { budgetHead: { select: { id: true, code: true, name: true, kind: true } } },
    },
};
const ZERO = new db_1.Decimal(0);
const sum = (values) => values.reduce((a, b) => a.plus(b), ZERO);
let BudgetsService = class BudgetsService {
    db;
    scope;
    records;
    constructor(db, scope, records) {
        this.db = db;
        this.scope = scope;
        this.records = records;
    }
    // ───────────────────────────── budget heads ─────────────────────────────
    async heads(query) {
        const rows = await this.db.tx.budgetHead.findMany({
            where: {
                archivedAt: query.archived ? { not: null } : null,
                ...(query.q
                    ? {
                        OR: [
                            { code: { contains: query.q.toUpperCase() } },
                            { name: { contains: query.q, mode: 'insensitive' } },
                        ],
                    }
                    : {}),
            },
            orderBy: [{ code: 'asc' }],
            take: 1000,
        });
        return { data: rows.map(toHead) };
    }
    async createHead(input) {
        const { membershipId, tenantId } = this.records.access();
        await this.checkHeadCode(input.code, null);
        const row = await this.db.tx.budgetHead.create({
            data: {
                tenantId,
                code: input.code,
                name: input.name,
                kind: input.kind,
                description: input.description,
                createdBy: membershipId,
                updatedBy: membershipId,
            },
        });
        await this.records.audit('budget_head.created', 'budget_head', row.id, null, { ...input });
        return toHead(row);
    }
    async updateHead(id, ifMatch, input) {
        const current = await this.headById(id);
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (current.archivedAt)
            throw new problem_1.ProblemException('conflict', 'Restore the budget head first');
        await this.checkHeadCode(input.code, id);
        await this.bumpHead(id, current.version, {
            code: input.code,
            name: input.name,
            kind: input.kind,
            description: input.description,
        });
        await this.records.audit('budget_head.updated', 'budget_head', id, { code: current.code, name: current.name, kind: current.kind }, { ...input });
        return toHead(await this.db.tx.budgetHead.findUniqueOrThrow({ where: { id } }));
    }
    async archiveHead(id, ifMatch, archived) {
        const current = await this.headById(id);
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (archived === (current.archivedAt !== null)) {
            throw new problem_1.ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
        }
        await this.bumpHead(id, current.version, { archivedAt: archived ? new Date() : null });
        await this.records.audit(archived ? 'budget_head.archived' : 'budget_head.restored', 'budget_head', id, null, null);
        return toHead(await this.db.tx.budgetHead.findUniqueOrThrow({ where: { id } }));
    }
    // ───────────────────────────── department proposals ─────────────────────────────
    async proposals(query) {
        const scope = this.scope.where('finance.budget_proposals.view', PROPOSAL_SCOPE);
        const rows = await this.db.tx.budgetProposal.findMany({
            where: {
                AND: [
                    (scope ?? {}),
                    query.fiscal_year ? { fiscalYear: query.fiscal_year } : {},
                    query.department_id ? { departmentId: query.department_id } : {},
                    query.status ? { status: query.status } : {},
                ],
            },
            orderBy: [{ fiscalYear: 'desc' }, { department: { code: 'asc' } }],
            include: {
                department: { select: { id: true, code: true, name: true } },
                _count: { select: { lines: true } },
            },
            take: 500,
        });
        return {
            data: rows.map((r) => ({
                id: r.id,
                fiscal_year: r.fiscalYear,
                fiscal_year_label: (0, contracts_1.fiscalYearLabel)(r.fiscalYear),
                department: r.department,
                title: r.title,
                status: r.status,
                total: (0, records_1.moneyText)(r.total),
                lines: r._count.lines,
                submitted_at: r.submittedAt?.toISOString() ?? null,
                updated_at: r.updatedAt.toISOString(),
            })),
        };
    }
    async proposal(id) {
        return this.proposalDetail(await this.loadProposal(id, 'finance.budget_proposals.view'));
    }
    async createProposal(input) {
        const { membershipId, tenantId } = this.records.access();
        await this.checkDepartment(input.department_id);
        await this.assertYearOpen(input.fiscal_year);
        await this.checkLines(input);
        const taken = await this.db.tx.budgetProposal.findFirst({
            where: { fiscalYear: input.fiscal_year, departmentId: input.department_id },
            select: { id: true },
        });
        if (taken) {
            throw (0, records_1.fieldConflict)('department_id', `This department already has a proposal for ${(0, contracts_1.fiscalYearLabel)(input.fiscal_year)}`);
        }
        const row = await this.db.tx.budgetProposal.create({
            data: {
                tenantId,
                fiscalYear: input.fiscal_year,
                departmentId: input.department_id,
                title: input.title,
                notes: input.notes,
                total: sum(input.lines.map((l) => new db_1.Decimal(l.amount))),
                createdBy: membershipId,
                updatedBy: membershipId,
                lines: { create: input.lines.map(lineData) },
            },
            include: PROPOSAL_DETAIL,
        });
        await this.records.audit('budget_proposal.created', 'budget_proposal', row.id, null, snapshot(row));
        return this.proposalDetail(row);
    }
    async updateProposal(id, ifMatch, input) {
        const current = await this.loadProposal(id, 'finance.budget_proposals.update');
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        this.assertEditable(current);
        await this.assertYearOpen(current.fiscalYear);
        if (input.fiscal_year !== current.fiscalYear || input.department_id !== current.departmentId) {
            throw new problem_1.ProblemException('validation_failed', 'The fiscal year and the department of a proposal cannot change; start a new one', { errors: [{ field: 'department_id', message: 'Cannot change' }] });
        }
        await this.checkLines(input);
        const { membershipId, tenantId } = this.records.access();
        await this.bumpProposal(id, current.version, {
            title: input.title,
            notes: input.notes,
            total: sum(input.lines.map((l) => new db_1.Decimal(l.amount))),
            updatedBy: membershipId,
        });
        await this.db.tx.budgetProposalLine.deleteMany({ where: { proposalId: id } });
        if (input.lines.length) {
            await this.db.tx.budgetProposalLine.createMany({
                data: input.lines.map((l, i) => ({ ...lineData(l, i), tenantId, proposalId: id })),
            });
        }
        const updated = await this.reloadProposal(id);
        await this.records.audit('budget_proposal.updated', 'budget_proposal', id, snapshot(current), snapshot(updated));
        return this.proposalDetail(updated);
    }
    async deleteProposal(id, ifMatch) {
        const current = await this.loadProposal(id, 'finance.budget_proposals.delete');
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        this.assertEditable(current);
        await this.assertYearOpen(current.fiscalYear);
        await this.db.tx.budgetProposal.delete({ where: { id } });
        await this.records.audit('budget_proposal.deleted', 'budget_proposal', id, snapshot(current), null);
    }
    /** The department's head sends the proposal for approval (or someone who may for every department). */
    async submitProposal(id, ifMatch) {
        const current = await this.loadProposal(id, 'finance.budget_proposals.submit');
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        this.assertEditable(current);
        await this.assertYearOpen(current.fiscalYear);
        if (!current.lines.length || current.total.lte(0)) {
            throw new problem_1.ProblemException('validation_failed', 'Add at least one line before submitting', {
                errors: [{ field: 'lines', message: 'Add at least one line before submitting' }],
            });
        }
        const { membershipId } = this.records.access();
        const isHead = current.department.headMembershipId === membershipId;
        if (!isHead && !this.records.companyWide('finance.budget_proposals.submit')) {
            throw new problem_1.ProblemException('permission_denied', current.department.headMembershipId
                ? 'Only the head of the department submits its budget proposal'
                : 'The department has no head; someone who submits for every department must send it');
        }
        await this.bumpProposal(id, current.version, {
            status: 'submitted',
            submittedAt: new Date(),
            submittedBy: membershipId,
            decidedAt: null,
            decidedBy: null,
            decisionRemark: null,
            updatedBy: membershipId,
        });
        await this.records.audit('budget_proposal.submitted', 'budget_proposal', id, null, {
            by_head: isHead,
        });
        return this.proposalDetail(await this.reloadProposal(id));
    }
    /** Approve a submitted proposal, or return it to the department with the reason. */
    async decideProposal(id, ifMatch, decision, remark) {
        const permission = decision === 'approved'
            ? 'finance.budget_proposals.approve'
            : 'finance.budget_proposals.reject';
        const current = await this.loadProposal(id, permission);
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        await this.assertYearOpen(current.fiscalYear);
        const allowed = decision === 'approved' ? ['submitted'] : ['submitted', 'approved'];
        if (!allowed.includes(current.status)) {
            throw new problem_1.ProblemException('conflict', decision === 'approved'
                ? 'Only a submitted proposal can be approved'
                : 'Only a submitted or approved proposal can be returned');
        }
        if (decision === 'returned' && !remark) {
            throw (0, records_1.fieldInvalid)('remark', 'Say why the proposal goes back to the department');
        }
        const { membershipId } = this.records.access();
        await this.bumpProposal(id, current.version, {
            status: decision,
            decidedAt: new Date(),
            decidedBy: membershipId,
            decisionRemark: remark,
            updatedBy: membershipId,
        });
        await this.records.audit(`budget_proposal.${decision}`, 'budget_proposal', id, null, {
            remark,
        });
        return this.proposalDetail(await this.reloadProposal(id));
    }
    // ───────────────────────────── annual budget ─────────────────────────────
    async annualBudgets() {
        const rows = await this.db.tx.annualBudget.findMany({
            orderBy: [{ fiscalYear: 'desc' }],
            take: 100,
        });
        const live = await this.db.tx.budgetProposal.groupBy({
            by: ['fiscalYear'],
            where: { status: 'approved', fiscalYear: { in: rows.map((r) => r.fiscalYear) } },
            _sum: { total: true },
        });
        const liveTotal = new Map(live.map((l) => [l.fiscalYear, l._sum.total ?? ZERO]));
        return {
            data: rows.map((r) => ({
                id: r.id,
                fiscal_year: r.fiscalYear,
                fiscal_year_label: (0, contracts_1.fiscalYearLabel)(r.fiscalYear),
                title: r.title,
                status: r.status,
                total: (0, records_1.moneyText)(r.status === 'approved' ? r.total : (liveTotal.get(r.fiscalYear) ?? ZERO)),
                approved_at: r.approvedAt?.toISOString() ?? null,
                updated_at: r.updatedAt.toISOString(),
            })),
        };
    }
    async annualBudget(id) {
        (0, records_1.assertId)(id);
        const row = await this.db.tx.annualBudget.findUnique({ where: { id } });
        if (!row)
            throw new problem_1.ProblemException('not_found');
        return this.annualDetail(row);
    }
    async createAnnual(input) {
        const { membershipId, tenantId } = this.records.access();
        const taken = await this.db.tx.annualBudget.findFirst({
            where: { fiscalYear: input.fiscal_year },
            select: { id: true },
        });
        if (taken) {
            throw (0, records_1.fieldConflict)('fiscal_year', `There is already an annual budget for ${(0, contracts_1.fiscalYearLabel)(input.fiscal_year)}`);
        }
        const row = await this.db.tx.annualBudget.create({
            data: {
                tenantId,
                fiscalYear: input.fiscal_year,
                title: input.title,
                notes: input.notes,
                createdBy: membershipId,
                updatedBy: membershipId,
            },
        });
        await this.records.audit('annual_budget.created', 'annual_budget', row.id, null, { ...input });
        return this.annualDetail(row);
    }
    /** Send the year's budget for approval; the year's proposals are locked from now on. */
    async submitAnnual(id, ifMatch) {
        const current = await this.annualById(id);
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (current.status !== 'draft')
            throw new problem_1.ProblemException('conflict', 'Only a draft can be submitted');
        const year = current.fiscalYear;
        const pending = await this.db.tx.budgetProposal.count({
            where: { fiscalYear: year, status: 'submitted' },
        });
        if (pending) {
            throw new problem_1.ProblemException('conflict', `${pending} department proposal(s) for ${(0, contracts_1.fiscalYearLabel)(year)} still wait for a decision`);
        }
        const approved = await this.db.tx.budgetProposal.count({
            where: { fiscalYear: year, status: 'approved' },
        });
        if (!approved) {
            throw new problem_1.ProblemException('conflict', `No department proposal for ${(0, contracts_1.fiscalYearLabel)(year)} is approved yet`);
        }
        const { membershipId } = this.records.access();
        await this.bumpAnnual(id, current.version, {
            status: 'submitted',
            submittedAt: new Date(),
            submittedBy: membershipId,
            remark: null,
            updatedBy: membershipId,
        });
        await this.records.audit('annual_budget.submitted', 'annual_budget', id, null, null);
        return this.annualDetail(await this.db.tx.annualBudget.findUniqueOrThrow({ where: { id } }));
    }
    /** Approve: the approved proposals' lines are frozen into the annual budget. */
    async approveAnnual(id, ifMatch, remark) {
        const current = await this.annualById(id);
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (current.status !== 'submitted') {
            throw new problem_1.ProblemException('conflict', 'Only a submitted annual budget can be approved');
        }
        const { membershipId, tenantId } = this.records.access();
        const proposals = await this.db.tx.budgetProposal.findMany({
            where: { fiscalYear: current.fiscalYear, status: 'approved' },
            include: { lines: true },
        });
        const lines = proposals.flatMap((p) => p.lines.map((l) => ({
            tenantId,
            annualBudgetId: id,
            proposalId: p.id,
            departmentId: p.departmentId,
            budgetHeadId: l.budgetHeadId,
            amount: l.amount,
        })));
        await this.db.tx.annualBudgetLine.createMany({ data: lines });
        await this.bumpAnnual(id, current.version, {
            status: 'approved',
            approvedAt: new Date(),
            approvedBy: membershipId,
            remark,
            total: sum(lines.map((l) => l.amount)),
            updatedBy: membershipId,
        });
        await this.records.audit('annual_budget.approved', 'annual_budget', id, null, {
            remark,
            proposals: proposals.length,
        });
        return this.annualDetail(await this.db.tx.annualBudget.findUniqueOrThrow({ where: { id } }));
    }
    /** Send a submitted annual budget back to draft, with the reason; proposals unlock. */
    async returnAnnual(id, ifMatch, remark) {
        const current = await this.annualById(id);
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (current.status !== 'submitted') {
            throw new problem_1.ProblemException('conflict', 'Only a submitted annual budget can be returned');
        }
        if (!remark)
            throw (0, records_1.fieldInvalid)('remark', 'Say why the annual budget goes back');
        const { membershipId } = this.records.access();
        await this.bumpAnnual(id, current.version, {
            status: 'draft',
            remark,
            updatedBy: membershipId,
        });
        await this.records.audit('annual_budget.returned', 'annual_budget', id, null, { remark });
        return this.annualDetail(await this.db.tx.annualBudget.findUniqueOrThrow({ where: { id } }));
    }
    // ───────────────────────────── helpers ─────────────────────────────
    async headById(id) {
        (0, records_1.assertId)(id);
        const row = await this.db.tx.budgetHead.findUnique({ where: { id } });
        if (!row)
            throw new problem_1.ProblemException('not_found');
        return row;
    }
    async annualById(id) {
        (0, records_1.assertId)(id);
        const row = await this.db.tx.annualBudget.findUnique({ where: { id } });
        if (!row)
            throw new problem_1.ProblemException('not_found');
        return row;
    }
    loadProposal(id, permission) {
        (0, records_1.assertId)(id);
        return this.scope.one(permission, PROPOSAL_SCOPE, (scope) => this.db.tx.budgetProposal.findFirst({
            where: { AND: [{ id }, (scope ?? {})] },
            include: PROPOSAL_DETAIL,
        }));
    }
    reloadProposal(id) {
        return this.db.tx.budgetProposal.findUniqueOrThrow({ where: { id }, include: PROPOSAL_DETAIL });
    }
    assertEditable(p) {
        if (!EDITABLE.includes(p.status)) {
            throw new problem_1.ProblemException('conflict', p.status === 'submitted'
                ? 'The proposal is waiting for a decision; it can change once it is returned'
                : 'An approved proposal cannot change; it can be returned for revision first');
        }
    }
    /** While the year's annual budget is submitted or approved, its proposals are frozen. */
    async assertYearOpen(year) {
        if (await this.yearLocked(year)) {
            throw new problem_1.ProblemException('conflict', `The annual budget for ${(0, contracts_1.fiscalYearLabel)(year)} is submitted or approved; its proposals cannot change`);
        }
    }
    async yearLocked(year) {
        const annual = await this.db.tx.annualBudget.findFirst({
            where: { fiscalYear: year, status: { in: ['submitted', 'approved'] } },
            select: { id: true },
        });
        return annual !== null;
    }
    async checkDepartment(id) {
        const found = await this.db.tx.department.findFirst({
            where: { id, archivedAt: null },
            select: { id: true },
        });
        if (!found)
            throw (0, records_1.fieldInvalid)('department_id', 'Choose an active department');
    }
    /** Every line's budget head is active, every cost centre exists and is active. */
    async checkLines(input) {
        const headIds = [...new Set(input.lines.map((l) => l.budget_head_id))];
        const heads = headIds.length
            ? await this.db.tx.budgetHead.findMany({
                where: { id: { in: headIds }, archivedAt: null },
                select: { id: true },
            })
            : [];
        const activeHeads = new Set(heads.map((h) => h.id));
        const centreIds = [
            ...new Set(input.lines.flatMap((l) => (l.cost_centre_id ? [l.cost_centre_id] : []))),
        ];
        const centres = centreIds.length
            ? await this.db.tx.costCentre.findMany({
                where: { id: { in: centreIds }, archivedAt: null },
                select: { id: true },
            })
            : [];
        const activeCentres = new Set(centres.map((c) => c.id));
        const errors = input.lines.flatMap((l, i) => [
            ...(activeHeads.has(l.budget_head_id)
                ? []
                : [{ field: `lines.${i}.budget_head_id`, message: 'Choose an active budget head' }]),
            ...(l.cost_centre_id && !activeCentres.has(l.cost_centre_id)
                ? [{ field: `lines.${i}.cost_centre_id`, message: 'Choose an active cost centre' }]
                : []),
        ]);
        if (errors.length)
            throw new problem_1.ProblemException('validation_failed', undefined, { errors });
    }
    async checkHeadCode(code, exceptId) {
        const taken = await this.db.tx.budgetHead.findFirst({
            where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
            select: { id: true },
        });
        if (taken)
            throw (0, records_1.fieldConflict)('code', 'Another budget head already uses this code');
    }
    async bumpHead(id, version, data) {
        await this.bumped(this.db.tx.budgetHead.updateMany({
            where: { id, version },
            data: { ...data, updatedBy: this.records.access().membershipId, version: { increment: 1 } },
        }));
    }
    async bumpProposal(id, version, data) {
        await this.bumped(this.db.tx.budgetProposal.updateMany({
            where: { id, version },
            data: { ...data, version: { increment: 1 } },
        }));
    }
    async bumpAnnual(id, version, data) {
        await this.bumped(this.db.tx.annualBudget.updateMany({
            where: { id, version },
            data: { ...data, version: { increment: 1 } },
        }));
    }
    async bumped(write) {
        if ((await write).count !== 1) {
            throw new problem_1.ProblemException('precondition_failed', 'The record was changed by someone else; reload it');
        }
    }
    async proposalDetail(p) {
        const centreIds = p.lines.flatMap((l) => (l.costCentreId ? [l.costCentreId] : []));
        const centres = centreIds.length
            ? await this.db.tx.costCentre.findMany({
                where: { id: { in: centreIds } },
                select: { id: true, code: true, name: true },
            })
            : [];
        const centreById = new Map(centres.map((c) => [c.id, c]));
        const names = await this.records.memberNames([
            p.department.headMembershipId,
            p.submittedBy,
            p.decidedBy,
            p.createdBy,
        ]);
        return {
            id: p.id,
            fiscal_year: p.fiscalYear,
            fiscal_year_label: (0, contracts_1.fiscalYearLabel)(p.fiscalYear),
            department: { id: p.department.id, code: p.department.code, name: p.department.name },
            title: p.title,
            status: p.status,
            total: (0, records_1.moneyText)(p.total),
            lines: p.lines.length,
            submitted_at: p.submittedAt?.toISOString() ?? null,
            updated_at: p.updatedAt.toISOString(),
            notes: p.notes,
            lines_detail: p.lines.map((l) => ({
                id: l.id,
                budget_head: { ...l.budgetHead, kind: l.budgetHead.kind },
                cost_centre: l.costCentreId ? (centreById.get(l.costCentreId) ?? null) : null,
                amount: (0, records_1.moneyText)(l.amount),
                justification: l.justification,
            })),
            department_head: (0, records_1.ref)(p.department.headMembershipId, names),
            submitted_by: (0, records_1.ref)(p.submittedBy, names),
            decided_at: p.decidedAt?.toISOString() ?? null,
            decided_by: (0, records_1.ref)(p.decidedBy, names),
            decision_remark: p.decisionRemark,
            locked: await this.yearLocked(p.fiscalYear),
            created_at: p.createdAt.toISOString(),
            created_by: (0, records_1.ref)(p.createdBy, names),
            version: p.version,
        };
    }
    async annualDetail(a) {
        const proposals = await this.db.tx.budgetProposal.findMany({
            where: { fiscalYear: a.fiscalYear },
            include: {
                department: { select: { id: true, code: true, name: true } },
                lines: {
                    include: { budgetHead: { select: { id: true, code: true, name: true, kind: true } } },
                },
            },
            orderBy: [{ department: { code: 'asc' } }],
        });
        // Approved: what was frozen. Otherwise: the approved proposals as they are now.
        const frozen = a.status === 'approved'
            ? await this.db.tx.annualBudgetLine.findMany({
                where: { annualBudgetId: a.id },
                include: {
                    department: { select: { id: true, code: true, name: true } },
                    budgetHead: { select: { id: true, code: true, name: true, kind: true } },
                },
            })
            : null;
        const included = frozen
            ? frozen.map((l) => ({
                proposalId: l.proposalId,
                department: l.department,
                head: l.budgetHead,
                amount: l.amount,
            }))
            : proposals
                .filter((p) => p.status === 'approved')
                .flatMap((p) => p.lines.map((l) => ({
                proposalId: p.id,
                department: p.department,
                head: l.budgetHead,
                amount: l.amount,
            })));
        const byDepartment = new Map();
        const byHead = new Map();
        for (const l of included) {
            const d = byDepartment.get(l.department.id) ?? {
                department: l.department,
                proposal_id: l.proposalId,
                total: ZERO,
            };
            d.total = d.total.plus(l.amount);
            byDepartment.set(l.department.id, d);
            const h = byHead.get(l.head.id) ?? { budget_head: l.head, total: ZERO };
            h.total = h.total.plus(l.amount);
            byHead.set(l.head.id, h);
        }
        const includedProposals = new Set(included.map((l) => l.proposalId));
        const names = await this.records.memberNames([a.submittedBy, a.approvedBy]);
        return {
            id: a.id,
            fiscal_year: a.fiscalYear,
            fiscal_year_label: (0, contracts_1.fiscalYearLabel)(a.fiscalYear),
            title: a.title,
            status: a.status,
            total: (0, records_1.moneyText)(sum(included.map((l) => l.amount))),
            approved_at: a.approvedAt?.toISOString() ?? null,
            updated_at: a.updatedAt.toISOString(),
            notes: a.notes,
            departments: [...byDepartment.values()]
                .sort((x, y) => x.department.code.localeCompare(y.department.code))
                .map((d) => ({
                department: d.department,
                proposal_id: d.proposal_id,
                total: (0, records_1.moneyText)(d.total),
            })),
            heads: [...byHead.values()]
                .sort((x, y) => x.budget_head.code.localeCompare(y.budget_head.code))
                .map((h) => ({
                budget_head: { ...h.budget_head, kind: h.budget_head.kind },
                total: (0, records_1.moneyText)(h.total),
            })),
            not_included: proposals
                .filter((p) => !includedProposals.has(p.id))
                .map((p) => ({
                department: p.department,
                proposal_id: p.id,
                status: p.status,
                total: (0, records_1.moneyText)(p.total),
            })),
            submitted_at: a.submittedAt?.toISOString() ?? null,
            submitted_by: (0, records_1.ref)(a.submittedBy, names),
            approved_by: (0, records_1.ref)(a.approvedBy, names),
            remark: a.remark,
            version: a.version,
        };
    }
};
exports.BudgetsService = BudgetsService;
exports.BudgetsService = BudgetsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        scope_service_1.ScopeService,
        records_1.Records])
], BudgetsService);
function toHead(r) {
    return {
        id: r.id,
        code: r.code,
        name: r.name,
        kind: r.kind,
        description: r.description,
        archived_at: r.archivedAt?.toISOString() ?? null,
        updated_at: r.updatedAt.toISOString(),
        version: r.version,
    };
}
function lineData(l, sortOrder) {
    return {
        budgetHeadId: l.budget_head_id,
        costCentreId: l.cost_centre_id,
        amount: l.amount,
        justification: l.justification,
        sortOrder,
    };
}
/** What the audit log keeps of a proposal. */
function snapshot(p) {
    return {
        fiscal_year: p.fiscalYear,
        department_id: p.departmentId,
        title: p.title,
        status: p.status,
        total: (0, records_1.moneyText)(p.total),
        lines: p.lines.map((l) => ({
            budget_head_id: l.budgetHeadId,
            cost_centre_id: l.costCentreId,
            amount: (0, records_1.moneyText)(l.amount),
        })),
    };
}
//# sourceMappingURL=budgets.service.js.map