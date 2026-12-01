import { Injectable } from '@nestjs/common';
import {
  BudgetScenarioCopySchema,
  BudgetScenarioInputSchema,
  BudgetScenarioLinesInputSchema,
  BudgetScenarioListQuerySchema,
  DistributionMethodInputSchema,
  fiscalYearLabel,
  LoadAnnualBudgetSchema,
  MasterListQuerySchema,
  percentOf,
  spreadOverMonths,
  sumDecimals,
  type BudgetHeadKind,
  type BudgetScenario,
  type BudgetScenarioSummary,
  type DistributionMethod,
} from '@erp/contracts';
import type { Prisma } from '@erp/db';
import type { z } from 'zod';
import { assertIfMatch } from '../../common/etag';
import { ProblemException } from '../../common/problem';
import {
  assertId,
  fieldConflict,
  fieldInvalid,
  moneyText,
  ref,
  Records,
} from '../../common/records';
import { DatabaseService } from '../database/database.service';

// Budget scenarios and distribution methods (finance.budgets, Part 06 §6.3.1). A scenario is one
// version of a fiscal year's budget — one of them per year is the main one — and its lines give
// a yearly amount per budget head, department and cost centre, spread over the twelve fiscal
// months by a distribution method (equally when the line has none). A scenario can be copied
// with a percentage ("next year = this year + 10%") or filled from the year's approved annual
// budget. Changing a method's percentages re-spreads every line that uses it.

type ListQuery = z.output<typeof MasterListQuerySchema>;
type MethodInput = z.output<typeof DistributionMethodInputSchema>;
type ScenarioQuery = z.output<typeof BudgetScenarioListQuerySchema>;
type ScenarioInput = z.output<typeof BudgetScenarioInputSchema>;
type CopyInput = z.output<typeof BudgetScenarioCopySchema>;
type LinesInput = z.output<typeof BudgetScenarioLinesInputSchema>;
type LoadInput = z.output<typeof LoadAnnualBudgetSchema>;
type LineRow = Prisma.BudgetScenarioLineGetPayload<object>;
type ScenarioRow = Prisma.BudgetScenarioGetPayload<object>;
type NewLine = {
  budgetHeadId: string;
  departmentId: string | null;
  costCentreId: string | null;
  distributionMethodId: string | null;
  amount: string;
  notes: string | null;
};

const decimals = (values: readonly Prisma.Decimal[]) => values.map((v) => moneyText(v)!);

@Injectable()
export class ScenariosService {
  constructor(
    private readonly db: DatabaseService,
    private readonly records: Records,
  ) {}

  // ───────────────────────────── distribution methods ─────────────────────────────

  async methods(query: ListQuery): Promise<{ data: DistributionMethod[] }> {
    const rows = await this.db.tx.budgetDistributionMethod.findMany({
      where: {
        archivedAt: query.archived ? { not: null } : null,
        ...(query.q
          ? {
              OR: [
                { code: { contains: query.q.toUpperCase() } },
                { name: { contains: query.q, mode: 'insensitive' as const } },
              ],
            }
          : {}),
      },
      orderBy: [{ code: 'asc' }],
      take: 500,
    });
    return { data: await this.toMethods(rows) };
  }

  async createMethod(input: MethodInput): Promise<DistributionMethod> {
    const { tenantId, membershipId } = this.records.access();
    await this.checkMethodCode(input.code, null);
    const row = await this.db.tx.budgetDistributionMethod.create({
      data: {
        tenantId,
        code: input.code,
        name: input.name,
        description: input.description,
        ratios: input.ratios,
        createdBy: membershipId,
        updatedBy: membershipId,
      },
    });
    await this.records.audit('distribution_method.created', 'distribution_method', row.id, null, {
      ...input,
    });
    return (await this.toMethods([row]))[0]!;
  }

  /** Saves the method; new percentages re-spread every line that uses it. */
  async updateMethod(id: string, ifMatch: string | undefined, input: MethodInput) {
    const current = await this.methodById(id);
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the method first');
    await this.checkMethodCode(input.code, id);
    await this.bumped(
      this.db.tx.budgetDistributionMethod.updateMany({
        where: { id, version: current.version },
        data: {
          code: input.code,
          name: input.name,
          description: input.description,
          ratios: input.ratios,
          updatedBy: this.records.access().membershipId,
          version: { increment: 1 },
        },
      }),
    );
    const before = decimals(current.ratios);
    if (before.join() !== input.ratios.map((r) => sumDecimals([r])).join()) {
      await this.respread(id, input.ratios);
    }
    await this.records.audit(
      'distribution_method.updated',
      'distribution_method',
      id,
      { code: current.code, name: current.name, ratios: before },
      { ...input },
    );
    return (
      await this.toMethods([
        await this.db.tx.budgetDistributionMethod.findUniqueOrThrow({ where: { id } }),
      ])
    )[0]!;
  }

