import { Controller, Get, Headers, Query, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  AdjustmentReportQuerySchema,
  AdjustmentReportSchema,
  CountVarianceReportQuerySchema,
  CountVarianceReportSchema,
  InTransitReportSchema,
  LedgerReportQuerySchema,
  LedgerReportSchema,
  MovementReportQuerySchema,
  MovementReportSchema,
  ValuationReportQuerySchema,
  ValuationReportSchema,
} from '@erp/contracts';
import type { Response } from 'express';
import type { z } from 'zod';
import { ApiZodResponse } from '../../common/openapi';
import { ProblemException } from '../../common/problem';
import { Records } from '../../common/records';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { RequirePermission } from '../access/access.decorators';
import { ReportsService, toCsv } from './reports.service';

// Inventory reports API (Part 06 §6.6.3): /inventory/reports/{ledger, valuation, movement,
// adjustments, in-transit, count-variances}. JSON by default; with Accept: text/csv the same
// rows come as a CSV file, which needs inventory.reports.export.

const pipe = <T extends z.ZodType>(schema: T) => new ZodValidationPipe(schema);
const wantsCsv = (accept: string | undefined) => (accept ?? '').includes('text/csv');

@ApiTags('inventory')
@Controller('inventory/reports')
export class ReportsController {
  constructor(
    private readonly reports: ReportsService,
    private readonly records: Records,
  ) {}

  /** The report, or its CSV when asked for (and allowed). */
  private answer<T>(
    accept: string | undefined,
    response: Response,
    name: string,
    report: T,
    csv: (report: T) => string,
  ): T | string {
    if (!wantsCsv(accept)) return report;
    if (!this.records.can('inventory.reports.export')) {
      throw new ProblemException(
        'permission_denied',
        'Exporting reports needs inventory.reports.export',
      );
    }
    response.setHeader('Content-Type', 'text/csv; charset=utf-8');
    response.setHeader('Content-Disposition', `attachment; filename="${name}.csv"`);
    return csv(report);
  }

  @Get('ledger')
  @RequirePermission('inventory.reports.view')
  @ApiZodResponse(200, LedgerReportSchema, 'An item’s movements with the running balance')
  async ledger(
    @Query(pipe(LedgerReportQuerySchema)) query: z.output<typeof LedgerReportQuerySchema>,
    @Headers('accept') accept: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.answer(accept, response, 'stock-ledger', await this.reports.ledger(query), (r) =>
      toCsv(
        ['Date', 'Document', 'Kind', 'Warehouse', 'Quantity', 'Balance', 'Unit cost', 'Reference'],
        [
          ['', 'Opening', '', '', '', r.opening, '', ''],
          ...r.rows.map((x) => [
            x.moved_at,
            x.document_number,
            x.kind,
            x.warehouse.code,
            x.quantity,
            x.balance,
            x.unit_cost,
            x.reference,
          ]),
        ],
      ),
    );
  }

  @Get('valuation')
  @RequirePermission('inventory.reports.view')
  @ApiZodResponse(200, ValuationReportSchema, 'Stock value by item, warehouse or category')
  async valuation(
    @Query(pipe(ValuationReportQuerySchema)) query: z.output<typeof ValuationReportQuerySchema>,
    @Headers('accept') accept: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.answer(
      accept,
      response,
      'stock-valuation',
      await this.reports.valuation(query),
      (r) =>
        toCsv(
          ['Code', 'Name', 'Quantity', 'Average cost', 'Value', 'Share %'],
          [
            ...r.rows.map((x) => [
              x.key?.code ?? '',
              x.key?.name ?? 'None',
              x.quantity,
              x.average_cost,
              x.value,
              x.share_pct,
            ]),
            ['', 'Total', '', '', r.total_value, '100.00'],
          ],
        ),
    );
  }

  @Get('movement')
  @RequirePermission('inventory.reports.view')
  @ApiZodResponse(200, MovementReportSchema, 'Fast, slow and non-moving items')
  async movement(
    @Query(pipe(MovementReportQuerySchema)) query: z.output<typeof MovementReportQuerySchema>,
    @Headers('accept') accept: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.answer(
      accept,
      response,
      'stock-movement',
      await this.reports.movement(query),
      (r) =>
        toCsv(
          ['Code', 'Name', 'In', 'Out', 'On hand', 'Last issue', 'Days since issue', 'Class'],
          r.rows.map((x) => [
            x.item.code,
            x.item.name,
            x.quantity_in,
            x.quantity_out,
            x.on_hand,
            x.last_issue,
            x.days_since_issue,
            x.class,
          ]),
        ),
    );
  }

  @Get('adjustments')
  @RequirePermission('inventory.reports.view')
  @ApiZodResponse(200, AdjustmentReportSchema, 'Posted adjustments by reason')
  async adjustments(
    @Query(pipe(AdjustmentReportQuerySchema)) query: z.output<typeof AdjustmentReportQuerySchema>,
    @Headers('accept') accept: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.answer(
      accept,
      response,
      'stock-adjustments',
      await this.reports.adjustments(query),
      (r) =>
        toCsv(
          ['Document', 'Posted', 'Reason', 'Warehouse', 'Item', 'Quantity', 'Value'],
          r.rows.map((x) => [
            x.document_number,
            x.posted_at,
            x.reason,
            x.warehouse.code,
            x.item.code,
            x.quantity,
            x.value,
          ]),
        ),
    );
  }

  @Get('in-transit')
  @RequirePermission('inventory.reports.view')
  @ApiZodResponse(200, InTransitReportSchema, 'Stock dispatched and not yet received')
  async inTransit(
    @Headers('accept') accept: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.answer(accept, response, 'stock-in-transit', await this.reports.inTransit(), (r) =>
      toCsv(
        ['Transfer', 'Dispatched', 'Days', 'From', 'To', 'Item', 'Quantity', 'Unit', 'Value'],
        r.rows.map((x) => [
          x.document_number,
          x.dispatched_at,
          x.days_in_transit,
          x.from_warehouse.code,
          x.to_warehouse.code,
          x.item.code,
          x.quantity,
          x.unit.code,
          x.value,
        ]),
      ),
    );
  }

  @Get('count-variances')
  @RequirePermission('inventory.reports.view')
  @ApiZodResponse(200, CountVarianceReportSchema, 'Differences found by posted stock counts')
  async countVariances(
    @Query(pipe(CountVarianceReportQuerySchema))
    query: z.output<typeof CountVarianceReportQuerySchema>,
    @Headers('accept') accept: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.answer(
      accept,
      response,
      'count-variances',
      await this.reports.countVariances(query),
      (r) =>
        toCsv(
          ['Count', 'Posted', 'Warehouse', 'Item', 'Expected', 'Counted', 'Variance', 'Value'],
          r.rows.map((x) => [
            x.document_number,
            x.posted_at,
            x.warehouse.code,
            x.item.code,
            x.expected,
            x.counted,
            x.variance,
            x.value,
          ]),
        ),
    );
  }
}
