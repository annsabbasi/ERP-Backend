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
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const openapi_1 = require("../../common/openapi");
const problem_1 = require("../../common/problem");
const records_1 = require("../../common/records");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const access_decorators_1 = require("../access/access.decorators");
const reports_service_1 = require("./reports.service");
// Inventory reports API (Part 06 §6.6.3): /inventory/reports/{ledger, valuation, movement,
// adjustments, in-transit, count-variances}. JSON by default; with Accept: text/csv the same
// rows come as a CSV file, which needs inventory.reports.export.
const pipe = (schema) => new zod_validation_pipe_1.ZodValidationPipe(schema);
const wantsCsv = (accept) => (accept ?? '').includes('text/csv');
let ReportsController = class ReportsController {
    reports;
    records;
    constructor(reports, records) {
        this.reports = reports;
        this.records = records;
    }
    /** The report, or its CSV when asked for (and allowed). */
    answer(accept, response, name, report, csv) {
        if (!wantsCsv(accept))
            return report;
        if (!this.records.can('inventory.reports.export')) {
            throw new problem_1.ProblemException('permission_denied', 'Exporting reports needs inventory.reports.export');
        }
        response.setHeader('Content-Type', 'text/csv; charset=utf-8');
        response.setHeader('Content-Disposition', `attachment; filename="${name}.csv"`);
        return csv(report);
    }
    async ledger(query, accept, response) {
        return this.answer(accept, response, 'stock-ledger', await this.reports.ledger(query), (r) => (0, reports_service_1.toCsv)(['Date', 'Document', 'Kind', 'Warehouse', 'Quantity', 'Balance', 'Unit cost', 'Reference'], [
            ['', 'Opening', '', '', '', r.opening, '', ''],
            ...r.rows.map((x) => [
                x.moved_at,
                x.document_number,
                x.kind,
                x.warehouse.code,
                x.quantity,
                x.balance,
                x.unit_cost,
                x.reference,
            ]),
        ]));
    }
    async valuation(query, accept, response) {
        return this.answer(accept, response, 'stock-valuation', await this.reports.valuation(query), (r) => (0, reports_service_1.toCsv)(['Code', 'Name', 'Quantity', 'Average cost', 'Value', 'Share %'], [
            ...r.rows.map((x) => [
                x.key?.code ?? '',
                x.key?.name ?? 'None',
                x.quantity,
                x.average_cost,
                x.value,
                x.share_pct,
            ]),
            ['', 'Total', '', '', r.total_value, '100.00'],
        ]));
    }
    async movement(query, accept, response) {
        return this.answer(accept, response, 'stock-movement', await this.reports.movement(query), (r) => (0, reports_service_1.toCsv)(['Code', 'Name', 'In', 'Out', 'On hand', 'Last issue', 'Days since issue', 'Class'], r.rows.map((x) => [
            x.item.code,
            x.item.name,
            x.quantity_in,
            x.quantity_out,
            x.on_hand,
            x.last_issue,
            x.days_since_issue,
            x.class,
        ])));
    }
    async adjustments(query, accept, response) {
        return this.answer(accept, response, 'stock-adjustments', await this.reports.adjustments(query), (r) => (0, reports_service_1.toCsv)(['Document', 'Posted', 'Reason', 'Warehouse', 'Item', 'Quantity', 'Value'], r.rows.map((x) => [
            x.document_number,
            x.posted_at,
            x.reason,
            x.warehouse.code,
            x.item.code,
            x.quantity,
            x.value,
        ])));
    }
    async inTransit(accept, response) {
        return this.answer(accept, response, 'stock-in-transit', await this.reports.inTransit(), (r) => (0, reports_service_1.toCsv)(['Transfer', 'Dispatched', 'Days', 'From', 'To', 'Item', 'Quantity', 'Unit', 'Value'], r.rows.map((x) => [
            x.document_number,
            x.dispatched_at,
            x.days_in_transit,
            x.from_warehouse.code,
            x.to_warehouse.code,
            x.item.code,
            x.quantity,
            x.unit.code,
            x.value,
        ])));
    }
    async countVariances(query, accept, response) {
        return this.answer(accept, response, 'count-variances', await this.reports.countVariances(query), (r) => (0, reports_service_1.toCsv)(['Count', 'Posted', 'Warehouse', 'Item', 'Expected', 'Counted', 'Variance', 'Value'], r.rows.map((x) => [
            x.document_number,
            x.posted_at,
            x.warehouse.code,
            x.item.code,
            x.expected,
            x.counted,
            x.variance,
            x.value,
        ])));
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)('ledger'),
    (0, access_decorators_1.RequirePermission)('inventory.reports.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.LedgerReportSchema, 'An item’s movements with the running balance'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.LedgerReportQuerySchema))),
    __param(1, (0, common_1.Headers)('accept')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "ledger", null);
__decorate([
    (0, common_1.Get)('valuation'),
    (0, access_decorators_1.RequirePermission)('inventory.reports.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ValuationReportSchema, 'Stock value by item, warehouse or category'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.ValuationReportQuerySchema))),
    __param(1, (0, common_1.Headers)('accept')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "valuation", null);
__decorate([
    (0, common_1.Get)('movement'),
    (0, access_decorators_1.RequirePermission)('inventory.reports.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.MovementReportSchema, 'Fast, slow and non-moving items'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.MovementReportQuerySchema))),
    __param(1, (0, common_1.Headers)('accept')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "movement", null);
__decorate([
    (0, common_1.Get)('adjustments'),
    (0, access_decorators_1.RequirePermission)('inventory.reports.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.AdjustmentReportSchema, 'Posted adjustments by reason'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.AdjustmentReportQuerySchema))),
    __param(1, (0, common_1.Headers)('accept')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "adjustments", null);
__decorate([
    (0, common_1.Get)('in-transit'),
    (0, access_decorators_1.RequirePermission)('inventory.reports.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.InTransitReportSchema, 'Stock dispatched and not yet received'),
    __param(0, (0, common_1.Headers)('accept')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "inTransit", null);
__decorate([
    (0, common_1.Get)('count-variances'),
    (0, access_decorators_1.RequirePermission)('inventory.reports.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CountVarianceReportSchema, 'Differences found by posted stock counts'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.CountVarianceReportQuerySchema))),
    __param(1, (0, common_1.Headers)('accept')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "countVariances", null);
exports.ReportsController = ReportsController = __decorate([
    (0, swagger_1.ApiTags)('inventory'),
    (0, common_1.Controller)('inventory/reports'),
    __metadata("design:paramtypes", [reports_service_1.ReportsService,
        records_1.Records])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map