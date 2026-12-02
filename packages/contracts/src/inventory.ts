import { z } from 'zod';
import { CodeSchema } from './budgets';

// Inventory (Part 06 §6.6 inventory.stock): units of measure, item categories, warehouses; the
// item master data (names, units and conversions, barcodes, purchasing and sales data, stock
// levels per warehouse); item management (alternative items, supplier catalog numbers, reorder
// suggestions); stock receipts and issues at weighted average cost (§6.6.1 Valuation default),
// stock on hand and the stock ledger. Costs are sensitive (Part 04 §4.9.4,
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

/** Inactive items are kept with their history but are not received or issued. */
export const ITEM_STATUSES = ['active', 'inactive'] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const WAREHOUSE_TYPES = ['warehouse', 'store', 'kitchen', 'shop'] as const;

/** Ledger lines: in (receipt, transfer_in), out (issue, transfer_out), either way (adjustment, count). */
export const STOCK_MOVE_KINDS = [
  'receipt',
  'issue',
  'transfer_out',
  'transfer_in',
  'adjustment',
  'count',
] as const;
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

const optionalDecimal = decimal({ positive: false })
  .nullish()
  .transform((v) => v ?? null);

/** How many base units one of this unit holds: a box of 12, a 25 kg bag. Up to six decimals. */
const FactorSchema = z
  .union([z.string().trim(), z.number()])
  .transform((v) => String(v))
  .refine((v) => /^\d{1,12}(\.\d{1,6})?$/.test(v) && Number(v) > 0, {
    message: 'Enter how many base units it holds (above 0, at most six decimals)',
  });

const BarcodeSchema = z
  .string()
  .trim()
  .min(1, 'Enter the barcode')
  .max(64)
  .regex(/^[\x21-\x7E]+$/, 'Use letters, digits and symbols without spaces');

export const ItemInputSchema = z
  .object({
    code: CodeSchema,
    name: z.string().trim().min(1, 'Enter the name').max(200),
    /** Name in another language (Urdu), for labels and receipts. */
    other_name: optionalText(200),
    type: z.enum(ITEM_TYPES),
    status: z.enum(ITEM_STATUSES).default('active'),
    category_id: optionalUuid,
    /** The base unit: stock is kept and valued in it. */
    unit_id: Uuid,
    manufacturer: optionalText(120),
    description: optionalText(1000),
    /** Purchasing data: the unit bought in, the usual supplier and price per base unit. */
    purchase_unit_id: optionalUuid,
    preferred_supplier_id: optionalUuid,
    purchase_price: optionalDecimal,
    /** Sales data: the unit sold in and the price per base unit. */
    sales_unit_id: optionalUuid,
    sales_price: optionalDecimal,
    weight_kg: optionalDecimal,
    /** Stock on hand below this in a warehouse without its own reorder point asks for reordering. */
    reorder_level: optionalDecimal,
    /** Other units the item is counted in, as base units each. */
    units: z
      .array(z.object({ unit_id: Uuid, factor: FactorSchema }))
      .max(20)
      .default([]),
    barcodes: z
      .array(z.object({ barcode: BarcodeSchema, unit_id: optionalUuid }))
      .max(50)
      .default([]),
    /** Stock levels per warehouse (inventory.reorder). */
    warehouses: z
      .array(
        z.object({
          warehouse_id: Uuid,
          min_qty: optionalDecimal,
          max_qty: optionalDecimal,
          reorder_point: optionalDecimal,
        }),
      )
      .max(200)
      .default([]),
  })
  .superRefine((item, ctx) => {
    const once = <T>(list: readonly T[], key: (x: T) => string, field: string, message: string) => {
      const seen = new Set<string>();
      list.forEach((x, i) => {
        if (seen.has(key(x))) ctx.addIssue({ code: 'custom', path: [field, i], message });
        seen.add(key(x));
      });
    };
    once(item.units, (u) => u.unit_id, 'units', 'This unit is listed twice');
    once(item.barcodes, (b) => b.barcode, 'barcodes', 'This barcode is listed twice');
    once(item.warehouses, (w) => w.warehouse_id, 'warehouses', 'This warehouse is listed twice');
    item.units.forEach((u, i) => {
      if (u.unit_id === item.unit_id) {
        ctx.addIssue({
          code: 'custom',
          path: ['units', i, 'unit_id'],
          message: 'The base unit needs no conversion',
        });
      }
    });
    item.warehouses.forEach((w, i) => {
      if (w.min_qty !== null && w.max_qty !== null && Number(w.max_qty) < Number(w.min_qty)) {
        ctx.addIssue({
          code: 'custom',
          path: ['warehouses', i, 'max_qty'],
          message: 'The maximum cannot be below the minimum',
        });
      }
    });
  });
export type ItemInput = z.input<typeof ItemInputSchema>;

const PartyRefSchema = z.object({ id: z.string(), name: z.string() });

export const ItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  other_name: z.string().nullable(),
  type: z.enum(ITEM_TYPES),
  status: z.enum(ITEM_STATUSES),
  category: RefSchema.nullable(),
  unit: RefSchema,
  manufacturer: z.string().nullable(),
  barcodes: z.array(z.object({ barcode: z.string(), unit: RefSchema.nullable() })),
  description: z.string().nullable(),
  /** Left out without inventory.costs.view. */
  purchase_price: z.string().nullable(),
  sales_price: z.string().nullable(),
  reorder_level: z.string().nullable(),
  /** Across all warehouses. */
  on_hand: z.string(),
  archived_at: z.string().nullable(),
  updated_at: z.string(),
  version: z.number().int(),
});
export type Item = z.infer<typeof ItemSchema>;

/** The item master record: everything the item list shows, with its purchasing and sales data,
 * unit conversions and stock per warehouse. */
