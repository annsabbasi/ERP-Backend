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
  AdjustmentInputSchema,
  CountEntriesSchema,
  CountInputSchema,
  StockDecisionSchema,
  StockDocumentQuerySchema,
  StockDocumentSchema,
  StockDocumentsSchema,
  TransferInputSchema,
  TransferReceiptSchema,
  type StockDocumentKind,
} from '@erp/contracts';
import type { Response } from 'express';
import type { z } from 'zod';
import { etagFor } from '../../common/etag';
import { ApiZodResponse } from '../../common/openapi';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { RequirePermission } from '../access/access.decorators';
import { TransactionsService } from './transactions.service';

// Inventory transactions API (Part 06 §6.6.1): /inventory/documents (every stock document, GR to
// CNT), /inventory/transfers, /inventory/adjustments and /inventory/counts. Reads send an ETag;
// every step needs it back in If-Match.

const pipe = <T extends z.ZodType>(schema: T) => new ZodValidationPipe(schema);
type Query = z.output<typeof StockDocumentQuerySchema>;
type Decision = z.output<typeof StockDecisionSchema>;

function tagged<T extends { version: number }>(response: Response, record: T): T {
  response.setHeader('ETag', etagFor(record.version));
  return record;
}

@ApiTags('inventory')
@Controller('inventory')
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}

  private list(kind: StockDocumentKind, query: Query) {
    return this.transactions.documents({ ...query, kind });
  }

  // documents
  @Get('documents')
  @RequirePermission('inventory.stock.view')
  @ApiZodResponse(200, StockDocumentsSchema, 'Stock documents of every kind, newest first')
  documents(@Query(pipe(StockDocumentQuerySchema)) query: Query) {
    return this.transactions.documents(query);
  }

  @Get('documents/:id')
  @RequirePermission('inventory.stock.view')
  @ApiZodResponse(200, StockDocumentSchema, 'A stock document with its lines')
  async document(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    return tagged(response, await this.transactions.document(id));
  }

  // transfers
  @Get('transfers')
  @RequirePermission('inventory.transfers.view')
  @ApiZodResponse(
    200,
    StockDocumentsSchema,
    'Transfers; status=dispatched lists what is in transit',
  )
  transfers(@Query(pipe(StockDocumentQuerySchema)) query: Query) {
    return this.list('transfer', query);
  }

  @Post('transfers')
  @RequirePermission('inventory.transfers.create')
  @ApiZodResponse(201, StockDocumentSchema, 'Created as a draft (TR-…)')
  async createTransfer(
    @Body(pipe(TransferInputSchema)) body: z.output<typeof TransferInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.createTransfer(body));
  }

  @Get('transfers/:id')
  @RequirePermission('inventory.transfers.view')
  @ApiZodResponse(200, StockDocumentSchema, 'The transfer with its lines')
  async transfer(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    return tagged(response, await this.transactions.document(id, 'transfer'));
  }

  @Put('transfers/:id')
  @RequirePermission('inventory.transfers.update')
  @ApiZodResponse(200, StockDocumentSchema, 'Saved while draft (If-Match)')
  async updateTransfer(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(TransferInputSchema)) body: z.output<typeof TransferInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.updateTransfer(id, ifMatch, body));
  }

  @Post('transfers/:id/dispatch')
  @HttpCode(200)
  @RequirePermission('inventory.transfers.dispatch')
  @ApiZodResponse(200, StockDocumentSchema, 'Out of the source warehouse; in transit')
  async dispatch(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.dispatch(id, ifMatch));
  }

  @Post('transfers/:id/receive')
  @HttpCode(200)
  @RequirePermission('inventory.transfers.receive')
  @ApiZodResponse(200, StockDocumentSchema, 'Into the destination; shortfalls recorded')
  async receive(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(TransferReceiptSchema)) body: z.output<typeof TransferReceiptSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.receive(id, ifMatch, body));
  }

  @Post('transfers/:id/cancel')
  @HttpCode(200)
  @RequirePermission('inventory.transfers.delete')
  @ApiZodResponse(200, StockDocumentSchema, 'Cancelled while draft')
  async cancelTransfer(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.cancel(id, 'transfer', ifMatch));
  }

  // adjustments
  @Get('adjustments')
  @RequirePermission('inventory.adjustments.view')
  @ApiZodResponse(200, StockDocumentsSchema, 'Stock adjustments, newest first')
  adjustments(@Query(pipe(StockDocumentQuerySchema)) query: Query) {
    return this.list('adjustment', query);
  }

  @Post('adjustments')
  @RequirePermission('inventory.adjustments.create')
  @ApiZodResponse(201, StockDocumentSchema, 'Created as a draft (ADJ-…)')
  async createAdjustment(
    @Body(pipe(AdjustmentInputSchema)) body: z.output<typeof AdjustmentInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.createAdjustment(body));
  }

  @Get('adjustments/:id')
  @RequirePermission('inventory.adjustments.view')
  @ApiZodResponse(200, StockDocumentSchema, 'The adjustment with its lines')
  async adjustment(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    return tagged(response, await this.transactions.document(id, 'adjustment'));
  }

  @Put('adjustments/:id')
  @RequirePermission('inventory.adjustments.update')
  @ApiZodResponse(200, StockDocumentSchema, 'Saved while draft (If-Match)')
  async updateAdjustment(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(AdjustmentInputSchema)) body: z.output<typeof AdjustmentInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.updateAdjustment(id, ifMatch, body));
  }

  @Post('adjustments/:id/submit')
  @HttpCode(200)
  @RequirePermission('inventory.adjustments.update')
  @ApiZodResponse(
    200,
    StockDocumentSchema,
    'Sent for approval, or approved at once at or below the approval value',
  )
  async submitAdjustment(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.submitAdjustment(id, ifMatch));
  }

  @Post('adjustments/:id/approve')
  @HttpCode(200)
  @RequirePermission('inventory.adjustments.approve')
  @ApiZodResponse(200, StockDocumentSchema, 'Approved by someone other than who sent it')
  async approveAdjustment(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(StockDecisionSchema)) body: Decision,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(
      response,
      await this.transactions.decideAdjustment(id, ifMatch, 'approve', body.remark),
    );
  }

  @Post('adjustments/:id/return')
  @HttpCode(200)
  @RequirePermission('inventory.adjustments.approve')
  @ApiZodResponse(200, StockDocumentSchema, 'Back to draft with the reason')
  async returnAdjustment(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(StockDecisionSchema)) body: Decision,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(
      response,
      await this.transactions.decideAdjustment(id, ifMatch, 'return', body.remark),
    );
  }

  @Post('adjustments/:id/post')
  @HttpCode(200)
  @RequirePermission('inventory.adjustments.post')
  @ApiZodResponse(200, StockDocumentSchema, 'Stock added or taken away')
  async postAdjustment(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.postAdjustment(id, ifMatch));
  }

  @Post('adjustments/:id/cancel')
  @HttpCode(200)
  @RequirePermission('inventory.adjustments.delete')
  @ApiZodResponse(200, StockDocumentSchema, 'Cancelled before posting')
  async cancelAdjustment(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.cancel(id, 'adjustment', ifMatch));
  }

  // counts
  @Get('counts')
  @RequirePermission('inventory.counts.view')
  @ApiZodResponse(200, StockDocumentsSchema, 'Stock counts, newest first')
  counts(@Query(pipe(StockDocumentQuerySchema)) query: Query) {
    return this.list('count', query);
  }

  @Post('counts')
  @RequirePermission('inventory.counts.create')
  @ApiZodResponse(201, StockDocumentSchema, 'Started (CNT-…), with what the system expects frozen')
  async createCount(
    @Body(pipe(CountInputSchema)) body: z.output<typeof CountInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.createCount(body));
  }

  @Get('counts/:id')
  @RequirePermission('inventory.counts.view')
  @ApiZodResponse(
    200,
    StockDocumentSchema,
    'The count; blind counts hide what is expected from counters',
  )
  async count(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    return tagged(response, await this.transactions.document(id, 'count'));
  }

  @Put('counts/:id/entries')
  @RequirePermission('inventory.counts.update')
  @ApiZodResponse(200, StockDocumentSchema, 'Counted quantities saved (If-Match)')
  async enterCounts(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(CountEntriesSchema)) body: z.output<typeof CountEntriesSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.enterCounts(id, ifMatch, body));
  }

  @Post('counts/:id/finish')
  @HttpCode(200)
  @RequirePermission('inventory.counts.update')
  @ApiZodResponse(200, StockDocumentSchema, 'Counting finished; ready for review')
  async finishCount(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.finishCount(id, ifMatch));
  }

  @Post('counts/:id/post')
  @HttpCode(200)
  @RequirePermission('inventory.counts.post')
  @ApiZodResponse(200, StockDocumentSchema, 'Differences posted against today’s stock')
  async postCount(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.postCount(id, ifMatch));
  }

  @Post('counts/:id/cancel')
  @HttpCode(200)
  @RequirePermission('inventory.counts.delete')
  @ApiZodResponse(200, StockDocumentSchema, 'Cancelled before posting')
  async cancelCount(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.transactions.cancel(id, 'count', ifMatch));
  }
}
