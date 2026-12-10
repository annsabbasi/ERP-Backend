"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BudgetsModule = void 0;
const common_1 = require("@nestjs/common");
const records_1 = require("../../common/records");
const budgets_controller_1 = require("./budgets.controller");
const budgets_service_1 = require("./budgets.service");
const scenarios_controller_1 = require("./scenarios.controller");
const scenarios_service_1 = require("./scenarios.service");
/**
 * Budget setup (finance.budgets, Part 06 §6.3): heads, department proposals, the annual budget,
 * distribution methods and scenarios with their budget lines.
 */
let BudgetsModule = class BudgetsModule {
};
exports.BudgetsModule = BudgetsModule;
exports.BudgetsModule = BudgetsModule = __decorate([
    (0, common_1.Module)({
        controllers: [
            budgets_controller_1.BudgetHeadsController,
            budgets_controller_1.BudgetProposalsController,
            budgets_controller_1.AnnualBudgetsController,
            scenarios_controller_1.DistributionMethodsController,
            scenarios_controller_1.BudgetScenariosController,
        ],
        providers: [budgets_service_1.BudgetsService, scenarios_service_1.ScenariosService, records_1.Records],
    })
], BudgetsModule);
//# sourceMappingURL=budgets.module.js.map