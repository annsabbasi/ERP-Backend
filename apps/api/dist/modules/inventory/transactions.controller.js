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
var _a, _b, _c, _d;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const etag_1 = require("../../common/etag");
const openapi_1 = require("../../common/openapi");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const access_decorators_1 = require("../access/access.decorators");
const transactions_service_1 = require("./transactions.service");
// Inventory transactions API (Part 06 §6.6.1): /inventory/documents (every stock document, GR to
// CNT), /inventory/transfers, /inventory/adjustments and /inventory/counts. Reads send an ETag;
// every step needs it back in If-Match.
const pipe = (schema) => new zod_validation_pipe_1.ZodValidationPipe(schema);
function tagged(response, record) {
    response.setHeader('ETag', (0, etag_1.etagFor)(record.version));
    return record;
}
let TransactionsController = class TransactionsController {
    transactions;
    constructor(transactions) {
        this.transactions = transactions;
    }
    list(kind, query) {
        return this.transactions.documents({ ...query, kind });
    }
    // documents
    documents(query) {
        return this.transactions.documents(query);
    }
    async document(id, response) {
        return tagged(response, await this.transactions.document(id));
    }
    // transfers
    transfers(query) {
        return this.list('transfer', query);
    }
    async createTransfer(body, response) {
        return tagged(response, await this.transactions.createTransfer(body));
    }
    async transfer(id, response) {
        return tagged(response, await this.transactions.document(id, 'transfer'));
    }
    async updateTransfer(id, ifMatch, body, response) {
        return tagged(response, await this.transactions.updateTransfer(id, ifMatch, body));
    }
    async dispatch(id, ifMatch, response) {
        return tagged(response, await this.transactions.dispatch(id, ifMatch));
    }
    async receive(id, ifMatch, body, response) {
        return tagged(response, await this.transactions.receive(id, ifMatch, body));
    }
    async cancelTransfer(id, ifMatch, response) {
        return tagged(response, await this.transactions.cancel(id, 'transfer', ifMatch));
    }
    // adjustments
    adjustments(query) {
        return this.list('adjustment', query);
    }
    async createAdjustment(body, response) {
        return tagged(response, await this.transactions.createAdjustment(body));
    }
    async adjustment(id, response) {
        return tagged(response, await this.transactions.document(id, 'adjustment'));
    }
    async updateAdjustment(id, ifMatch, body, response) {
        return tagged(response, await this.transactions.updateAdjustment(id, ifMatch, body));
    }
    async submitAdjustment(id, ifMatch, response) {
        return tagged(response, await this.transactions.submitAdjustment(id, ifMatch));
    }
    async approveAdjustment(id, ifMatch, body, response) {
        return tagged(response, await this.transactions.decideAdjustment(id, ifMatch, 'approve', body.remark));
    }
    async returnAdjustment(id, ifMatch, body, response) {
        return tagged(response, await this.transactions.decideAdjustment(id, ifMatch, 'return', body.remark));
    }
    async postAdjustment(id, ifMatch, response) {
        return tagged(response, await this.transactions.postAdjustment(id, ifMatch));
    }
    async cancelAdjustment(id, ifMatch, response) {
        return tagged(response, await this.transactions.cancel(id, 'adjustment', ifMatch));
    }
    // counts
    counts(query) {
        return this.list('count', query);
    }
    async createCount(body, response) {
        return tagged(response, await this.transactions.createCount(body));
    }
    async count(id, response) {
        return tagged(response, await this.transactions.document(id, 'count'));
    }
    async enterCounts(id, ifMatch, body, response) {
        return tagged(response, await this.transactions.enterCounts(id, ifMatch, body));
    }
    async finishCount(id, ifMatch, response) {
        return tagged(response, await this.transactions.finishCount(id, ifMatch));
    }
    async postCount(id, ifMatch, response) {
        return tagged(response, await this.transactions.postCount(id, ifMatch));
    }
    async cancelCount(id, ifMatch, response) {
        return tagged(response, await this.transactions.cancel(id, 'count', ifMatch));
    }
};
exports.TransactionsController = TransactionsController;
__decorate([
    (0, common_1.Get)('documents'),
    (0, access_decorators_1.RequirePermission)('inventory.stock.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentsSchema, 'Stock documents of every kind, newest first'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.StockDocumentQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [typeof (_a = typeof common_1.Query !== "undefined" && common_1.Query) === "function" ? _a : Object]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "documents", null);
__decorate([
    (0, common_1.Get)('documents/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.stock.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'A stock document with its lines'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "document", null);
__decorate([
    (0, common_1.Get)('transfers'),
    (0, access_decorators_1.RequirePermission)('inventory.transfers.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentsSchema, 'Transfers; status=dispatched lists what is in transit'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.StockDocumentQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [typeof (_b = typeof common_1.Query !== "undefined" && common_1.Query) === "function" ? _b : Object]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "transfers", null);
__decorate([
    (0, common_1.Post)('transfers'),
    (0, access_decorators_1.RequirePermission)('inventory.transfers.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.StockDocumentSchema, 'Created as a draft (TR-…)'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.TransferInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "createTransfer", null);
__decorate([
    (0, common_1.Get)('transfers/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.transfers.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'The transfer with its lines'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "transfer", null);
__decorate([
    (0, common_1.Put)('transfers/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.transfers.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Saved while draft (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.TransferInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "updateTransfer", null);
__decorate([
    (0, common_1.Post)('transfers/:id/dispatch'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.transfers.dispatch'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Out of the source warehouse; in transit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "dispatch", null);
__decorate([
    (0, common_1.Post)('transfers/:id/receive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.transfers.receive'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Into the destination; shortfalls recorded'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.TransferReceiptSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "receive", null);
__decorate([
    (0, common_1.Post)('transfers/:id/cancel'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.transfers.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Cancelled while draft'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "cancelTransfer", null);
__decorate([
    (0, common_1.Get)('adjustments'),
    (0, access_decorators_1.RequirePermission)('inventory.adjustments.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentsSchema, 'Stock adjustments, newest first'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.StockDocumentQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [typeof (_c = typeof common_1.Query !== "undefined" && common_1.Query) === "function" ? _c : Object]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "adjustments", null);
__decorate([
    (0, common_1.Post)('adjustments'),
    (0, access_decorators_1.RequirePermission)('inventory.adjustments.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.StockDocumentSchema, 'Created as a draft (ADJ-…)'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.AdjustmentInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "createAdjustment", null);
__decorate([
    (0, common_1.Get)('adjustments/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.adjustments.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'The adjustment with its lines'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "adjustment", null);
__decorate([
    (0, common_1.Put)('adjustments/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.adjustments.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Saved while draft (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.AdjustmentInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "updateAdjustment", null);
__decorate([
    (0, common_1.Post)('adjustments/:id/submit'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.adjustments.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Sent for approval, or approved at once at or below the approval value'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "submitAdjustment", null);
__decorate([
    (0, common_1.Post)('adjustments/:id/approve'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.adjustments.approve'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Approved by someone other than who sent it'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.StockDecisionSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "approveAdjustment", null);
__decorate([
    (0, common_1.Post)('adjustments/:id/return'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.adjustments.approve'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Back to draft with the reason'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.StockDecisionSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "returnAdjustment", null);
__decorate([
    (0, common_1.Post)('adjustments/:id/post'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.adjustments.post'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Stock added or taken away'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "postAdjustment", null);
__decorate([
    (0, common_1.Post)('adjustments/:id/cancel'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.adjustments.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Cancelled before posting'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "cancelAdjustment", null);
__decorate([
    (0, common_1.Get)('counts'),
    (0, access_decorators_1.RequirePermission)('inventory.counts.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentsSchema, 'Stock counts, newest first'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.StockDocumentQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [typeof (_d = typeof common_1.Query !== "undefined" && common_1.Query) === "function" ? _d : Object]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "counts", null);
__decorate([
    (0, common_1.Post)('counts'),
    (0, access_decorators_1.RequirePermission)('inventory.counts.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.StockDocumentSchema, 'Started (CNT-…), with what the system expects frozen'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.CountInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "createCount", null);
__decorate([
    (0, common_1.Get)('counts/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.counts.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'The count; blind counts hide what is expected from counters'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "count", null);
__decorate([
    (0, common_1.Put)('counts/:id/entries'),
    (0, access_decorators_1.RequirePermission)('inventory.counts.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Counted quantities saved (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.CountEntriesSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "enterCounts", null);
__decorate([
    (0, common_1.Post)('counts/:id/finish'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.counts.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Counting finished; ready for review'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "finishCount", null);
__decorate([
    (0, common_1.Post)('counts/:id/post'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.counts.post'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Differences posted against today’s stock'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "postCount", null);
__decorate([
    (0, common_1.Post)('counts/:id/cancel'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.counts.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockDocumentSchema, 'Cancelled before posting'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "cancelCount", null);
exports.TransactionsController = TransactionsController = __decorate([
    (0, swagger_1.ApiTags)('inventory'),
    (0, common_1.Controller)('inventory'),
    __metadata("design:paramtypes", [transactions_service_1.TransactionsService])
], TransactionsController);
//# sourceMappingURL=transactions.controller.js.map