  async archiveMethod(id: string, ifMatch: string | undefined, archived: boolean) {
    const current = await this.methodById(id);
    assertIfMatch(ifMatch, current.version);
    if (archived === (current.archivedAt !== null)) {
      throw new ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
    }
    await this.bumped(
      this.db.tx.budgetDistributionMethod.updateMany({
        where: { id, version: current.version },
        data: {
          archivedAt: archived ? new Date() : null,
          updatedBy: this.records.access().membershipId,
          version: { increment: 1 },
        },
      }),
    );
    await this.records.audit(
      archived ? 'distribution_method.archived' : 'distribution_method.restored',
      'distribution_method',
      id,
      null,
      null,
    );
    return (
      await this.toMethods([
        await this.db.tx.budgetDistributionMethod.findUniqueOrThrow({ where: { id } }),
      ])
    )[0]!;
  }

  // ─────────────────────────────────── scenarios ───────────────────────────────────

  async scenarios(query: ScenarioQuery): Promise<{ data: BudgetScenarioSummary[] }> {
    const rows = await this.db.tx.budgetScenario.findMany({
      where: {
        archivedAt: query.archived ? { not: null } : null,
        ...(query.fiscal_year ? { fiscalYear: query.fiscal_year } : {}),
      },
      orderBy: [{ fiscalYear: 'desc' }, { isMain: 'desc' }, { code: 'asc' }],
      include: { _count: { select: { lines: true } } },
      take: 500,
    });
    const based = await this.scenarioRefs(rows.map((r) => r.basedOnId));
    return { data: rows.map((r) => this.summary(r, r._count.lines, based)) };
  }

  async scenario(id: string): Promise<BudgetScenario> {
    return this.detail(await this.scenarioById(id));
  }

  /** The first scenario of a fiscal year becomes its main one. */
  async createScenario(input: ScenarioInput): Promise<BudgetScenario> {
    const { tenantId, membershipId } = this.records.access();
    await this.checkScenarioCode(input.code, null);
    const row = await this.db.tx.budgetScenario.create({
      data: {
        tenantId,
        code: input.code,
        name: input.name,
        fiscalYear: input.fiscal_year,
        notes: input.notes,
        isMain: !(await this.mainOf(input.fiscal_year)),
        createdBy: membershipId,
        updatedBy: membershipId,
      },
    });
    await this.records.audit('budget_scenario.created', 'budget_scenario', row.id, null, {
      ...input,
      is_main: row.isMain,
    });
    return this.detail(row);
  }

  async updateScenario(id: string, ifMatch: string | undefined, input: ScenarioInput) {
    const current = await this.scenarioById(id);
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the scenario first');
    await this.checkScenarioCode(input.code, id);
    if (input.fiscal_year !== current.fiscalYear) {
      const lines = await this.db.tx.budgetScenarioLine.count({ where: { scenarioId: id } });
      if (lines || current.isMain) {
        throw fieldInvalid(
          'fiscal_year',
          current.isMain
            ? 'The main scenario of a year stays in that year; copy it to another year instead'
            : 'A scenario with lines stays in its year; copy it to another year instead',
        );
      }
    }
    await this.bump(id, current.version, {
      code: input.code,
      name: input.name,
      fiscalYear: input.fiscal_year,
      notes: input.notes,
    });
    await this.records.audit(
      'budget_scenario.updated',
      'budget_scenario',
      id,
      { code: current.code, name: current.name, fiscal_year: current.fiscalYear },
      { ...input },
    );
    return this.scenario(id);
  }

