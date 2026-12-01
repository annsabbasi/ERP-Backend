import {
  Body,
  Controller,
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
  BudgetScenarioCopySchema,
  BudgetScenarioInputSchema,
  BudgetScenarioLinesInputSchema,
  BudgetScenarioListQuerySchema,
  BudgetScenarioSchema,
  BudgetScenariosSchema,
  DistributionMethodInputSchema,
  DistributionMethodSchema,
  DistributionMethodsSchema,
  LoadAnnualBudgetSchema,
  MasterListQuerySchema,
} from '@erp/contracts';
import type { Response } from 'express';
import type { z } from 'zod';
import { etagFor } from '../../common/etag';
import { ApiZodResponse } from '../../common/openapi';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { RequirePermission } from '../access/access.decorators';
import { ScenariosService } from './scenarios.service';

// Budget scenarios and distribution methods (finance.budgets): /finance/budget-scenarios and
// /finance/budget-distribution-methods. Reads send an ETag; every change needs it in If-Match.

const pipe = <T extends z.ZodType>(schema: T) => new ZodValidationPipe(schema);

function tagged<T extends { version: number }>(response: Response, record: T): T {
  response.setHeader('ETag', etagFor(record.version));
  return record;
}

@ApiTags('budgets')
@Controller('finance/budget-distribution-methods')
export class DistributionMethodsController {
  constructor(private readonly scenarios: ScenariosService) {}

  @Get()
  @RequirePermission('finance.distribution_methods.view')
  @ApiZodResponse(200, DistributionMethodsSchema, 'Distribution methods, by code')
  list(@Query(pipe(MasterListQuerySchema)) query: z.output<typeof MasterListQuerySchema>) {
    return this.scenarios.methods(query);
  }

  @Post()
  @RequirePermission('finance.distribution_methods.create')
  @ApiZodResponse(201, DistributionMethodSchema, 'Created')
  async create(
    @Body(pipe(DistributionMethodInputSchema))
    body: z.output<typeof DistributionMethodInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.createMethod(body));
  }

  @Put(':id')
  @RequirePermission('finance.distribution_methods.update')
  @ApiZodResponse(200, DistributionMethodSchema, 'Saved; lines using it are spread again')
  async update(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(DistributionMethodInputSchema))
    body: z.output<typeof DistributionMethodInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.updateMethod(id, ifMatch, body));
  }

  @Post(':id/archive')
  @HttpCode(200)
  @RequirePermission('finance.distribution_methods.delete')
  @ApiZodResponse(200, DistributionMethodSchema, 'Archived (If-Match)')
  async archive(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.archiveMethod(id, ifMatch, true));
  }

  @Post(':id/restore')
  @HttpCode(200)
  @RequirePermission('finance.distribution_methods.delete')
  @ApiZodResponse(200, DistributionMethodSchema, 'Restored (If-Match)')
  async restore(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.archiveMethod(id, ifMatch, false));
  }
}

@ApiTags('budgets')
@Controller('finance/budget-scenarios')
export class BudgetScenariosController {
  constructor(private readonly scenarios: ScenariosService) {}

  @Get()
  @RequirePermission('finance.budget_scenarios.view')
  @ApiZodResponse(200, BudgetScenariosSchema, 'Scenarios, newest year first, the main one first')
  list(
    @Query(pipe(BudgetScenarioListQuerySchema))
    query: z.output<typeof BudgetScenarioListQuerySchema>,
  ) {
    return this.scenarios.scenarios(query);
  }

  @Post()
  @RequirePermission('finance.budget_scenarios.create')
  @ApiZodResponse(201, BudgetScenarioSchema, 'Created; the first of its year becomes the main one')
  async create(
    @Body(pipe(BudgetScenarioInputSchema)) body: z.output<typeof BudgetScenarioInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.createScenario(body));
  }

  @Get(':id')
  @RequirePermission('finance.budget_scenarios.view')
  @ApiZodResponse(200, BudgetScenarioSchema, 'The scenario with its budget lines and months')
  async get(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    return tagged(response, await this.scenarios.scenario(id));
  }

  @Put(':id')
  @RequirePermission('finance.budget_scenarios.update')
  @ApiZodResponse(200, BudgetScenarioSchema, 'Saved (If-Match)')
  async update(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(BudgetScenarioInputSchema)) body: z.output<typeof BudgetScenarioInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.updateScenario(id, ifMatch, body));
  }

  @Put(':id/lines')
  @RequirePermission('finance.budget_scenarios.update')
  @ApiZodResponse(200, BudgetScenarioSchema, 'The budget saved and spread over the months')
  async lines(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(BudgetScenarioLinesInputSchema))
    body: z.output<typeof BudgetScenarioLinesInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.saveLines(id, ifMatch, body));
  }

  @Post(':id/load-annual-budget')
  @HttpCode(200)
  @RequirePermission('finance.budget_scenarios.update')
  @ApiZodResponse(200, BudgetScenarioSchema, 'Filled from the year’s approved annual budget')
  async load(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(LoadAnnualBudgetSchema)) body: z.output<typeof LoadAnnualBudgetSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.loadAnnualBudget(id, ifMatch, body));
  }

  @Post(':id/copy')
  @RequirePermission('finance.budget_scenarios.create')
  @ApiZodResponse(201, BudgetScenarioSchema, 'A new scenario with every amount scaled')
  async copy(
    @Param('id') id: string,
    @Body(pipe(BudgetScenarioCopySchema)) body: z.output<typeof BudgetScenarioCopySchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.copyScenario(id, body));
  }

  @Post(':id/main')
  @HttpCode(200)
  @RequirePermission('finance.budget_scenarios.update')
  @ApiZodResponse(200, BudgetScenarioSchema, 'Now the main scenario of its year')
  async main(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.makeMain(id, ifMatch));
  }

  @Post(':id/archive')
  @HttpCode(200)
  @RequirePermission('finance.budget_scenarios.delete')
  @ApiZodResponse(200, BudgetScenarioSchema, 'Archived (If-Match); not the main one')
  async archive(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.archiveScenario(id, ifMatch, true));
  }

  @Post(':id/restore')
  @HttpCode(200)
  @RequirePermission('finance.budget_scenarios.delete')
  @ApiZodResponse(200, BudgetScenarioSchema, 'Restored (If-Match)')
  async restore(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.scenarios.archiveScenario(id, ifMatch, false));
  }
}
