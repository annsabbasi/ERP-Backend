import { z } from 'zod';

// Budget setup (Part 06 §6.3 finance.budgets; departments and cost centres from Part 04 §4.7):
// departments with their head, cost centres, budget heads, the departments' yearly budget
// proposals (draft → submitted → approved, or returned for revision) and the annual budget,
// which totals the approved proposals and is approved once per fiscal year.

const Uuid = z.uuid();
const optionalUuid = Uuid.nullish().transform((v) => v ?? null);

function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));
}

/** A short code in capitals, unique in the company: HR, CC-100, SAL. */
export const CodeSchema = z
  .string()
  .trim()
  .min(1, 'Enter a code')
  .max(20)
  .regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/, 'Use letters, digits, dots, dashes or slashes')
  .transform((v) => v.toUpperCase());

const NameSchema = z.string().trim().min(1, 'Enter the name').max(120);

/** A fiscal year by the calendar year it starts in: 2026 is July 2026 – June 2027 ("2026-27"). */
export const FiscalYearSchema = z.coerce
  .number()
  .int()
  .min(2000, 'Use a year from 2000')
  .max(2100, 'Use a year up to 2100');

/** "2026-27" for 2026. */
export function fiscalYearLabel(year: number): string {
  return `${year}-${String((year + 1) % 100).padStart(2, '0')}`;
}

/** A positive amount as a decimal string, as money travels in this API (Part 11 §11.1). */
const AmountSchema = z
  .union([z.string().trim(), z.number()])
  .transform((v) => String(v))
  .refine((v) => /^\d{1,15}(\.\d{1,4})?$/.test(v) && Number(v) > 0, {
    message: 'Enter an amount above 0, with at most four decimals',
  });

const RefSchema = z.object({ id: z.string(), code: z.string(), name: z.string() });
export type Ref = z.infer<typeof RefSchema>;
const MemberRefSchema = z.object({ id: z.string(), name: z.string() });

/** Lists of master data: ?q= and ?archived=true (only archived) or not (only active). */
export const MasterListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  archived: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});
export type MasterListQuery = z.input<typeof MasterListQuerySchema>;

/** POST …/archive and …/restore of master data carry no body; this is the restore flag form. */
export const MasterArchiveSchema = z.object({ archived: z.boolean() });

// ─────────────────────────────── departments ───────────────────────────────

export const DepartmentInputSchema = z.object({
  code: CodeSchema,
  name: NameSchema,
  parent_id: optionalUuid,
  /** The head of the department: an active member, who submits its budget proposals. */
  head_membership_id: optionalUuid,
});
export type DepartmentInput = z.input<typeof DepartmentInputSchema>;

export const DepartmentSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  parent: RefSchema.nullable(),
  head: MemberRefSchema.nullable(),
  archived_at: z.string().nullable(),
  updated_at: z.string(),
  version: z.number().int(),
});
export type Department = z.infer<typeof DepartmentSchema>;
export const DepartmentsSchema = z.object({ data: z.array(DepartmentSchema) });

/** Active members, for choosing a department's head. */
export const MemberChoicesSchema = z.object({ data: z.array(MemberRefSchema) });
export type MemberChoices = z.infer<typeof MemberChoicesSchema>;

// ─────────────────────────────── cost centres ───────────────────────────────

export const CostCentreInputSchema = z.object({
  code: CodeSchema,
  name: NameSchema,
  department_id: optionalUuid,
});
export type CostCentreInput = z.input<typeof CostCentreInputSchema>;

export const CostCentreSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  department: RefSchema.nullable(),
  archived_at: z.string().nullable(),
  updated_at: z.string(),
  version: z.number().int(),
});
export type CostCentre = z.infer<typeof CostCentreSchema>;
export const CostCentresSchema = z.object({ data: z.array(CostCentreSchema) });

// ─────────────────────────────── budget heads ───────────────────────────────

export const BUDGET_HEAD_KINDS = ['expense', 'income', 'capital'] as const;
export type BudgetHeadKind = (typeof BUDGET_HEAD_KINDS)[number];

export const BudgetHeadInputSchema = z.object({
  code: CodeSchema,
  name: NameSchema,
  kind: z.enum(BUDGET_HEAD_KINDS),
  description: optionalText(500),
});
export type BudgetHeadInput = z.input<typeof BudgetHeadInputSchema>;

export const BudgetHeadSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  kind: z.enum(BUDGET_HEAD_KINDS),
  description: z.string().nullable(),
  archived_at: z.string().nullable(),
  updated_at: z.string(),
  version: z.number().int(),
});
export type BudgetHead = z.infer<typeof BudgetHeadSchema>;
export const BudgetHeadsSchema = z.object({ data: z.array(BudgetHeadSchema) });

// ─────────────────────────────── department budget proposals ───────────────────────────────

