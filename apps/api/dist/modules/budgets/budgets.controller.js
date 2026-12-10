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
exports.AnnualBudgetsController = exports.BudgetProposalsController = exports.BudgetHeadsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const etag_1 = require("../../common/etag");
const openapi_1 = require("../../common/openapi");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const access_decorators_1 = require("../access/access.decorators");
const budgets_service_1 = require("./budgets.service");
// Budget setup API (finance.budgets): /finance/budget-heads, /finance/budget-proposals and
// /finance/annual-budgets. Reads send an ETag; every change needs it back in If-Match.
const pipe = (schema) => new zod_validation_pipe_1.ZodValidationPipe(schema);
function tagged(response, record) {
    response.setHeader('ETag', (0, etag_1.etagFor)(record.version));
    return record;
}
let BudgetHeadsController = class BudgetHeadsController {
    budgets;
    constructor(budgets) {
        this.budgets = budgets;
    }
    list(query) {
        return this.budgets.heads(query);
    }
    async create(body, response) {
        return tagged(response, await this.budgets.createHead(body));
    }
    async update(id, ifMatch, body, response) {
        return tagged(response, await this.budgets.updateHead(id, ifMatch, body));
    }
    async archive(id, ifMatch, response) {
        return tagged(response, await this.budgets.archiveHead(id, ifMatch, true));
    }
    async restore(id, ifMatch, response) {
        return tagged(response, await this.budgets.archiveHead(id, ifMatch, false));
    }
};
exports.BudgetHeadsController = BudgetHeadsController;
__decorate([
    (0, common_1.Get)(),
    (0, access_decorators_1.RequirePermission)('finance.budget_heads.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetHeadsSchema, 'Budget heads, by code'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.MasterListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BudgetHeadsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, access_decorators_1.RequirePermission)('finance.budget_heads.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.BudgetHeadSchema, 'Created'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.BudgetHeadInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetHeadsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, access_decorators_1.RequirePermission)('finance.budget_heads.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetHeadSchema, 'Saved (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.BudgetHeadInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetHeadsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.budget_heads.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetHeadSchema, 'Archived (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetHeadsController.prototype, "archive", null);
__decorate([
    (0, common_1.Post)(':id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.budget_heads.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetHeadSchema, 'Restored (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetHeadsController.prototype, "restore", null);
exports.BudgetHeadsController = BudgetHeadsController = __decorate([
    (0, swagger_1.ApiTags)('budgets'),
    (0, common_1.Controller)('finance/budget-heads'),
    __metadata("design:paramtypes", [budgets_service_1.BudgetsService])
], BudgetHeadsController);
let BudgetProposalsController = class BudgetProposalsController {
    budgets;
    constructor(budgets) {
        this.budgets = budgets;
    }
    list(query) {
        return this.budgets.proposals(query);
    }
    async create(body, response) {
        return tagged(response, await this.budgets.createProposal(body));
    }
    async get(id, response) {
        return tagged(response, await this.budgets.proposal(id));
    }
    async update(id, ifMatch, body, response) {
        return tagged(response, await this.budgets.updateProposal(id, ifMatch, body));
    }
    async remove(id, ifMatch) {
        await this.budgets.deleteProposal(id, ifMatch);
    }
    async submit(id, ifMatch, response) {
        return tagged(response, await this.budgets.submitProposal(id, ifMatch));
    }
    async approve(id, ifMatch, body, response) {
        return tagged(response, await this.budgets.decideProposal(id, ifMatch, 'approved', body.remark));
    }
    async return(id, ifMatch, body, response) {
        return tagged(response, await this.budgets.decideProposal(id, ifMatch, 'returned', body.remark));
    }
};
exports.BudgetProposalsController = BudgetProposalsController;
__decorate([
    (0, common_1.Get)(),
    (0, access_decorators_1.RequirePermission)('finance.budget_proposals.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetProposalsSchema, 'Department budget proposals in the caller’s scope'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.BudgetProposalListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BudgetProposalsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, access_decorators_1.RequirePermission)('finance.budget_proposals.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.BudgetProposalSchema, 'Created as a draft'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.BudgetProposalInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetProposalsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, access_decorators_1.RequirePermission)('finance.budget_proposals.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetProposalSchema, 'The proposal with its lines'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BudgetProposalsController.prototype, "get", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, access_decorators_1.RequirePermission)('finance.budget_proposals.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetProposalSchema, 'Saved while draft or returned (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.BudgetProposalInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetProposalsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(204),
    (0, access_decorators_1.RequirePermission)('finance.budget_proposals.delete'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BudgetProposalsController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/submit'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.budget_proposals.submit'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetProposalSchema, 'Submitted by the department’s head (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetProposalsController.prototype, "submit", null);
__decorate([
    (0, common_1.Post)(':id/approve'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.budget_proposals.approve'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetProposalSchema, 'Approved (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.DecisionRequestSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetProposalsController.prototype, "approve", null);
__decorate([
    (0, common_1.Post)(':id/return'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.budget_proposals.reject'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetProposalSchema, 'Returned to the department with the reason (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.DecisionRequestSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetProposalsController.prototype, "return", null);
exports.BudgetProposalsController = BudgetProposalsController = __decorate([
    (0, swagger_1.ApiTags)('budgets'),
    (0, common_1.Controller)('finance/budget-proposals'),
    __metadata("design:paramtypes", [budgets_service_1.BudgetsService])
], BudgetProposalsController);
let AnnualBudgetsController = class AnnualBudgetsController {
    budgets;
    constructor(budgets) {
        this.budgets = budgets;
    }
    list() {
        return this.budgets.annualBudgets();
    }
    async create(body, response) {
        return tagged(response, await this.budgets.createAnnual(body));
    }
    async get(id, response) {
        return tagged(response, await this.budgets.annualBudget(id));
    }
    async submit(id, ifMatch, response) {
        return tagged(response, await this.budgets.submitAnnual(id, ifMatch));
    }
    async approve(id, ifMatch, body, response) {
        return tagged(response, await this.budgets.approveAnnual(id, ifMatch, body.remark));
    }
    async return(id, ifMatch, body, response) {
        return tagged(response, await this.budgets.returnAnnual(id, ifMatch, body.remark));
    }
};
exports.AnnualBudgetsController = AnnualBudgetsController;
__decorate([
    (0, common_1.Get)(),
    (0, access_decorators_1.RequirePermission)('finance.annual_budgets.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.AnnualBudgetsSchema, 'Annual budgets, newest year first'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AnnualBudgetsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, access_decorators_1.RequirePermission)('finance.annual_budgets.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.AnnualBudgetSchema, 'Created as a draft for the fiscal year'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.AnnualBudgetCreateSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AnnualBudgetsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, access_decorators_1.RequirePermission)('finance.annual_budgets.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.AnnualBudgetSchema, 'Totals by department and budget head'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AnnualBudgetsController.prototype, "get", null);
__decorate([
    (0, common_1.Post)(':id/submit'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.annual_budgets.submit'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.AnnualBudgetSchema, 'Submitted for approval; the year’s proposals lock'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AnnualBudgetsController.prototype, "submit", null);
__decorate([
    (0, common_1.Post)(':id/approve'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.annual_budgets.approve'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.AnnualBudgetSchema, 'Approved and frozen'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.DecisionRequestSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AnnualBudgetsController.prototype, "approve", null);
__decorate([
    (0, common_1.Post)(':id/return'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.annual_budgets.reject'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.AnnualBudgetSchema, 'Back to draft with the reason'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.DecisionRequestSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AnnualBudgetsController.prototype, "return", null);
exports.AnnualBudgetsController = AnnualBudgetsController = __decorate([
    (0, swagger_1.ApiTags)('budgets'),
    (0, common_1.Controller)('finance/annual-budgets'),
    __metadata("design:paramtypes", [budgets_service_1.BudgetsService])
], AnnualBudgetsController);
//# sourceMappingURL=budgets.controller.js.map