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
  PartyActivitySchema,
  PartyArchiveRequestSchema,
  PartyDetailSchema,
  PartyDuplicateQuerySchema,
  PartyDuplicatesSchema,
  PartyInputSchema,
  PartyListQuerySchema,
  PartyMembersSchema,
  PartyPageSchema,
  type PartyActivity,
  type PartyDetail,
  type PartyDuplicates,
  type PartyMembers,
  type PartyPage,
} from '@erp/contracts';
import type { Response } from 'express';
import type { z } from 'zod';
import { etagFor } from '../../common/etag';
import { ApiZodResponse } from '../../common/openapi';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { RequirePermission } from '../access/access.decorators';
import { PartiesService } from './parties.service';

// Parties API (Part 06 §6.2.1, Part 11 §11.9): /api/v1/parties. Reads send an ETag; PUT,
// archive and restore need it back in If-Match. Contact persons, addresses, roles and the
// customer and supplier terms are saved with the party, in one request.

const pipe = <T extends z.ZodType>(schema: T) => new ZodValidationPipe(schema);

function withEtag(response: Response, party: PartyDetail): PartyDetail {
  response.setHeader('ETag', etagFor(party.version));
  return party;
}

@ApiTags('parties')
@Controller('parties')
export class PartiesController {
  constructor(private readonly parties: PartiesService) {}

  @Get()
  @RequirePermission('core.parties.view')
  @ApiZodResponse(200, PartyPageSchema, 'Parties in the caller’s scope, by name')
  list(
    @Query(pipe(PartyListQuerySchema)) query: z.output<typeof PartyListQuerySchema>,
  ): Promise<PartyPage> {
    return this.parties.list(query);
  }

  /** The filtered list as CSV (text/csv), sensitive values masked as on screen. */
  @Get('export')
  @RequirePermission('core.parties.export')
  async exportCsv(
    @Query(pipe(PartyListQuerySchema)) query: z.output<typeof PartyListQuerySchema>,
    @Res({ passthrough: true }) response: Response,
  ): Promise<string> {
    const csv = await this.parties.exportCsv(query);
    response.setHeader('Content-Type', 'text/csv; charset=utf-8');
    response.setHeader('Content-Disposition', 'attachment; filename="parties.csv"');
    return csv;
  }

  @Get('account-managers')
  @RequirePermission('core.parties.view')
  @ApiZodResponse(200, PartyMembersSchema, 'Active members who can manage a party')
  members(): Promise<PartyMembers> {
    return this.parties.members();
  }

  @Post('duplicates')
  @HttpCode(200)
  @RequirePermission('core.parties.view')
  @ApiZodResponse(200, PartyDuplicatesSchema, 'Parties with the same name, e-mail, phone or ID')
  duplicates(
    @Body(pipe(PartyDuplicateQuerySchema)) query: z.output<typeof PartyDuplicateQuerySchema>,
  ): Promise<PartyDuplicates> {
    return this.parties.duplicates(query);
  }

  @Post()
  @RequirePermission('core.parties.create')
  @ApiZodResponse(201, PartyDetailSchema, 'Created; the ETag header carries its version')
  async create(
    @Body(pipe(PartyInputSchema)) body: z.output<typeof PartyInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PartyDetail> {
    const party = await this.parties.create(body);
    response.setHeader('Location', `/api/v1/parties/${party.id}`);
    return withEtag(response, party);
  }

  @Get(':id')
  @RequirePermission('core.parties.view')
  @ApiZodResponse(200, PartyDetailSchema, 'The whole record; the ETag header carries its version')
  async get(
    @Param('id') id: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PartyDetail> {
    return withEtag(response, await this.parties.get(id));
  }

  @Put(':id')
  @RequirePermission('core.parties.update')
  @ApiZodResponse(200, PartyDetailSchema, 'Saved (If-Match the version you read)')
  async update(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(PartyInputSchema)) body: z.output<typeof PartyInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PartyDetail> {
    return withEtag(response, await this.parties.update(id, ifMatch, body));
  }

  @Post(':id/archive')
  @HttpCode(200)
  @RequirePermission('core.parties.update')
  @ApiZodResponse(200, PartyDetailSchema, 'Archived (If-Match the version you read)')
  async archive(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(PartyArchiveRequestSchema)) body: z.output<typeof PartyArchiveRequestSchema>,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PartyDetail> {
    return withEtag(response, await this.parties.archive(id, ifMatch, true, body.reason));
  }

  @Post(':id/restore')
  @HttpCode(200)
  @RequirePermission('core.parties.update')
  @ApiZodResponse(200, PartyDetailSchema, 'Restored (If-Match the version you read)')
  async restore(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(PartyArchiveRequestSchema)) body: z.output<typeof PartyArchiveRequestSchema>,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PartyDetail> {
    return withEtag(response, await this.parties.archive(id, ifMatch, false, body.reason));
  }

  @Get(':id/activity')
  @RequirePermission('core.parties.view')
  @ApiZodResponse(200, PartyActivitySchema, 'Created, changed, archived and restored, newest first')
  activity(@Param('id') id: string): Promise<PartyActivity> {
    return this.parties.activity(id);
  }
}