  /** The main scenario of a year cannot be archived; another one must become main first. */
  async archiveScenario(id: string, ifMatch: string | undefined, archived: boolean) {
    const current = await this.scenarioById(id);
    assertIfMatch(ifMatch, current.version);
    if (archived === (current.archivedAt !== null)) {
      throw new ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
    }
    if (archived && current.isMain) {
      throw new ProblemException(
        'conflict',
        `This is the main scenario of ${fiscalYearLabel(current.fiscalYear)}; make another one main first`,
      );
    }
    await this.bump(id, current.version, { archivedAt: archived ? new Date() : null });
    await this.records.audit(
      archived ? 'budget_scenario.archived' : 'budget_scenario.restored',
      'budget_scenario',
      id,
      null,
      null,
    );
    return this.scenario(id);
  }

  /** Makes the scenario the year's main one; the previous main one stays as an alternative. */
  async makeMain(id: string, ifMatch: string | undefined): Promise<BudgetScenario> {
    const current = await this.scenarioById(id);
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the scenario first');
    if (current.isMain) throw new ProblemException('conflict', 'It is already the main scenario');
    const previous = await this.mainOf(current.fiscalYear);
    if (previous) {
      await this.db.tx.budgetScenario.updateMany({
        where: { id: previous.id },
        data: { isMain: false, version: { increment: 1 } },
      });
    }
    await this.bump(id, current.version, { isMain: true });
    await this.records.audit('budget_scenario.made_main', 'budget_scenario', id, null, {
      previous: previous?.id ?? null,
    });
    return this.scenario(id);
  }

  /** A new scenario from this one, every amount scaled by the percentage. */
  async copyScenario(id: string, input: CopyInput): Promise<BudgetScenario> {
    const source = await this.scenarioById(id);
    const { tenantId, membershipId } = this.records.access();
    await this.checkScenarioCode(input.code, null);
    const sourceLines = await this.db.tx.budgetScenarioLine.findMany({
      where: { scenarioId: id },
      orderBy: [{ sortOrder: 'asc' }],
    });
    const lines: NewLine[] = sourceLines
      .map((l) => ({
        budgetHeadId: l.budgetHeadId,
        departmentId: l.departmentId,
        costCentreId: l.costCentreId,
        distributionMethodId: l.distributionMethodId,
        amount: percentOf(moneyText(l.amount)!, input.ratio),
        notes: l.notes,
      }))
      .filter((l) => /[1-9]/.test(l.amount));
    const row = await this.db.tx.budgetScenario.create({
      data: {
        tenantId,
        code: input.code,
        name: input.name,
        fiscalYear: input.fiscal_year,
        basedOnId: source.id,
        ratio: input.ratio,
        isMain: !(await this.mainOf(input.fiscal_year)),
        notes: source.notes,
        createdBy: membershipId,
        updatedBy: membershipId,
      },
    });
    await this.writeLines(row.id, lines);
    await this.records.audit('budget_scenario.copied', 'budget_scenario', row.id, null, {
      ...input,
      from: source.id,
      lines: lines.length,
    });
    return this.scenario(row.id);
  }

  /** Saves the scenario's whole budget: its lines replace the ones it had. */
  async saveLines(id: string, ifMatch: string | undefined, input: LinesInput) {
    const current = await this.scenarioById(id);
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the scenario first');
    const before = await this.db.tx.budgetScenarioLine.findMany({ where: { scenarioId: id } });
    await this.checkLines(input, before);
    const lines: NewLine[] = input.lines.map((l) => ({
      budgetHeadId: l.budget_head_id,
      departmentId: l.department_id,
      costCentreId: l.cost_centre_id,
      distributionMethodId: l.distribution_method_id,
      amount: l.amount,
      notes: l.notes,
    }));
    await this.bump(id, current.version, {});
    await this.writeLines(id, lines);
    await this.records.audit(
      'budget_scenario.lines_saved',
      'budget_scenario',
      id,
      { lines: before.length, total: moneyText(current.total) },
      { lines: lines.length, total: sumDecimals(lines.map((l) => l.amount)) },
    );
    return this.scenario(id);
  }

