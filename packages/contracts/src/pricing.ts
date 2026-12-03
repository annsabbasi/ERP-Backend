import { z } from 'zod';
import { CodeSchema } from './budgets';

// Price lists (Part 06 §6.4.1 sales.pricing: "price lists by customer group/branch/date, quantity
// breaks"; the customer role's price list, §6.2.1). A price list holds prices per item and unit,
// each from a quantity and within dates if needed (period and volume prices). A list may be
// derived from another: its prices are the base list's times a factor, rounded, unless it gives
// its own. A customer can have special prices (a price or a discount) and a price list of its
// own; the price quote applies them in that order, then the customer's discount.

const Uuid = z.uuid();
const optionalUuid = Uuid.nullish().transform((v) => v ?? null);
const NameSchema = z.string().trim().min(1, 'Enter the name').max(120);
const RefSchema = z.object({ id: z.string(), code: z.string(), name: z.string() });
const PartyRefSchema = z.object({ id: z.string(), name: z.string() });
const DECIMAL = /^\d{1,15}(\.\d{1,4})?$/;

function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));
}

const MoneySchema = z
  .union([z.string().trim(), z.number()])
  .transform((v) => String(v))
  .refine((v) => DECIMAL.test(v), { message: 'Enter a price from 0, with at most four decimals' });

const QuantitySchema = z
  .union([z.string().trim(), z.number()])
  .transform((v) => String(v))
  .refine((v) => DECIMAL.test(v) && Number(v) > 0, {
    message: 'Enter a quantity above 0, with at most four decimals',
  });

/** A calendar day, 2026-12-03. */
const DaySchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date such as 2026-12-31')
  .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), { message: 'Not a real date' });
const optionalDay = DaySchema.nullish().transform((v) => v ?? null);

/** Prices of a derived list are rounded to a multiple of this: none, 0.05, 1, 5, 10 … */
export const PRICE_ROUNDINGS = [
  'none',
  '0.01',
  '0.05',
  '0.1',
  '0.5',
  '1',
  '5',
  '10',
  '50',
  '100',
] as const;
export type PriceRounding = (typeof PRICE_ROUNDINGS)[number];

const datesInOrder = <T extends { valid_from: string | null; valid_to: string | null }>(v: T) =>
  !v.valid_from || !v.valid_to || v.valid_from <= v.valid_to;

// ───────────────────────────────── price lists ─────────────────────────────────

export const PriceListInputSchema = z
  .object({
    code: CodeSchema,
    name: NameSchema,
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/, 'Use a three-letter currency code, for example PKR')
      .default('PKR'),
    /** A list derived from another: base price × factor, rounded. */
    base_price_list_id: optionalUuid,
    factor: z
      .union([z.string().trim(), z.number()])
      .transform((v) => String(v))
      .refine((v) => /^\d{1,5}(\.\d{1,4})?$/.test(v) && Number(v) > 0, {
        message: 'Enter a factor above 0, such as 1.1 for 10% more',
      })
      .default('1'),
    rounding: z.enum(PRICE_ROUNDINGS).default('none'),
    prices_include_tax: z.boolean().default(false),
    valid_from: optionalDay,
    valid_to: optionalDay,
    description: optionalText(500),
  })
  .refine(datesInOrder, { path: ['valid_to'], message: 'The end date cannot be before the start' });
export type PriceListInput = z.input<typeof PriceListInputSchema>;

export const PriceListSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  currency: z.string(),
  base_price_list: RefSchema.nullable(),
  factor: z.string(),
  rounding: z.enum(PRICE_ROUNDINGS),
  prices_include_tax: z.boolean(),
  /** The company's default list: used when a customer has none. */
  is_default: z.boolean(),
  valid_from: z.string().nullable(),
  valid_to: z.string().nullable(),
  description: z.string().nullable(),
  /** Prices it gives itself. */
  prices: z.number().int(),
  archived_at: z.string().nullable(),
  updated_at: z.string(),
  version: z.number().int(),
});
export type PriceList = z.infer<typeof PriceListSchema>;
export const PriceListsSchema = z.object({ data: z.array(PriceListSchema) });

const PriceLineInputSchema = z
  .object({
    item_id: Uuid,
    /** The unit the price is for; the item's base unit when left out. */
    unit_id: optionalUuid,
    /** From this quantity (in that unit) on: volume prices. */
    min_quantity: QuantitySchema.default('1'),
    price: MoneySchema,
    /** Within these dates (inclusive): period prices. */
    valid_from: optionalDay,
    valid_to: optionalDay,
  })
  .refine(datesInOrder, { path: ['valid_to'], message: 'The end date cannot be before the start' });

