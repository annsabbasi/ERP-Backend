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
  CostCentreInputSchema,
  CostCentreSchema,
  CostCentresSchema,
  DepartmentInputSchema,
  DepartmentSchema,
  DepartmentsSchema,
  MasterListQuerySchema,
  MemberChoicesSchema,
} from '@erp/contracts';
import type { Response } from 'express';
import type { z } from 'zod';
import { etagFor } from '../../common/etag';
import { ApiZodResponse } from '../../common/openapi';
import { Records } from '../../common/records';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { RequirePermission } from '../access/access.decorators';
import { OrgService } from './org.service';

// Organization: departments and cost centres (Part 11 §11.10.4 "CRUD /admin/departments").
// Reads send an ETag; updates, archive and restore need it back in If-Match.

const pipe = <T extends z.ZodType>(schema: T) => new ZodValidationPipe(schema);
type ListQuery = z.output<typeof MasterListQuerySchema>;

function tagged<T extends { version: number }>(response: Response, record: T): T {
  response.setHeader('ETag', etagFor(record.version));
  return record;
}

@ApiTags('organization')
@Controller('admin/departments')
export class DepartmentsController {
  constructor(
    private readonly org: OrgService,
    private readonly records: Records,
  ) {}

  @Get()
  @RequirePermission('core.departments.view')
  @ApiZodResponse(200, DepartmentsSchema, 'Departments with their head, by code')
  list(@Query(pipe(MasterListQuerySchema)) query: ListQuery) {
    return this.org.departments(query);
  }

  @Get('members')
  @RequirePermission('core.departments.view')
  @ApiZodResponse(200, MemberChoicesSchema, 'Active members who can head a department')
  members() {
    return this.records.activeMembers();
  }

  @Post()
  @RequirePermission('core.departments.create')
  @ApiZodResponse(201, DepartmentSchema, 'Created; the ETag header carries its version')
  async create(
    @Body(pipe(DepartmentInputSchema)) body: z.output<typeof DepartmentInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.org.createDepartment(body));
  }

  @Put(':id')
  @RequirePermission('core.departments.update')
  @ApiZodResponse(200, DepartmentSchema, 'Saved (If-Match the version you read)')
  async update(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(DepartmentInputSchema)) body: z.output<typeof DepartmentInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.org.updateDepartment(id, ifMatch, body));
  }

  @Post(':id/archive')
  @HttpCode(200)
  @RequirePermission('core.departments.delete')
  @ApiZodResponse(200, DepartmentSchema, 'Archived (If-Match the version you read)')
  async archive(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.org.archiveDepartment(id, ifMatch, true));
  }

  @Post(':id/restore')
  @HttpCode(200)
  @RequirePermission('core.departments.delete')
  @ApiZodResponse(200, DepartmentSchema, 'Restored (If-Match the version you read)')
  async restore(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.org.archiveDepartment(id, ifMatch, false));
  }
}

@ApiTags('organization')
@Controller('admin/cost-centres')
export class CostCentresController {
  constructor(private readonly org: OrgService) {}

  @Get()
  @RequirePermission('core.cost_centres.view')
  @ApiZodResponse(200, CostCentresSchema, 'Cost centres, by code')
  list(@Query(pipe(MasterListQuerySchema)) query: ListQuery) {
    return this.org.costCentres(query);
  }

  @Post()
  @RequirePermission('core.cost_centres.create')
  @ApiZodResponse(201, CostCentreSchema, 'Created; the ETag header carries its version')
  async create(
    @Body(pipe(CostCentreInputSchema)) body: z.output<typeof CostCentreInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.org.createCostCentre(body));
  }

  @Put(':id')
  @RequirePermission('core.cost_centres.update')
  @ApiZodResponse(200, CostCentreSchema, 'Saved (If-Match the version you read)')
  async update(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(CostCentreInputSchema)) body: z.output<typeof CostCentreInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.org.updateCostCentre(id, ifMatch, body));
  }

  @Post(':id/archive')
  @HttpCode(200)
  @RequirePermission('core.cost_centres.delete')
  @ApiZodResponse(200, CostCentreSchema, 'Archived (If-Match the version you read)')
  async archive(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.org.archiveCostCentre(id, ifMatch, true));
  }

  @Post(':id/restore')
  @HttpCode(200)
  @RequirePermission('core.cost_centres.delete')
  @ApiZodResponse(200, CostCentreSchema, 'Restored (If-Match the version you read)')
  async restore(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.org.archiveCostCentre(id, ifMatch, false));
  }
}