  /** Fills the scenario from the year's approved annual budget: one line per department and head. */
  async loadAnnualBudget(id: string, ifMatch: string | undefined, input: LoadInput) {
    const current = await this.scenarioById(id);
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the scenario first');
    const year = fiscalYearLabel(current.fiscalYear);
    const annual = await this.db.tx.annualBudget.findFirst({
      where: { fiscalYear: current.fiscalYear },
    });
    if (annual?.status !== 'approved') {
      throw new ProblemException('conflict', `The annual budget for ${year} is not approved yet`);
    }
    if (input.distribution_method_id) {
      const method = await this.db.tx.budgetDistributionMethod.findFirst({
        where: { id: input.distribution_method_id, archivedAt: null },
        select: { id: true },
      });
      if (!method) throw fieldInvalid('distribution_method_id', 'Choose an active method');
    }
    const grouped = await this.db.tx.annualBudgetLine.groupBy({
      by: ['departmentId', 'budgetHeadId'],
      where: { annualBudgetId: annual.id },
      _sum: { amount: true },
    });
    const lines: NewLine[] = grouped
      .filter((g) => g._sum.amount?.gt(0))
      .map((g) => ({
        budgetHeadId: g.budgetHeadId,
        departmentId: g.departmentId,
        costCentreId: null,
        distributionMethodId: input.distribution_method_id,
        amount: moneyText(g._sum.amount!)!,
        notes: null,
      }));
    await this.bump(id, current.version, {});
    await this.writeLines(id, lines);
    await this.records.audit('budget_scenario.loaded_annual_budget', 'budget_scenario', id, null, {
      annual_budget: annual.id,
      lines: lines.length,
    });
    return this.scenario(id);
  }

  // ───────────────────────────────────── helpers ─────────────────────────────────────

  private async methodById(id: string) {
    assertId(id);
    const row = await this.db.tx.budgetDistributionMethod.findUnique({ where: { id } });
    if (!row) throw new ProblemException('not_found');
    return row;
  }

  private async scenarioById(id: string): Promise<ScenarioRow> {
    assertId(id);
    const row = await this.db.tx.budgetScenario.findUnique({ where: { id } });
    if (!row) throw new ProblemException('not_found');
    return row;
  }

  private mainOf(fiscalYear: number) {
    return this.db.tx.budgetScenario.findFirst({
      where: { fiscalYear, isMain: true, archivedAt: null },
      select: { id: true },
    });
  }

  private async bump(
    id: string,
    version: number,
    data: Prisma.BudgetScenarioUncheckedUpdateManyInput,
  ) {
    await this.bumped(
      this.db.tx.budgetScenario.updateMany({
        where: { id, version },
        data: { ...data, updatedBy: this.records.access().membershipId, version: { increment: 1 } },
      }),
    );
  }

  private async bumped(write: Promise<{ count: number }>): Promise<void> {
    if ((await write).count !== 1) {
      throw new ProblemException(
        'precondition_failed',
        'The record was changed by someone else; reload it',
      );
    }
  }

  private async checkMethodCode(code: string, exceptId: string | null) {
    const taken = await this.db.tx.budgetDistributionMethod.findFirst({
      where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
      select: { id: true },
    });
    if (taken) throw fieldConflict('code', 'Another distribution method already uses this code');
  }

  private async checkScenarioCode(code: string, exceptId: string | null) {
    const taken = await this.db.tx.budgetScenario.findFirst({
      where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
      select: { id: true },
    });
    if (taken) throw fieldConflict('code', 'Another scenario already uses this code');
  }

