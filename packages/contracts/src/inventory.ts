import { z } from 'zod';
import { CodeSchema } from './budgets';

// Inventory, first slice (Part 06 §6.6 inventory.stock): units of measure, item categories,
// items, warehouses, stock receipts and issues at weighted average cost (§6.6.1 Valuation
// default), stock on hand and the stock ledger. Costs are sensitive (Part 04 §4.9.4,
// inventory.costs.view): without the permission they are left out.

const Uuid = z.uuid();
const optionalUuid = Uuid.nullish().transform((v) => v ?? null);
const NameSchema = z.string().trim().min(1, 'Enter the name').max(120);

function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));
}

function decimal(options: { positive: boolean }) {
  return z
    .union([z.string().trim(), z.number()])
    .transform((v) => String(v))
    .refine((v) => /^\d{1,15}(\.\d{1,4})?$/.test(v) && (!options.positive || Number(v) > 0), {
      message: options.positive
        ? 'Enter a number above 0, with at most four decimals'
        : 'Enter a number from 0, with at most four decimals',
    });
}

/** §6.6.2: what an item is. Services and non-stock items are never received or issued. */
export const ITEM_TYPES = ['stock', 'ingredient', 'finished', 'consumable', 'service'] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const WAREHOUSE_TYPES = ['warehouse', 'store', 'kitchen', 'shop'] as const;

export const STOCK_MOVE_KINDS = ['receipt', 'issue'] as const;
export type StockMoveKind = (typeof STOCK_MOVE_KINDS)[number];

// ─────────────────────────────── master data ───────────────────────────────

export const UnitInputSchema = z.object({
  code: CodeSchema,
  name: NameSchema,
  /** Decimal places a quantity may have: 0 for pieces, 3 for kilograms. */
  decimals: z.number().int().min(0).max(4).default(0),
});
export type UnitInput = z.input<typeof UnitInputSchema>;

export const UnitSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  decimals: z.number().int(),
  archived_at: z.string().nullable(),
  version: z.number().int(),
});
export const UnitsSchema = z.object({ data: z.array(UnitSchema) });

export const ItemCategoryInputSchema = z.object({
  code: CodeSchema,
  name: NameSchema,
  parent_id: optionalUuid,
});
export type ItemCategoryInput = z.input<typeof ItemCategoryInputSchema>;

const RefSchema = z.object({ id: z.string(), code: z.string(), name: z.string() });

export const ItemCategorySchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  parent: RefSchema.nullable(),
  archived_at: z.string().nullable(),
  version: z.number().int(),
});
export const ItemCategoriesSchema = z.object({ data: z.array(ItemCategorySchema) });

export const ItemInputSchema = z.object({
  code: CodeSchema,
  name: z.string().trim().min(1, 'Enter the name').max(200),
  type: z.enum(ITEM_TYPES),
  category_id: optionalUuid,
  unit_id: Uuid,
  barcode: optionalText(64),
  description: optionalText(1000),
  /** Stock on hand below this asks for reordering (inventory.reorder). */
  reorder_level: decimal({ positive: false })
    .nullish()
    .transform((v) => v ?? null),
});
export type ItemInput = z.input<typeof ItemInputSchema>;

export const ItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  type: z.enum(ITEM_TYPES),
  category: RefSchema.nullable(),
  unit: RefSchema,
  barcode: z.string().nullable(),
  description: z.string().nullable(),
  reorder_level: z.string().nullable(),
  /** Across all warehouses. */
  on_hand: z.string(),
  archived_at: z.string().nullable(),
  updated_at: z.string(),
  version: z.number().int(),
});
export type Item = z.infer<typeof ItemSchema>;
export const ItemPageSchema = z.object({
  data: z.array(ItemSchema),
  next_cursor: z.string().nullable(),
});

export const ItemListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  type: z.enum(ITEM_TYPES).optional(),
  category_id: Uuid.optional(),
  archived: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  cursor: z.string().min(1).optional(),
});
export type ItemListQuery = z.input<typeof ItemListQuerySchema>;

export const WarehouseInputSchema = z.object({
  code: CodeSchema,
  name: NameSchema,
  type: z.enum(WAREHOUSE_TYPES).default('warehouse'),
  branch_id: optionalUuid,
});
export type WarehouseInput = z.input<typeof WarehouseInputSchema>;

export const WarehouseSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  type: z.enum(WAREHOUSE_TYPES),
  branch: RefSchema.nullable(),
  archived_at: z.string().nullable(),
  version: z.number().int(),
});
export const WarehousesSchema = z.object({ data: z.array(WarehouseSchema) });

// ─────────────────────────────── stock movements ───────────────────────────────

export const StockReceiptSchema = z.object({
  warehouse_id: Uuid,
  reference: optionalText(60),
  note: optionalText(500),
  lines: z
    .array(
      z.object({
        item_id: Uuid,
        quantity: decimal({ positive: true }),
        unit_cost: decimal({ positive: false }),
      }),
    )
    .min(1, 'Add at least one line')
    .max(200),
});
export type StockReceipt = z.input<typeof StockReceiptSchema>;

export const StockIssueSchema = z.object({
  warehouse_id: Uuid,
  reference: optionalText(60),
  note: optionalText(500),
  lines: z
    .array(z.object({ item_id: Uuid, quantity: decimal({ positive: true }) }))
    .min(1, 'Add at least one line')
    .max(200),
});
export type StockIssue = z.input<typeof StockIssueSchema>;

export const StockMoveSchema = z.object({
  id: z.string(),
  document_id: z.string(),
  moved_at: z.string(),
  kind: z.enum(STOCK_MOVE_KINDS),
  item: RefSchema,
  warehouse: RefSchema,
  /** Positive for receipts, negative for issues. */
  quantity: z.string(),
  /** Left out without inventory.costs.view. */
  unit_cost: z.string().nullable(),
  reference: z.string().nullable(),
  note: z.string().nullable(),
  by: z.object({ id: z.string(), name: z.string() }).nullable(),
});
export type StockMove = z.infer<typeof StockMoveSchema>;
export const StockMovesSchema = z.object({ data: z.array(StockMoveSchema) });

export const StockPostedSchema = z.object({
  document_id: z.string(),
  moves: z.array(StockMoveSchema),
});

export const StockQuerySchema = z.object({
  warehouse_id: Uuid.optional(),
  item_id: Uuid.optional(),
});
export type StockQuery = z.input<typeof StockQuerySchema>;

export const StockBalanceSchema = z.object({
  item: RefSchema,
  warehouse: RefSchema,
  unit: RefSchema,
  quantity: z.string(),
  /** Left out without inventory.costs.view. */
  average_cost: z.string().nullable(),
  value: z.string().nullable(),
  below_reorder_level: z.boolean(),
});
export type StockBalance = z.infer<typeof StockBalanceSchema>;
export const StockBalancesSchema = z.object({ data: z.array(StockBalanceSchema) });
