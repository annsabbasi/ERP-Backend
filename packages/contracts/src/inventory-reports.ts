import { z } from 'zod';
import { ADJUSTMENT_REASONS } from './inventory-transactions';
import { STOCK_MOVE_KINDS } from './inventory';

// Inventory reports (Part 06 §6.6.3): the stock ledger with a running balance, valuation,
// movement analysis (fast, slow, non-moving), adjustments by reason, transfers in transit and
// count variances. Stock on hand and reorder suggestions have their own endpoints. Each report
// answers JSON, or CSV when asked with Accept: text/csv (inventory.reports.export). Values need
// inventory.costs.view: valuation refuses without it, the others leave values out.

const Uuid = z.uuid();
const RefSchema = z.object({ id: z.string(), code: z.string(), name: z.string() });

const DaySchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date such as 2026-12-31')
  .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), { message: 'Not a real date' });

/** A period, both days included; the last 30 days when left out. */
const PeriodSchema = {
  from: DaySchema.optional(),
  to: DaySchema.optional(),
};

export const LedgerReportQuerySchema = z.object({
  item_id: Uuid,
  warehouse_id: Uuid.optional(),
  ...PeriodSchema,
});
export type LedgerReportQuery = z.input<typeof LedgerReportQuerySchema>;

export const LedgerReportSchema = z.object({
  item: RefSchema,
  unit: RefSchema,
  warehouse: RefSchema.nullable(),
  from: z.string(),
  to: z.string(),
  opening: z.string(),
  closing: z.string(),
  rows: z.array(
    z.object({
      moved_at: z.string(),
      document_number: z.string(),
      kind: z.enum(STOCK_MOVE_KINDS),
      warehouse: RefSchema,
      quantity: z.string(),
      balance: z.string(),
      unit_cost: z.string().nullable(),
      reference: z.string().nullable(),
    }),
  ),
});
export type LedgerReport = z.infer<typeof LedgerReportSchema>;

export const VALUATION_GROUPS = ['item', 'warehouse', 'category'] as const;

export const ValuationReportQuerySchema = z.object({
  warehouse_id: Uuid.optional(),
  category_id: Uuid.optional(),
  group_by: z.enum(VALUATION_GROUPS).default('item'),
});
export type ValuationReportQuery = z.input<typeof ValuationReportQuerySchema>;

export const ValuationReportSchema = z.object({
  group_by: z.enum(VALUATION_GROUPS),
  rows: z.array(
    z.object({
      key: RefSchema.nullable(),
      /** Items only: quantity in base units and the average cost across the warehouses. */
      unit: RefSchema.nullable(),
      quantity: z.string().nullable(),
      average_cost: z.string().nullable(),
      value: z.string(),
      /** Share of the total value, in percent. */
      share_pct: z.string(),
    }),
  ),
  total_value: z.string(),
});
export type ValuationReport = z.infer<typeof ValuationReportSchema>;

export const MOVEMENT_CLASSES = ['fast', 'slow', 'non_moving'] as const;

export const MovementReportQuerySchema = z.object({
  warehouse_id: Uuid.optional(),
  ...PeriodSchema,
  /** Issued within this many days of the end of the period: fast moving. */
  fast_days: z.coerce.number().int().min(1).max(365).default(7),
  /** Issued within this many days (but not fast): slow moving; else non-moving. */
  slow_days: z.coerce.number().int().min(1).max(3650).default(30),
});
export type MovementReportQuery = z.input<typeof MovementReportQuerySchema>;

export const MovementReportSchema = z.object({
  from: z.string(),
  to: z.string(),
  rows: z.array(
    z.object({
      item: RefSchema,
      unit: RefSchema,
      quantity_in: z.string(),
      quantity_out: z.string(),
      on_hand: z.string(),
      last_issue: z.string().nullable(),
      days_since_issue: z.number().int().nullable(),
      class: z.enum(MOVEMENT_CLASSES),
    }),
  ),
  counts: z.object({
    fast: z.number().int(),
    slow: z.number().int(),
    non_moving: z.number().int(),
  }),
});
export type MovementReport = z.infer<typeof MovementReportSchema>;

export const AdjustmentReportQuerySchema = z.object({
  warehouse_id: Uuid.optional(),
  reason: z.enum(ADJUSTMENT_REASONS).optional(),
  ...PeriodSchema,
});
export type AdjustmentReportQuery = z.input<typeof AdjustmentReportQuerySchema>;

export const AdjustmentReportSchema = z.object({
  from: z.string(),
  to: z.string(),
  by_reason: z.array(
    z.object({
      reason: z.enum(ADJUSTMENT_REASONS),
      documents: z.number().int(),
      quantity_added: z.string(),
      quantity_removed: z.string(),
      value: z.string().nullable(),
    }),
  ),
  rows: z.array(
    z.object({
      document_number: z.string(),
      posted_at: z.string(),
      reason: z.enum(ADJUSTMENT_REASONS),
      warehouse: RefSchema,
      item: RefSchema,
      quantity: z.string(),
      value: z.string().nullable(),
    }),
  ),
});
export type AdjustmentReport = z.infer<typeof AdjustmentReportSchema>;

export const InTransitReportSchema = z.object({
  rows: z.array(
    z.object({
      document_number: z.string(),
      dispatched_at: z.string(),
      days_in_transit: z.number().int(),
      from_warehouse: RefSchema,
      to_warehouse: RefSchema,
      item: RefSchema,
      unit: RefSchema,
      quantity: z.string(),
      value: z.string().nullable(),
    }),
  ),
  total_value: z.string().nullable(),
});
export type InTransitReport = z.infer<typeof InTransitReportSchema>;

export const CountVarianceReportQuerySchema = z.object({
  warehouse_id: Uuid.optional(),
  ...PeriodSchema,
});
export type CountVarianceReportQuery = z.input<typeof CountVarianceReportQuerySchema>;

export const CountVarianceReportSchema = z.object({
  from: z.string(),
  to: z.string(),
  rows: z.array(
    z.object({
      document_number: z.string(),
      posted_at: z.string(),
      warehouse: RefSchema,
      item: RefSchema,
      unit: RefSchema,
      expected: z.string(),
      counted: z.string(),
      variance: z.string(),
      value: z.string().nullable(),
    }),
  ),
  total_variance_value: z.string().nullable(),
});
export type CountVarianceReport = z.infer<typeof CountVarianceReportSchema>;
