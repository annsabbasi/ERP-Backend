import { z } from 'zod';
import { BUDGET_HEAD_KINDS, CodeSchema, FiscalYearSchema } from './budgets';

// Budget scenarios, distribution methods and the budget itself (Part 06 §6.3.1 finance.budgets:
// "scenarios, distribution methods, budget per account and dimension"). A scenario is one
// version of a fiscal year's budget; its lines give a yearly amount per budget head, department
// and cost centre, spread over the twelve months by a distribution method (equal when none).
// Budget heads stand in for accounts until the chart of accounts exists.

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

/** The months of a fiscal year in order: it starts in July (Part 06 §6.3.8). */
export const FISCAL_MONTHS = [
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
] as const;
export type FiscalMonth = (typeof FISCAL_MONTHS)[number];

// ─────────────────────────── exact decimal arithmetic ───────────────────────────
// Amounts travel as decimal strings with up to four decimals; these helpers work in
// ten-thousandths (bigint) so that sums and spreads are exact on the client and the server.

const SCALE = 10_000n;
const DECIMAL = /^\d{1,15}(\.\d{1,4})?$/;

function units(text: string): bigint {
  const [whole = '0', fraction = ''] = text.trim().split('.');
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(4, '0').slice(0, 4) || '0');
}

/** 12345000n → "1234.50": two decimals at least, four at most. */
function text(value: bigint): string {
  const whole = value / SCALE;
  const fraction = (value % SCALE)
    .toString()
    .padStart(4, '0')
    .replace(/0{1,2}$/, '');
  return `${whole}.${fraction.length >= 2 ? fraction : fraction.padEnd(2, '0')}`;
}

/** The exact sum of decimal strings. */
export function sumDecimals(values: readonly string[]): string {
  return text(values.reduce((total, v) => total + units(v), 0n));
}

/** value × percent / 100, exactly to four decimals (rounded half up). */
export function percentOf(value: string, percent: string): string {
  const product = units(value) * units(percent); // scale 1e8, then ÷ 100
  return text((product + 50n * SCALE) / (100n * SCALE));
}

/**
 * Spreads a yearly amount over the twelve fiscal months by the method's percentages (equal
 * when there is none). Each month is a whole number of paisa except the last, which takes what
 * is left, so the months always add up to the amount exactly and none is negative.
 */
export function spreadOverMonths(amount: string, ratios: readonly string[] | null): string[] {
  const total = units(amount);
  const cumulative: bigint[] = [];
  if (ratios) {
    let running = 0n;
    for (const r of ratios) cumulative.push((running += units(r))); // 100% = 1_000_000n
  }
  const cent = 100n; // one paisa in ten-thousandths
  const upTo = (i: number): bigint => {
    if (i === 11) return total;
    const share = ratios ? (total * cumulative[i]!) / 1_000_000n : (total * BigInt(i + 1)) / 12n;
    return (share / cent) * cent; // whole paisa, rounded down
  };
  const months: string[] = [];
  let previous = 0n;
  for (let i = 0; i < 12; i++) {
    const current = upTo(i);
    months.push(text(current - previous));
    previous = current;
  }
  return months;
}

// ─────────────────────────────── distribution methods ───────────────────────────────

const PercentSchema = z
  .union([z.string().trim(), z.number()])
  .transform((v) => String(v))
  .refine((v) => DECIMAL.test(v) && units(v) <= 100n * SCALE, {
    message: 'Enter a percentage from 0 to 100, with at most four decimals',
  });

export const DistributionMethodInputSchema = z
  .object({
    code: CodeSchema,
    name: NameSchema,
    description: optionalText(500),
    /** Twelve percentages in fiscal order (July to June) that add up to exactly 100. */
    ratios: z.array(PercentSchema).length(12, 'Give a percentage for each of the 12 months'),
  })
  .superRefine((m, ctx) => {
    if (m.ratios.length !== 12 || !m.ratios.every((r) => DECIMAL.test(r))) return;
    const total = sumDecimals(m.ratios);
    if (units(total) !== 100n * SCALE) {
      ctx.addIssue({
        code: 'custom',
        path: ['ratios'],
        message: `The months add up to ${total}%; they must add up to 100%`,
      });
    }
  });
export type DistributionMethodInput = z.input<typeof DistributionMethodInputSchema>;

export const DistributionMethodSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  ratios: z.array(z.string()),
  /** Scenario lines spread by this method. */
  used_by: z.number().int(),
  archived_at: z.string().nullable(),
  updated_at: z.string(),
  version: z.number().int(),
});
export type DistributionMethod = z.infer<typeof DistributionMethodSchema>;
export const DistributionMethodsSchema = z.object({ data: z.array(DistributionMethodSchema) });