export const PROPOSAL_STATUSES = ['draft', 'submitted', 'approved', 'returned'] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

export const BudgetProposalLineInputSchema = z.object({
  id: Uuid.optional(),
  budget_head_id: Uuid,
  cost_centre_id: optionalUuid,
  amount: AmountSchema,
  justification: optionalText(500),
});

export const BudgetProposalInputSchema = z
  .object({
    fiscal_year: FiscalYearSchema,
    department_id: Uuid,
    title: optionalText(120),
    notes: optionalText(2000),
    lines: z.array(BudgetProposalLineInputSchema).max(200).default([]),
  })
  .superRefine((p, ctx) => {
    const ids = p.lines.map((l) => l.id).filter(Boolean);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['lines'], message: 'The same line is listed twice' });
    }
  });
export type BudgetProposalInput = z.input<typeof BudgetProposalInputSchema>;

/** Approve (remark optional) or return for revision (remark required). */
export const DecisionRequestSchema = z.object({ remark: optionalText(1000) });

export const BudgetProposalListQuerySchema = z.object({
  fiscal_year: FiscalYearSchema.optional(),
  department_id: Uuid.optional(),
  status: z.enum(PROPOSAL_STATUSES).optional(),
});
export type BudgetProposalListQuery = z.input<typeof BudgetProposalListQuerySchema>;

const HeadRefSchema = RefSchema.extend({ kind: z.enum(BUDGET_HEAD_KINDS) });

export const BudgetProposalSummarySchema = z.object({
  id: z.string(),
  fiscal_year: z.number().int(),
  fiscal_year_label: z.string(),
  department: RefSchema,
  title: z.string().nullable(),
  status: z.enum(PROPOSAL_STATUSES),
  total: z.string(),
  lines: z.number().int(),
  submitted_at: z.string().nullable(),
  updated_at: z.string(),
});
export type BudgetProposalSummary = z.infer<typeof BudgetProposalSummarySchema>;
export const BudgetProposalsSchema = z.object({ data: z.array(BudgetProposalSummarySchema) });

export const BudgetProposalSchema = BudgetProposalSummarySchema.extend({
  notes: z.string().nullable(),
  lines_detail: z.array(
    z.object({
      id: z.string(),
      budget_head: HeadRefSchema,
      cost_centre: RefSchema.nullable(),
      amount: z.string(),
      justification: z.string().nullable(),
    }),
  ),
  department_head: MemberRefSchema.nullable(),
  submitted_by: MemberRefSchema.nullable(),
  decided_at: z.string().nullable(),
  decided_by: MemberRefSchema.nullable(),
  decision_remark: z.string().nullable(),
  /** True once the year's annual budget is submitted or approved: nothing can change. */
  locked: z.boolean(),
  created_at: z.string(),
  created_by: MemberRefSchema.nullable(),
  version: z.number().int(),
});
export type BudgetProposal = z.infer<typeof BudgetProposalSchema>;

// ─────────────────────────────── annual budget ───────────────────────────────

export const ANNUAL_STATUSES = ['draft', 'submitted', 'approved'] as const;
export type AnnualStatus = (typeof ANNUAL_STATUSES)[number];

export const AnnualBudgetCreateSchema = z.object({
  fiscal_year: FiscalYearSchema,
  title: optionalText(120),
  notes: optionalText(2000),
});
export type AnnualBudgetCreate = z.input<typeof AnnualBudgetCreateSchema>;

export const AnnualBudgetSummarySchema = z.object({
  id: z.string(),
  fiscal_year: z.number().int(),
  fiscal_year_label: z.string(),
  title: z.string().nullable(),
  status: z.enum(ANNUAL_STATUSES),
  total: z.string(),
  approved_at: z.string().nullable(),
  updated_at: z.string(),
});
export type AnnualBudgetSummary = z.infer<typeof AnnualBudgetSummarySchema>;
export const AnnualBudgetsSchema = z.object({ data: z.array(AnnualBudgetSummarySchema) });

export const AnnualBudgetSchema = AnnualBudgetSummarySchema.extend({
  notes: z.string().nullable(),
  /** Approved proposals included, one per department. */
  departments: z.array(
    z.object({ department: RefSchema, proposal_id: z.string(), total: z.string() }),
  ),
  heads: z.array(z.object({ budget_head: HeadRefSchema, total: z.string() })),
  /** Proposals of the year that are not approved, so not included. */
  not_included: z.array(
    z.object({
      department: RefSchema,
      proposal_id: z.string(),
      status: z.enum(PROPOSAL_STATUSES),
      total: z.string(),
    }),
  ),
  submitted_at: z.string().nullable(),
  submitted_by: MemberRefSchema.nullable(),
  approved_by: MemberRefSchema.nullable(),
  remark: z.string().nullable(),
  version: z.number().int(),
});
export type AnnualBudget = z.infer<typeof AnnualBudgetSchema>;