export const ItemDetailSchema = ItemSchema.extend({
  purchase_unit: RefSchema.nullable(),
  sales_unit: RefSchema.nullable(),
  preferred_supplier: PartyRefSchema.nullable(),
  weight_kg: z.string().nullable(),
  units: z.array(z.object({ unit: RefSchema, factor: z.string() })),
  warehouses: z.array(
    z.object({
      warehouse: RefSchema,
      on_hand: z.string(),
      /** Left out without inventory.costs.view. */
      average_cost: z.string().nullable(),
      min_qty: z.string().nullable(),
      max_qty: z.string().nullable(),
      reorder_point: z.string().nullable(),
    }),
  ),
  alternatives: z.number().int(),
  created_at: z.string(),
});
export type ItemDetail = z.infer<typeof ItemDetailSchema>;
export const ItemPageSchema = z.object({
  data: z.array(ItemSchema),
  next_cursor: z.string().nullable(),
});

export const ItemListQuerySchema = z.object({
  /** Code, name, other name or barcode. */
  q: z.string().trim().max(100).optional(),
  type: z.enum(ITEM_TYPES).optional(),
  status: z.enum(ITEM_STATUSES).optional(),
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
        /** A unit of the item other than its base unit; quantity and cost are then per that unit. */
        unit_id: optionalUuid,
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
    .array(
      z.object({ item_id: Uuid, unit_id: optionalUuid, quantity: decimal({ positive: true }) }),
    )
    .min(1, 'Add at least one line')
    .max(200),
});
export type StockIssue = z.input<typeof StockIssueSchema>;

export const StockMoveSchema = z.object({
  id: z.string(),
  document_id: z.string(),
  /** The stock document's number: GR-000001, TR-000004 … */
  document_number: z.string(),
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
  number: z.string(),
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

// ─────────────────────────────── item management ───────────────────────────────

/** GET /inventory/items/barcode/{barcode}: the item a scanned barcode belongs to. */
export const BarcodeLookupSchema = z.object({
  item: ItemSchema,
  /** The unit printed on the pack, or the base unit. */
  unit: RefSchema,
  /** Base units in one of `unit`. */
  factor: z.string(),
});

export const AlternativeItemsInputSchema = z
  .object({
    alternatives: z
      .array(
        z.object({
          item_id: Uuid,
          /** How well it stands in, in percent. */
          match_pct: z.number().int().min(1).max(100).default(100),
          remarks: optionalText(254),
        }),
      )
      .max(50),
  })
  .superRefine((input, ctx) => {
    const seen = new Set<string>();
    input.alternatives.forEach((a, i) => {
      if (seen.has(a.item_id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['alternatives', i, 'item_id'],
          message: 'This item is listed twice',
        });
      }
      seen.add(a.item_id);
    });
  });
export type AlternativeItemsInput = z.input<typeof AlternativeItemsInputSchema>;

export const AlternativeItemsSchema = z.object({
  item: RefSchema,
  alternatives: z.array(
    z.object({
      item: RefSchema,
      status: z.enum(ITEM_STATUSES),
      on_hand: z.string(),
      match_pct: z.number().int(),
      remarks: z.string().nullable(),
    }),
  ),
});
export type AlternativeItems = z.infer<typeof AlternativeItemsSchema>;

export const CatalogNumberQuerySchema = z.object({
  supplier_id: Uuid.optional(),
  item_id: Uuid.optional(),
  q: z.string().trim().max(100).optional(),
});
export type CatalogNumberQuery = z.input<typeof CatalogNumberQuerySchema>;

/** A supplier's whole list of catalog numbers, saved at once. */
export const SupplierCatalogInputSchema = z
  .object({
    items: z
      .array(
        z.object({
          item_id: Uuid,
          catalog_number: z.string().trim().min(1, "Enter the supplier's number").max(60),
          description: optionalText(254),
        }),
      )
      .max(2000),
  })
  .superRefine((input, ctx) => {
    const items = new Set<string>();
    const numbers = new Set<string>();
    input.items.forEach((x, i) => {
      if (items.has(x.item_id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['items', i, 'item_id'],
          message: 'This item is listed twice',
        });
      }
      if (numbers.has(x.catalog_number.toUpperCase())) {
        ctx.addIssue({
          code: 'custom',
          path: ['items', i, 'catalog_number'],
          message: 'This number is listed twice',
        });
      }
      items.add(x.item_id);
      numbers.add(x.catalog_number.toUpperCase());
    });
  });
export type SupplierCatalogInput = z.input<typeof SupplierCatalogInputSchema>;

export const CatalogNumberSchema = z.object({
  id: z.string(),
  supplier: PartyRefSchema,
  item: RefSchema,
  catalog_number: z.string(),
  description: z.string().nullable(),
});
export type CatalogNumber = z.infer<typeof CatalogNumberSchema>;
export const CatalogNumbersSchema = z.object({ data: z.array(CatalogNumberSchema) });

export const ReorderQuerySchema = z.object({ warehouse_id: Uuid.optional() });
export type ReorderQuery = z.input<typeof ReorderQuerySchema>;

/** inventory.reorder: what is at or below its reorder point, and how much brings it to its maximum. */
export const ReorderSuggestionSchema = z.object({
  item: RefSchema,
  warehouse: RefSchema,
  unit: RefSchema,
  on_hand: z.string(),
  reorder_point: z.string(),
  min_qty: z.string().nullable(),
  max_qty: z.string().nullable(),
  suggested_quantity: z.string(),
  preferred_supplier: PartyRefSchema.nullable(),
});
export type ReorderSuggestion = z.infer<typeof ReorderSuggestionSchema>;
export const ReorderSuggestionsSchema = z.object({ data: z.array(ReorderSuggestionSchema) });
