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
exports.BudgetScenariosController = exports.DistributionMethodsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const etag_1 = require("../../common/etag");
const openapi_1 = require("../../common/openapi");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const access_decorators_1 = require("../access/access.decorators");
const scenarios_service_1 = require("./scenarios.service");
// Budget scenarios and distribution methods (finance.budgets): /finance/budget-scenarios and
// /finance/budget-distribution-methods. Reads send an ETag; every change needs it in If-Match.
const pipe = (schema) => new zod_validation_pipe_1.ZodValidationPipe(schema);
function tagged(response, record) {
    response.setHeader('ETag', (0, etag_1.etagFor)(record.version));
    return record;
}
let DistributionMethodsController = class DistributionMethodsController {
    scenarios;
    constructor(scenarios) {
        this.scenarios = scenarios;
    }
    list(query) {
        return this.scenarios.methods(query);
    }
    async create(body, response) {
        return tagged(response, await this.scenarios.createMethod(body));
    }
    async update(id, ifMatch, body, response) {
        return tagged(response, await this.scenarios.updateMethod(id, ifMatch, body));
    }
    async archive(id, ifMatch, response) {
        return tagged(response, await this.scenarios.archiveMethod(id, ifMatch, true));
    }
    async restore(id, ifMatch, response) {
        return tagged(response, await this.scenarios.archiveMethod(id, ifMatch, false));
    }
};
exports.DistributionMethodsController = DistributionMethodsController;
__decorate([
    (0, common_1.Get)(),
    (0, access_decorators_1.RequirePermission)('finance.distribution_methods.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DistributionMethodsSchema, 'Distribution methods, by code'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.MasterListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DistributionMethodsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, access_decorators_1.RequirePermission)('finance.distribution_methods.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.DistributionMethodSchema, 'Created'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.DistributionMethodInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], DistributionMethodsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, access_decorators_1.RequirePermission)('finance.distribution_methods.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DistributionMethodSchema, 'Saved; lines using it are spread again'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.DistributionMethodInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], DistributionMethodsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.distribution_methods.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DistributionMethodSchema, 'Archived (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], DistributionMethodsController.prototype, "archive", null);
__decorate([
    (0, common_1.Post)(':id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.distribution_methods.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DistributionMethodSchema, 'Restored (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], DistributionMethodsController.prototype, "restore", null);
exports.DistributionMethodsController = DistributionMethodsController = __decorate([
    (0, swagger_1.ApiTags)('budgets'),
    (0, common_1.Controller)('finance/budget-distribution-methods'),
    __metadata("design:paramtypes", [scenarios_service_1.ScenariosService])
], DistributionMethodsController);
let BudgetScenariosController = class BudgetScenariosController {
    scenarios;
    constructor(scenarios) {
        this.scenarios = scenarios;
    }
    list(query) {
        return this.scenarios.scenarios(query);
    }
    async create(body, response) {
        return tagged(response, await this.scenarios.createScenario(body));
    }
    async get(id, response) {
        return tagged(response, await this.scenarios.scenario(id));
    }
    async update(id, ifMatch, body, response) {
        return tagged(response, await this.scenarios.updateScenario(id, ifMatch, body));
    }
    async lines(id, ifMatch, body, response) {
        return tagged(response, await this.scenarios.saveLines(id, ifMatch, body));
    }
    async load(id, ifMatch, body, response) {
        return tagged(response, await this.scenarios.loadAnnualBudget(id, ifMatch, body));
    }
    async copy(id, body, response) {
        return tagged(response, await this.scenarios.copyScenario(id, body));
    }
    async main(id, ifMatch, response) {
        return tagged(response, await this.scenarios.makeMain(id, ifMatch));
    }
    async archive(id, ifMatch, response) {
        return tagged(response, await this.scenarios.archiveScenario(id, ifMatch, true));
    }
    async restore(id, ifMatch, response) {
        return tagged(response, await this.scenarios.archiveScenario(id, ifMatch, false));
    }
};
exports.BudgetScenariosController = BudgetScenariosController;
__decorate([
    (0, common_1.Get)(),
    (0, access_decorators_1.RequirePermission)('finance.budget_scenarios.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetScenariosSchema, 'Scenarios, newest year first, the main one first'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.BudgetScenarioListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BudgetScenariosController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, access_decorators_1.RequirePermission)('finance.budget_scenarios.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.BudgetScenarioSchema, 'Created; the first of its year becomes the main one'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.BudgetScenarioInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetScenariosController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, access_decorators_1.RequirePermission)('finance.budget_scenarios.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetScenarioSchema, 'The scenario with its budget lines and months'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BudgetScenariosController.prototype, "get", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, access_decorators_1.RequirePermission)('finance.budget_scenarios.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetScenarioSchema, 'Saved (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.BudgetScenarioInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetScenariosController.prototype, "update", null);
__decorate([
    (0, common_1.Put)(':id/lines'),
    (0, access_decorators_1.RequirePermission)('finance.budget_scenarios.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetScenarioSchema, 'The budget saved and spread over the months'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.BudgetScenarioLinesInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetScenariosController.prototype, "lines", null);
__decorate([
    (0, common_1.Post)(':id/load-annual-budget'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.budget_scenarios.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetScenarioSchema, 'Filled from the year’s approved annual budget'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.LoadAnnualBudgetSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetScenariosController.prototype, "load", null);
__decorate([
    (0, common_1.Post)(':id/copy'),
    (0, access_decorators_1.RequirePermission)('finance.budget_scenarios.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.BudgetScenarioSchema, 'A new scenario with every amount scaled'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)(pipe(contracts_1.BudgetScenarioCopySchema))),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetScenariosController.prototype, "copy", null);
__decorate([
    (0, common_1.Post)(':id/main'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.budget_scenarios.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetScenarioSchema, 'Now the main scenario of its year'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetScenariosController.prototype, "main", null);
__decorate([
    (0, common_1.Post)(':id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.budget_scenarios.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetScenarioSchema, 'Archived (If-Match); not the main one'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetScenariosController.prototype, "archive", null);
__decorate([
    (0, common_1.Post)(':id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('finance.budget_scenarios.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BudgetScenarioSchema, 'Restored (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], BudgetScenariosController.prototype, "restore", null);
exports.BudgetScenariosController = BudgetScenariosController = __decorate([
    (0, swagger_1.ApiTags)('budgets'),
    (0, common_1.Controller)('finance/budget-scenarios'),
    __metadata("design:paramtypes", [scenarios_service_1.ScenariosService])
], BudgetScenariosController);
//# sourceMappingURL=scenarios.controller.js.map