// ─────────────────────────────────── scenarios ───────────────────────────────────

const RefSchema = z.object({ id: z.string(), code: z.string(), name: z.string() });
const HeadRefSchema = RefSchema.extend({ kind: z.enum(BUDGET_HEAD_KINDS) });
const MemberRefSchema = z.object({ id: z.string(), name: z.string() });

export const BudgetScenarioInputSchema = z.object({
  code: CodeSchema,
  name: NameSchema,
  fiscal_year: FiscalYearSchema,
  notes: optionalText(2000),
});
export type BudgetScenarioInput = z.input<typeof BudgetScenarioInputSchema>;

/** A new scenario from an existing one, every amount scaled by `ratio` percent (110 = +10%). */
export const BudgetScenarioCopySchema = z.object({
  code: CodeSchema,
  name: NameSchema,
  fiscal_year: FiscalYearSchema,
  ratio: z
    .union([z.string().trim(), z.number()])
    .transform((v) => String(v))
    .refine((v) => DECIMAL.test(v) && units(v) > 0n && units(v) <= 1000n * SCALE, {
      message: 'Enter a percentage above 0 and up to 1000',
    })
    .default('100'),
});
export type BudgetScenarioCopy = z.input<typeof BudgetScenarioCopySchema>;

/** Fill a scenario from the year's approved annual budget, spread by one method (or equally). */
export const LoadAnnualBudgetSchema = z.object({ distribution_method_id: optionalUuid });

export const BudgetScenarioListQuerySchema = z.object({
  fiscal_year: FiscalYearSchema.optional(),
  archived: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});
export type BudgetScenarioListQuery = z.input<typeof BudgetScenarioListQuerySchema>;

const AmountSchema = z
  .union([z.string().trim(), z.number()])
  .transform((v) => String(v))
  .refine((v) => DECIMAL.test(v) && units(v) > 0n, {
    message: 'Enter an amount above 0, with at most four decimals',
  });

export const BudgetScenarioLineInputSchema = z.object({
  budget_head_id: Uuid,
  department_id: optionalUuid,
  cost_centre_id: optionalUuid,
  distribution_method_id: optionalUuid,
  amount: AmountSchema,
  notes: optionalText(500),
});

/** The whole budget of a scenario, saved at once (If-Match the scenario's version). */
export const BudgetScenarioLinesInputSchema = z
  .object({ lines: z.array(BudgetScenarioLineInputSchema).max(2000) })
  .superRefine((input, ctx) => {
    const seen = new Set<string>();
    input.lines.forEach((l, i) => {
      const key = `${l.budget_head_id}|${l.department_id ?? ''}|${l.cost_centre_id ?? ''}`;
      if (seen.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: ['lines', i, 'budget_head_id'],
          message: 'This budget head already has a line for the same department and cost centre',
        });
      }
      seen.add(key);
    });
  });
export type BudgetScenarioLinesInput = z.input<typeof BudgetScenarioLinesInputSchema>;

export const BudgetScenarioSummarySchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  fiscal_year: z.number().int(),
  fiscal_year_label: z.string(),
  /** The scenario the year's budget is: one per fiscal year. */
  is_main: z.boolean(),
  based_on: RefSchema.nullable(),
  ratio: z.string(),
  total: z.string(),
  lines: z.number().int(),
  archived_at: z.string().nullable(),
  updated_at: z.string(),
  version: z.number().int(),
});
export type BudgetScenarioSummary = z.infer<typeof BudgetScenarioSummarySchema>;
export const BudgetScenariosSchema = z.object({ data: z.array(BudgetScenarioSummarySchema) });

export const BudgetScenarioLineSchema = z.object({
  id: z.string(),
  budget_head: HeadRefSchema,
  department: RefSchema.nullable(),
  cost_centre: RefSchema.nullable(),
  /** Null: spread equally. */
  distribution_method: RefSchema.nullable(),
  amount: z.string(),
  /** Twelve amounts in fiscal order (FISCAL_MONTHS) that add up to amount. */
  months: z.array(z.string()),
  notes: z.string().nullable(),
});
export type BudgetScenarioLine = z.infer<typeof BudgetScenarioLineSchema>;

export const BudgetScenarioSchema = BudgetScenarioSummarySchema.extend({
  notes: z.string().nullable(),
  /** Totals per month across all lines. */
  months: z.array(z.string()),
  budget_lines: z.array(BudgetScenarioLineSchema),
  /** The fiscal year's annual budget, if there is one, to compare with or load from. */
  annual_budget: z.object({ id: z.string(), status: z.string(), total: z.string() }).nullable(),
  created_at: z.string(),
  created_by: MemberRefSchema.nullable(),
});
export type BudgetScenario = z.infer<typeof BudgetScenarioSchema>;
