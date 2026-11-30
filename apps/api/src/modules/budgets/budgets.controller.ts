import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  AnnualBudgetCreateSchema,
  AnnualBudgetSchema,
  AnnualBudgetsSchema,
  BudgetHeadInputSchema,
  BudgetHeadSchema,
  BudgetHeadsSchema,
  BudgetProposalInputSchema,
  BudgetProposalListQuerySchema,
  BudgetProposalSchema,
  BudgetProposalsSchema,
  DecisionRequestSchema,
  MasterListQuerySchema,
} from '@erp/contracts';
import type { Response } from 'express';
import type { z } from 'zod';
import { etagFor } from '../../common/etag';
import { ApiZodResponse } from '../../common/openapi';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { RequirePermission } from '../access/access.decorators';
import { BudgetsService } from './budgets.service';

// Budget setup API (finance.budgets): /finance/budget-heads, /finance/budget-proposals and
// /finance/annual-budgets. Reads send an ETag; every change needs it back in If-Match.

const pipe = <T extends z.ZodType>(schema: T) => new ZodValidationPipe(schema);
type Decision = z.output<typeof DecisionRequestSchema>;

function tagged<T extends { version: number }>(response: Response, record: T): T {
  response.setHeader('ETag', etagFor(record.version));
  return record;
}

@ApiTags('budgets')
@Controller('finance/budget-heads')
export class BudgetHeadsController {
  constructor(private readonly budgets: BudgetsService) {}

  @Get()
  @RequirePermission('finance.budget_heads.view')
  @ApiZodResponse(200, BudgetHeadsSchema, 'Budget heads, by code')
  list(@Query(pipe(MasterListQuerySchema)) query: z.output<typeof MasterListQuerySchema>) {
    return this.budgets.heads(query);
  }

  @Post()
  @RequirePermission('finance.budget_heads.create')
  @ApiZodResponse(201, BudgetHeadSchema, 'Created')
  async create(
    @Body(pipe(BudgetHeadInputSchema)) body: z.output<typeof BudgetHeadInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.createHead(body));
  }

  @Put(':id')
  @RequirePermission('finance.budget_heads.update')
  @ApiZodResponse(200, BudgetHeadSchema, 'Saved (If-Match)')
  async update(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(BudgetHeadInputSchema)) body: z.output<typeof BudgetHeadInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.updateHead(id, ifMatch, body));
  }

  @Post(':id/archive')
  @HttpCode(200)
  @RequirePermission('finance.budget_heads.delete')
  @ApiZodResponse(200, BudgetHeadSchema, 'Archived (If-Match)')
  async archive(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.archiveHead(id, ifMatch, true));
  }

  @Post(':id/restore')
  @HttpCode(200)
  @RequirePermission('finance.budget_heads.delete')
  @ApiZodResponse(200, BudgetHeadSchema, 'Restored (If-Match)')
  async restore(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.archiveHead(id, ifMatch, false));
  }
}

@ApiTags('budgets')
@Controller('finance/budget-proposals')
export class BudgetProposalsController {
  constructor(private readonly budgets: BudgetsService) {}

  @Get()
  @RequirePermission('finance.budget_proposals.view')
  @ApiZodResponse(200, BudgetProposalsSchema, 'Department budget proposals in the caller’s scope')
  list(
    @Query(pipe(BudgetProposalListQuerySchema))
    query: z.output<typeof BudgetProposalListQuerySchema>,
  ) {
    return this.budgets.proposals(query);
  }

  @Post()
  @RequirePermission('finance.budget_proposals.create')
  @ApiZodResponse(201, BudgetProposalSchema, 'Created as a draft')
  async create(
    @Body(pipe(BudgetProposalInputSchema)) body: z.output<typeof BudgetProposalInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.createProposal(body));
  }

  @Get(':id')
  @RequirePermission('finance.budget_proposals.view')
  @ApiZodResponse(200, BudgetProposalSchema, 'The proposal with its lines')
  async get(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    return tagged(response, await this.budgets.proposal(id));
  }

  @Put(':id')
  @RequirePermission('finance.budget_proposals.update')
  @ApiZodResponse(200, BudgetProposalSchema, 'Saved while draft or returned (If-Match)')
  async update(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(BudgetProposalInputSchema)) body: z.output<typeof BudgetProposalInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.updateProposal(id, ifMatch, body));
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermission('finance.budget_proposals.delete')
  async remove(@Param('id') id: string, @Headers('if-match') ifMatch: string | undefined) {
    await this.budgets.deleteProposal(id, ifMatch);
  }

  @Post(':id/submit')
  @HttpCode(200)
  @RequirePermission('finance.budget_proposals.submit')
  @ApiZodResponse(200, BudgetProposalSchema, 'Submitted by the department’s head (If-Match)')
  async submit(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.submitProposal(id, ifMatch));
  }

  @Post(':id/approve')
  @HttpCode(200)
  @RequirePermission('finance.budget_proposals.approve')
  @ApiZodResponse(200, BudgetProposalSchema, 'Approved (If-Match)')
  async approve(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(DecisionRequestSchema)) body: Decision,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(
      response,
      await this.budgets.decideProposal(id, ifMatch, 'approved', body.remark),
    );
  }

  @Post(':id/return')
  @HttpCode(200)
  @RequirePermission('finance.budget_proposals.reject')
  @ApiZodResponse(
    200,
    BudgetProposalSchema,
    'Returned to the department with the reason (If-Match)',
  )
  async return(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(DecisionRequestSchema)) body: Decision,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(
      response,
      await this.budgets.decideProposal(id, ifMatch, 'returned', body.remark),
    );
  }
}

@ApiTags('budgets')
@Controller('finance/annual-budgets')
export class AnnualBudgetsController {
  constructor(private readonly budgets: BudgetsService) {}

  @Get()
  @RequirePermission('finance.annual_budgets.view')
  @ApiZodResponse(200, AnnualBudgetsSchema, 'Annual budgets, newest year first')
  list() {
    return this.budgets.annualBudgets();
  }

  @Post()
  @RequirePermission('finance.annual_budgets.create')
  @ApiZodResponse(201, AnnualBudgetSchema, 'Created as a draft for the fiscal year')
  async create(
    @Body(pipe(AnnualBudgetCreateSchema)) body: z.output<typeof AnnualBudgetCreateSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.createAnnual(body));
  }

  @Get(':id')
  @RequirePermission('finance.annual_budgets.view')
  @ApiZodResponse(200, AnnualBudgetSchema, 'Totals by department and budget head')
  async get(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    return tagged(response, await this.budgets.annualBudget(id));
  }

  @Post(':id/submit')
  @HttpCode(200)
  @RequirePermission('finance.annual_budgets.submit')
  @ApiZodResponse(200, AnnualBudgetSchema, 'Submitted for approval; the year’s proposals lock')
  async submit(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.submitAnnual(id, ifMatch));
  }

  @Post(':id/approve')
  @HttpCode(200)
  @RequirePermission('finance.annual_budgets.approve')
  @ApiZodResponse(200, AnnualBudgetSchema, 'Approved and frozen')
  async approve(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(DecisionRequestSchema)) body: Decision,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.approveAnnual(id, ifMatch, body.remark));
  }

  @Post(':id/return')
  @HttpCode(200)
  @RequirePermission('finance.annual_budgets.reject')
  @ApiZodResponse(200, AnnualBudgetSchema, 'Back to draft with the reason')
  async return(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(DecisionRequestSchema)) body: Decision,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.budgets.returnAnnual(id, ifMatch, body.remark));
  }
}
