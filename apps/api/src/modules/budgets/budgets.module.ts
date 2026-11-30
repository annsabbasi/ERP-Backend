import { Module } from '@nestjs/common';
import { Records } from '../../common/records';
import {
  AnnualBudgetsController,
  BudgetHeadsController,
  BudgetProposalsController,
} from './budgets.controller';
import { BudgetsService } from './budgets.service';

/** Budget setup (finance.budgets, Part 06 §6.3): heads, department proposals, annual budget. */
@Module({
  controllers: [BudgetHeadsController, BudgetProposalsController, AnnualBudgetsController],
  providers: [BudgetsService, Records],
})
export class BudgetsModule {}
