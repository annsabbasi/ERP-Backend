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
exports.CostCentresController = exports.DepartmentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const etag_1 = require("../../common/etag");
const openapi_1 = require("../../common/openapi");
const records_1 = require("../../common/records");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const access_decorators_1 = require("../access/access.decorators");
const org_service_1 = require("./org.service");
// Organization: departments and cost centres (Part 11 §11.10.4 "CRUD /admin/departments").
// Reads send an ETag; updates, archive and restore need it back in If-Match.
const pipe = (schema) => new zod_validation_pipe_1.ZodValidationPipe(schema);
function tagged(response, record) {
    response.setHeader('ETag', (0, etag_1.etagFor)(record.version));
    return record;
}
let DepartmentsController = class DepartmentsController {
    org;
    records;
    constructor(org, records) {
        this.org = org;
        this.records = records;
    }
    list(query) {
        return this.org.departments(query);
    }
    members() {
        return this.records.activeMembers();
    }
    async create(body, response) {
        return tagged(response, await this.org.createDepartment(body));
    }
    async update(id, ifMatch, body, response) {
        return tagged(response, await this.org.updateDepartment(id, ifMatch, body));
    }
    async archive(id, ifMatch, response) {
        return tagged(response, await this.org.archiveDepartment(id, ifMatch, true));
    }
    async restore(id, ifMatch, response) {
        return tagged(response, await this.org.archiveDepartment(id, ifMatch, false));
    }
};
exports.DepartmentsController = DepartmentsController;
__decorate([
    (0, common_1.Get)(),
    (0, access_decorators_1.RequirePermission)('core.departments.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DepartmentsSchema, 'Departments with their head, by code'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.MasterListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('members'),
    (0, access_decorators_1.RequirePermission)('core.departments.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.MemberChoicesSchema, 'Active members who can head a department'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "members", null);
__decorate([
    (0, common_1.Post)(),
    (0, access_decorators_1.RequirePermission)('core.departments.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.DepartmentSchema, 'Created; the ETag header carries its version'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.DepartmentInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], DepartmentsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, access_decorators_1.RequirePermission)('core.departments.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DepartmentSchema, 'Saved (If-Match the version you read)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.DepartmentInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], DepartmentsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('core.departments.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DepartmentSchema, 'Archived (If-Match the version you read)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], DepartmentsController.prototype, "archive", null);
__decorate([
    (0, common_1.Post)(':id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('core.departments.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DepartmentSchema, 'Restored (If-Match the version you read)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], DepartmentsController.prototype, "restore", null);
exports.DepartmentsController = DepartmentsController = __decorate([
    (0, swagger_1.ApiTags)('organization'),
    (0, common_1.Controller)('admin/departments'),
    __metadata("design:paramtypes", [org_service_1.OrgService,
        records_1.Records])
], DepartmentsController);
let CostCentresController = class CostCentresController {
    org;
    constructor(org) {
        this.org = org;
    }
    list(query) {
        return this.org.costCentres(query);
    }
    async create(body, response) {
        return tagged(response, await this.org.createCostCentre(body));
    }
    async update(id, ifMatch, body, response) {
        return tagged(response, await this.org.updateCostCentre(id, ifMatch, body));
    }
    async archive(id, ifMatch, response) {
        return tagged(response, await this.org.archiveCostCentre(id, ifMatch, true));
    }
    async restore(id, ifMatch, response) {
        return tagged(response, await this.org.archiveCostCentre(id, ifMatch, false));
    }
};
exports.CostCentresController = CostCentresController;
__decorate([
    (0, common_1.Get)(),
    (0, access_decorators_1.RequirePermission)('core.cost_centres.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CostCentresSchema, 'Cost centres, by code'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.MasterListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CostCentresController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, access_decorators_1.RequirePermission)('core.cost_centres.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.CostCentreSchema, 'Created; the ETag header carries its version'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.CostCentreInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CostCentresController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, access_decorators_1.RequirePermission)('core.cost_centres.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CostCentreSchema, 'Saved (If-Match the version you read)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.CostCentreInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], CostCentresController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('core.cost_centres.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CostCentreSchema, 'Archived (If-Match the version you read)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], CostCentresController.prototype, "archive", null);
__decorate([
    (0, common_1.Post)(':id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('core.cost_centres.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CostCentreSchema, 'Restored (If-Match the version you read)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], CostCentresController.prototype, "restore", null);
exports.CostCentresController = CostCentresController = __decorate([
    (0, swagger_1.ApiTags)('organization'),
    (0, common_1.Controller)('admin/cost-centres'),
    __metadata("design:paramtypes", [org_service_1.OrgService])
], CostCentresController);
//# sourceMappingURL=org.controller.js.map