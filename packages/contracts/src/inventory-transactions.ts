import { z } from 'zod';

// Inventory transactions (Part 06 §6.6.1): every stock movement belongs to a numbered stock
// document. Goods receipts (GR) and goods issues (GI) post at once; transfers (TR) between
// warehouses go out on dispatch and in on receipt, with any shortfall recorded; adjustments (ADJ)
// carry a reason and need approval above a value; stock counts (CNT) freeze what the system
// expects, take what was counted, and post the differences. Quantities are entered in a unit of
// the item and kept in its base unit. Costs are sensitive (inventory.costs.view).

const Uuid = z.uuid();
const optionalUuid = Uuid.nullish().transform((v) => v ?? null);
const RefSchema = z.object({ id: z.string(), code: z.string(), name: z.string() });
const MemberRefSchema = z.object({ id: z.string(), name: z.string() });

function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));
}

const DECIMAL = /^\d{1,15}(\.\d{1,4})?$/;

/** A positive quantity with at most four decimals. */
const QuantitySchema = z
  .union([z.string().trim(), z.number()])
  .transform((v) => String(v))
  .refine((v) => DECIMAL.test(v) && Number(v) > 0, {
    message: 'Enter a quantity above 0, with at most four decimals',
  });

/** A quantity from 0 (a count may find nothing). */
const CountedSchema = z
  .union([z.string().trim(), z.number()])
  .transform((v) => String(v))
  .refine((v) => DECIMAL.test(v), {
    message: 'Enter a quantity from 0, with at most four decimals',
  });

/** An adjustment line: + adds stock, − takes it away. */
const SignedQuantitySchema = z
  .union([z.string().trim(), z.number()])
  .transform((v) => String(v))
  .refine((v) => /^-?\d{1,15}(\.\d{1,4})?$/.test(v) && Number(v) !== 0, {
    message: 'Enter a quantity other than 0: positive adds stock, negative takes it away',
  });

const CostSchema = z
  .union([z.string().trim(), z.number()])
  .transform((v) => String(v))
  .refine((v) => DECIMAL.test(v), {
    message: 'Enter a cost from 0, with at most four decimals',
  });

export const STOCK_DOCUMENT_KINDS = [
  'receipt',
  'issue',
  'transfer',
  'adjustment',
  'count',
] as const;
export type StockDocumentKind = (typeof STOCK_DOCUMENT_KINDS)[number];

/** Number prefixes: GR-000001, GI-…, TR-…, ADJ-…, CNT-…. */
export const STOCK_DOCUMENT_PREFIX: Readonly<Record<StockDocumentKind, string>> = {
  receipt: 'GR',
  issue: 'GI',
  transfer: 'TR',
  adjustment: 'ADJ',
  count: 'CNT',
};

export const STOCK_DOCUMENT_STATUSES = [
  'draft',
  'submitted',
  'approved',
  'dispatched',
  'received',
  'counting',
  'counted',
  'posted',
  'cancelled',
] as const;
export type StockDocumentStatus = (typeof STOCK_DOCUMENT_STATUSES)[number];

/** Why stock was adjusted (§6.6.1 "reason codes"). Losses take stock away; found adds it. */
export const ADJUSTMENT_REASONS = [
  'wastage',
  'damage',
  'expiry',
  'theft',
  'found',
  'correction',
  'other',
] as const;
export type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number];
export const LOSS_REASONS: readonly AdjustmentReason[] = ['wastage', 'damage', 'expiry', 'theft'];

// ─────────────────────────────────── transfers ───────────────────────────────────

export const TransferInputSchema = z
  .object({
    from_warehouse_id: Uuid,
    to_warehouse_id: Uuid,
    reference: optionalText(60),
    note: optionalText(500),
    lines: z
      .array(
        z.object({
          item_id: Uuid,
          /** A unit of the item; its base unit when left out. */
          unit_id: optionalUuid,
          quantity: QuantitySchema,
          note: optionalText(254),
        }),
      )
      .min(1, 'Add at least one line')
      .max(500),
  })
  .refine((t) => t.from_warehouse_id !== t.to_warehouse_id, {
    path: ['to_warehouse_id'],
    message: 'Choose a different warehouse to transfer to',
  });
export type TransferInput = z.input<typeof TransferInputSchema>;

/** What arrived, line by line, in each line's unit; lines left out arrived in full. */
export const TransferReceiptSchema = z.object({
  lines: z
    .array(z.object({ line_id: Uuid, received_quantity: CountedSchema }))
    .max(500)
    .default([]),
  note: optionalText(500),
});
export type TransferReceipt = z.input<typeof TransferReceiptSchema>;

// ────────────────────────────────── adjustments ──────────────────────────────────