/** A list's own prices, saved whole (If-Match the list's version). */
export const PriceListItemsInputSchema = z
  .object({ prices: z.array(PriceLineInputSchema).max(5000) })
  .superRefine((input, ctx) => {
    const seen = new Set<string>();
    input.prices.forEach((p, i) => {
      const key = [p.item_id, p.unit_id ?? '', Number(p.min_quantity), p.valid_from ?? ''].join(
        '|',
      );
      if (seen.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: ['prices', i, 'min_quantity'],
          message: 'The same item, unit, quantity and start date are priced twice',
        });
      }
      seen.add(key);
    });
  });
export type PriceListItemsInput = z.input<typeof PriceListItemsInputSchema>;

export const PriceLineSchema = z.object({
  id: z.string(),
  item: RefSchema,
  unit: RefSchema,
  min_quantity: z.string(),
  price: z.string(),
  valid_from: z.string().nullable(),
  valid_to: z.string().nullable(),
});
export type PriceLine = z.infer<typeof PriceLineSchema>;
export const PriceListItemsSchema = z.object({
  price_list: RefSchema,
  data: z.array(PriceLineSchema),
});

/** Raise or lower a list's own prices by a percentage (−10 lowers by 10%). */
export const PriceUpdateSchema = z.object({
  change_pct: z
    .union([z.string().trim(), z.number()])
    .transform((v) => String(v))
    .refine((v) => /^-?\d{1,3}(\.\d{1,4})?$/.test(v) && Number(v) > -100 && Number(v) !== 0, {
      message: 'Enter a percentage other than 0 and above −100',
    }),
  category_id: optionalUuid,
  item_ids: z.array(Uuid).max(5000).default([]),
  rounding: z
    .enum(PRICE_ROUNDINGS)
    .nullish()
    .transform((v) => v ?? null),
});
export type PriceUpdate = z.input<typeof PriceUpdateSchema>;
export const PriceUpdateResultSchema = z.object({
  updated: z.number().int(),
  version: z.number().int(),
});

// ───────────────────────────────── special prices ─────────────────────────────────

/** A customer's own price for an item: a fixed price, or a discount on its list price. */
export const SpecialPricesInputSchema = z.object({
  prices: z
    .array(
      z
        .object({
          item_id: Uuid,
          unit_id: optionalUuid,
          min_quantity: QuantitySchema.default('1'),
          price: MoneySchema.nullish().transform((v) => v ?? null),
          discount_pct: z
            .union([z.string().trim(), z.number()])
            .transform((v) => String(v))
            .refine((v) => /^\d{1,3}(\.\d{1,4})?$/.test(v) && Number(v) <= 100, {
              message: 'Enter a discount from 0 to 100%',
            })
            .nullish()
            .transform((v) => v ?? null),
          valid_from: optionalDay,
          valid_to: optionalDay,
        })
        .refine((p) => (p.price === null) !== (p.discount_pct === null), {
          path: ['price'],
          message: 'Give either a price or a discount',
        })
        .refine(datesInOrder, {
          path: ['valid_to'],
          message: 'The end date cannot be before the start',
        }),
    )
    .max(5000),
});
export type SpecialPricesInput = z.input<typeof SpecialPricesInputSchema>;

export const SpecialPriceSchema = z.object({
  id: z.string(),
  customer: PartyRefSchema,
  item: RefSchema,
  unit: RefSchema,
  min_quantity: z.string(),
  price: z.string().nullable(),
  discount_pct: z.string().nullable(),
  valid_from: z.string().nullable(),
  valid_to: z.string().nullable(),
});
export type SpecialPrice = z.infer<typeof SpecialPriceSchema>;
export const SpecialPricesSchema = z.object({ data: z.array(SpecialPriceSchema) });

export const SpecialPriceQuerySchema = z.object({
  customer_id: Uuid.optional(),
  item_id: Uuid.optional(),
});

// ───────────────────────────────── price quote ─────────────────────────────────

export const PriceQuoteQuerySchema = z.object({
  item_id: Uuid,
  unit_id: Uuid.optional(),
  quantity: QuantitySchema.default('1'),
  customer_id: Uuid.optional(),
  /** A list to price from instead of the customer's or the default one. */
  price_list_id: Uuid.optional(),
  /** The day priced; today when left out. */
  date: DaySchema.optional(),
});
export type PriceQuoteQuery = z.input<typeof PriceQuoteQuerySchema>;

export const PRICE_SOURCES = ['special_price', 'price_list', 'base_price_list', 'none'] as const;

export const PriceQuoteSchema = z.object({
  item: RefSchema,
  unit: RefSchema,
  quantity: z.string(),
  price_list: RefSchema.nullable(),
  /** Where the price came from: a customer's special price, the list, its base list, or nowhere. */
  source: z.enum(PRICE_SOURCES),
  /** Before discounts; null when nothing prices the item. */
  list_price: z.string().nullable(),
  /** The special price's discount, else the customer's discount. */
  discount_pct: z.string(),
  unit_price: z.string().nullable(),
  line_total: z.string().nullable(),
  prices_include_tax: z.boolean(),
  currency: z.string().nullable(),
});
export type PriceQuote = z.infer<typeof PriceQuoteSchema>;