  /**
   * Every head, department, cost centre and method must exist; archived ones only where the
   * scenario already used them (its budget stays as it was until someone changes that line).
   */
  private async checkLines(input: LinesInput, before: LineRow[]): Promise<void> {
    const used = {
      heads: new Set(before.map((l) => l.budgetHeadId)),
      departments: new Set(before.map((l) => l.departmentId)),
      centres: new Set(before.map((l) => l.costCentreId)),
      methods: new Set(before.map((l) => l.distributionMethodId)),
    };
    const ids = <K extends keyof LinesInput['lines'][number]>(key: K) => [
      ...new Set(input.lines.flatMap((l) => (l[key] ? [l[key] as string] : []))),
    ];
    const lookup = async (
      rows: Promise<{ id: string; archivedAt: Date | null }[]>,
    ): Promise<Map<string, boolean>> =>
      new Map((await rows).map((r) => [r.id, r.archivedAt === null]));
    const select = { id: true, archivedAt: true } as const;
    const [heads, departments, centres, methods] = await Promise.all([
      lookup(
        this.db.tx.budgetHead.findMany({ where: { id: { in: ids('budget_head_id') } }, select }),
      ),
      lookup(
        this.db.tx.department.findMany({ where: { id: { in: ids('department_id') } }, select }),
      ),
      lookup(
        this.db.tx.costCentre.findMany({ where: { id: { in: ids('cost_centre_id') } }, select }),
      ),
      lookup(
        this.db.tx.budgetDistributionMethod.findMany({
          where: { id: { in: ids('distribution_method_id') } },
          select,
        }),
      ),
    ]);
    const usable = (found: Map<string, boolean>, kept: Set<string | null>, id: string | null) =>
      !id || found.get(id) === true || (found.has(id) && kept.has(id));
    const errors = input.lines.flatMap((l, i) => [
      ...(usable(heads, used.heads, l.budget_head_id)
        ? []
        : [{ field: `lines.${i}.budget_head_id`, message: 'Choose an active budget head' }]),
      ...(usable(departments, used.departments, l.department_id)
        ? []
        : [{ field: `lines.${i}.department_id`, message: 'Choose an active department' }]),
      ...(usable(centres, used.centres, l.cost_centre_id)
        ? []
        : [{ field: `lines.${i}.cost_centre_id`, message: 'Choose an active cost centre' }]),
      ...(usable(methods, used.methods, l.distribution_method_id)
        ? []
        : [
            {
              field: `lines.${i}.distribution_method_id`,
              message: 'Choose an active distribution method',
            },
          ]),
    ]);
    if (errors.length) throw new ProblemException('validation_failed', undefined, { errors });
  }

  /** Replaces the scenario's lines, each spread over the months by its method, and its total. */
  private async writeLines(scenarioId: string, lines: NewLine[]): Promise<void> {
    const { tenantId } = this.records.access();
    const methodIds = [
      ...new Set(lines.flatMap((l) => (l.distributionMethodId ? [l.distributionMethodId] : []))),
    ];
    const methods = methodIds.length
      ? await this.db.tx.budgetDistributionMethod.findMany({ where: { id: { in: methodIds } } })
      : [];
    const ratiosOf = new Map(methods.map((m) => [m.id, decimals(m.ratios)]));
    await this.db.tx.budgetScenarioLine.deleteMany({ where: { scenarioId } });
    if (lines.length) {
      await this.db.tx.budgetScenarioLine.createMany({
        data: lines.map((l, i) => ({
          tenantId,
          scenarioId,
          budgetHeadId: l.budgetHeadId,
          departmentId: l.departmentId,
          costCentreId: l.costCentreId,
          distributionMethodId: l.distributionMethodId,
          amount: l.amount,
          months: spreadOverMonths(
            l.amount,
            l.distributionMethodId ? (ratiosOf.get(l.distributionMethodId) ?? null) : null,
          ),
          notes: l.notes,
          sortOrder: i,
        })),
      });
    }
    await this.db.tx.budgetScenario.updateMany({
      where: { id: scenarioId },
      data: { total: sumDecimals(lines.map((l) => l.amount)) },
    });
  }

  /** New percentages: every line using the method is spread again; its scenarios move on a version. */
  private async respread(methodId: string, ratios: string[]): Promise<void> {
    const lines = await this.db.tx.budgetScenarioLine.findMany({
      where: { distributionMethodId: methodId },
      select: { id: true, amount: true, scenarioId: true },
    });
    for (const l of lines) {
      await this.db.tx.budgetScenarioLine.updateMany({
        where: { id: l.id },
        data: { months: spreadOverMonths(moneyText(l.amount)!, ratios) },
      });
    }
    const scenarioIds = [...new Set(lines.map((l) => l.scenarioId))];
    if (scenarioIds.length) {
      await this.db.tx.budgetScenario.updateMany({
        where: { id: { in: scenarioIds } },
        data: { version: { increment: 1 } },
      });
    }
  }

