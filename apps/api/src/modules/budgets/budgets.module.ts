import { Module } from '@nestjs/common';
import { Records } from '../../common/records';
import {
  AnnualBudgetsController,
  BudgetHeadsController,
  BudgetProposalsController,
} from './budgets.controller';
import { BudgetsService } from './budgets.service';
import { BudgetScenariosController, DistributionMethodsController } from './scenarios.controller';
import { ScenariosService } from './scenarios.service';

/**
 * Budget setup (finance.budgets, Part 06 §6.3): heads, department proposals, the annual budget,
 * distribution methods and scenarios with their budget lines.
 */
@Module({
  controllers: [
    BudgetHeadsController,
    BudgetProposalsController,
    AnnualBudgetsController,
    DistributionMethodsController,
    BudgetScenariosController,
  ],
  providers: [BudgetsService, ScenariosService, Records],
})
export class BudgetsModule {}