export const AdjustmentInputSchema = z
  .object({
    warehouse_id: Uuid,
    reason: z.enum(ADJUSTMENT_REASONS),
    reference: optionalText(60),
    note: optionalText(500),
    lines: z
      .array(
        z.object({
          item_id: Uuid,
          unit_id: optionalUuid,
          /** + adds stock, − takes it away. */
          quantity: SignedQuantitySchema,
          /** Cost per entered unit of stock added; the average cost when left out. */
          unit_cost: CostSchema.nullish().transform((v) => v ?? null),
          note: optionalText(254),
        }),
      )
      .min(1, 'Add at least one line')
      .max(500),
  })
  .superRefine((a, ctx) => {
    a.lines.forEach((l, i) => {
      const adds = !l.quantity.startsWith('-');
      if (LOSS_REASONS.includes(a.reason) && adds) {
        ctx.addIssue({
          code: 'custom',
          path: ['lines', i, 'quantity'],
          message: 'A loss takes stock away: enter a negative quantity',
        });
      }
      if (a.reason === 'found' && !adds) {
        ctx.addIssue({
          code: 'custom',
          path: ['lines', i, 'quantity'],
          message: 'Found stock is added: enter a positive quantity',
        });
      }
      if (!adds && l.unit_cost !== null) {
        ctx.addIssue({
          code: 'custom',
          path: ['lines', i, 'unit_cost'],
          message: 'Stock taken away goes at its average cost; leave the cost empty',
        });
      }
    });
  });
export type AdjustmentInput = z.input<typeof AdjustmentInputSchema>;

/** Approve or return with a remark (required to return). */
export const StockDecisionSchema = z.object({ remark: optionalText(1000) });

// ──────────────────────────────────── counts ────────────────────────────────────

export const COUNT_SCOPES = ['full', 'partial'] as const;

export const CountInputSchema = z
  .object({
    warehouse_id: Uuid,
    /** full: every stock item in the warehouse; partial: the items or category given. */
    scope: z.enum(COUNT_SCOPES),
    item_ids: z.array(Uuid).max(2000).default([]),
    category_id: optionalUuid,
    /** Counters do not see what the system expects; reviewers do. */
    blind: z.boolean().default(true),
    reference: optionalText(60),
    note: optionalText(500),
  })
  .refine((c) => c.scope === 'full' || c.item_ids.length > 0 || c.category_id !== null, {
    path: ['item_ids'],
    message: 'Choose the items or a category to count',
  });
export type CountInput = z.input<typeof CountInputSchema>;

/** Counted quantities in base units; an item not on the count adds a line (stock found). */
export const CountEntriesSchema = z.object({
  lines: z
    .array(z.object({ item_id: Uuid, counted_quantity: CountedSchema.nullable() }))
    .min(1)
    .max(2000),
});
export type CountEntries = z.input<typeof CountEntriesSchema>;

// ─────────────────────────────────── documents ───────────────────────────────────

export const StockDocumentQuerySchema = z.object({
  kind: z.enum(STOCK_DOCUMENT_KINDS).optional(),
  status: z.enum(STOCK_DOCUMENT_STATUSES).optional(),
  warehouse_id: Uuid.optional(),
  q: z.string().trim().max(60).optional(),
});
export type StockDocumentQuery = z.input<typeof StockDocumentQuerySchema>;

export const StockDocumentSummarySchema = z.object({
  id: z.string(),
  number: z.string(),
  kind: z.enum(STOCK_DOCUMENT_KINDS),
  status: z.enum(STOCK_DOCUMENT_STATUSES),
  warehouse: RefSchema,
  /** Transfers: where the stock goes. */
  to_warehouse: RefSchema.nullable(),
  reason: z.enum(ADJUSTMENT_REASONS).nullable(),
  reference: z.string().nullable(),
  lines: z.number().int(),
  /** Value at cost; left out without inventory.costs.view. */
  value: z.string().nullable(),
  created_at: z.string(),
  posted_at: z.string().nullable(),
  version: z.number().int(),
});
export type StockDocumentSummary = z.infer<typeof StockDocumentSummarySchema>;
export const StockDocumentsSchema = z.object({ data: z.array(StockDocumentSummarySchema) });

export const StockDocumentLineSchema = z.object({
  id: z.string(),
  item: RefSchema,
  /** The unit the quantity was entered in. */
  unit: RefSchema,
  /** Base units in one of `unit`. */
  factor: z.string(),
  base_unit: RefSchema,
  /** As entered; adjustments carry a sign. */
  quantity: z.string(),
  /** In base units. */
  base_quantity: z.string(),
  /** Per base unit; left out without inventory.costs.view. */
  unit_cost: z.string().nullable(),
  /** Transfers, once received: what arrived and what was short, in base units. */
  received_quantity: z.string().nullable(),
  short_quantity: z.string().nullable(),
  /** Counts: frozen when the count started (hidden from blind counters), what was counted, and the difference. */
  expected_quantity: z.string().nullable(),
  counted_quantity: z.string().nullable(),
  variance: z.string().nullable(),
  note: z.string().nullable(),
});
export type StockDocumentLine = z.infer<typeof StockDocumentLineSchema>;

export const StockDocumentSchema = StockDocumentSummarySchema.extend({
  note: z.string().nullable(),
  blind: z.boolean(),
  count_scope: z.enum(COUNT_SCOPES).nullable(),
  document_lines: z.array(StockDocumentLineSchema),
  /** Adjustments: the value above which approval is needed. */
  approval_threshold: z.string().nullable(),
  decision_remark: z.string().nullable(),
  created_by: MemberRefSchema.nullable(),
  submitted_by: MemberRefSchema.nullable(),
  approved_by: MemberRefSchema.nullable(),
  dispatched_by: MemberRefSchema.nullable(),
  dispatched_at: z.string().nullable(),
  received_by: MemberRefSchema.nullable(),
  received_at: z.string().nullable(),
  posted_by: MemberRefSchema.nullable(),
});
export type StockDocument = z.infer<typeof StockDocumentSchema>;