  private async toMethods(
    rows: Prisma.BudgetDistributionMethodGetPayload<object>[],
  ): Promise<DistributionMethod[]> {
    const counts = rows.length
      ? await this.db.tx.budgetScenarioLine.groupBy({
          by: ['distributionMethodId'],
          where: { distributionMethodId: { in: rows.map((r) => r.id) } },
          _count: { _all: true },
        })
      : [];
    const usedBy = new Map(counts.map((c) => [c.distributionMethodId, c._count._all]));
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      description: r.description,
      ratios: decimals(r.ratios),
      used_by: usedBy.get(r.id) ?? 0,
      archived_at: r.archivedAt?.toISOString() ?? null,
      updated_at: r.updatedAt.toISOString(),
      version: r.version,
    }));
  }

  private async scenarioRefs(ids: readonly (string | null)[]) {
    const wanted = [...new Set(ids.filter((v): v is string => Boolean(v)))];
    const rows = wanted.length
      ? await this.db.tx.budgetScenario.findMany({
          where: { id: { in: wanted } },
          select: { id: true, code: true, name: true },
        })
      : [];
    return new Map(rows.map((r) => [r.id, r]));
  }

  private summary(
    r: ScenarioRow,
    lines: number,
    based: Map<string, { id: string; code: string; name: string }>,
  ): BudgetScenarioSummary {
    return {
      id: r.id,
      code: r.code,
      name: r.name,
      fiscal_year: r.fiscalYear,
      fiscal_year_label: fiscalYearLabel(r.fiscalYear),
      is_main: r.isMain,
      based_on: r.basedOnId ? (based.get(r.basedOnId) ?? null) : null,
      ratio: moneyText(r.ratio)!,
      total: moneyText(r.total)!,
      lines,
      archived_at: r.archivedAt?.toISOString() ?? null,
      updated_at: r.updatedAt.toISOString(),
      version: r.version,
    };
  }

  private async detail(r: ScenarioRow): Promise<BudgetScenario> {
    const lines = await this.db.tx.budgetScenarioLine.findMany({
      where: { scenarioId: r.id },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      include: { budgetHead: { select: { id: true, code: true, name: true, kind: true } } },
    });
    const pick = <T extends { id: string }>(rows: T[]) => new Map(rows.map((x) => [x.id, x]));
    const idsOf = (key: 'departmentId' | 'costCentreId' | 'distributionMethodId') => [
      ...new Set(lines.flatMap((l) => (l[key] ? [l[key]!] : []))),
    ];
    const select = { id: true, code: true, name: true } as const;
    const [departments, centres, methods, based, annual] = await Promise.all([
      this.db.tx.department.findMany({ where: { id: { in: idsOf('departmentId') } }, select }),
      this.db.tx.costCentre.findMany({ where: { id: { in: idsOf('costCentreId') } }, select }),
      this.db.tx.budgetDistributionMethod.findMany({
        where: { id: { in: idsOf('distributionMethodId') } },
        select,
      }),
      this.scenarioRefs([r.basedOnId]),
      this.annualOf(r.fiscalYear),
    ]);
    const [byDepartment, byCentre, byMethod] = [pick(departments), pick(centres), pick(methods)];
    const months = decimalsByMonth(lines.map((l) => decimals(l.months)));
    const names = await this.records.memberNames([r.createdBy]);
    return {
      ...this.summary(r, lines.length, based),
      notes: r.notes,
      months,
      budget_lines: lines.map((l) => ({
        id: l.id,
        budget_head: { ...l.budgetHead, kind: l.budgetHead.kind as BudgetHeadKind },
        department: l.departmentId ? (byDepartment.get(l.departmentId) ?? null) : null,
        cost_centre: l.costCentreId ? (byCentre.get(l.costCentreId) ?? null) : null,
        distribution_method: l.distributionMethodId
          ? (byMethod.get(l.distributionMethodId) ?? null)
          : null,
        amount: moneyText(l.amount)!,
        months: decimals(l.months),
        notes: l.notes,
      })),
      annual_budget: annual,
      created_at: r.createdAt.toISOString(),
      created_by: ref(r.createdBy, names),
    };
  }

  /** The year's annual budget: its frozen total once approved, else its approved proposals so far. */
  private async annualOf(fiscalYear: number) {
    const annual = await this.db.tx.annualBudget.findFirst({ where: { fiscalYear } });
    if (!annual) return null;
    if (annual.status === 'approved') {
      return { id: annual.id, status: annual.status, total: moneyText(annual.total)! };
    }
    const live = await this.db.tx.budgetProposal.aggregate({
      where: { fiscalYear, status: 'approved' },
      _sum: { total: true },
    });
    return {
      id: annual.id,
      status: annual.status,
      total: live._sum.total ? moneyText(live._sum.total)! : '0.00',
    };
  }
}

/** Month-by-month totals of the lines' twelve months. */
function decimalsByMonth(lines: string[][]): string[] {
  return Array.from({ length: 12 }, (_, m) => sumDecimals(lines.map((l) => l[m] ?? '0')));
}
