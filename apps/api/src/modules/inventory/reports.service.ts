import { Injectable } from '@nestjs/common';
import {
  AdjustmentReportQuerySchema,
  CountVarianceReportQuerySchema,
  LedgerReportQuerySchema,
  MovementReportQuerySchema,
  ValuationReportQuerySchema,
  type AdjustmentReason,
  type AdjustmentReport,
  type CountVarianceReport,
  type InTransitReport,
  type LedgerReport,
  type MovementReport,
  type StockMoveKind,
  type ValuationReport,
} from '@erp/contracts';
import { Decimal } from '@erp/db';
import type { z } from 'zod';
import { ProblemException } from '../../common/problem';
import { fieldInvalid, moneyText, quantityText, Records } from '../../common/records';
import { DatabaseService } from '../database/database.service';

// Inventory reports (Part 06 §6.6.3), read from the stock ledger, the balances and the posted
// stock documents. Periods are calendar days in UTC, both ends included; the last 30 days when
// none is given. Values need inventory.costs.view: valuation refuses without it, the other
// reports leave values out. Each report also renders as CSV (reports.export).

type LedgerQuery = z.output<typeof LedgerReportQuerySchema>;
type ValuationQuery = z.output<typeof ValuationReportQuerySchema>;
type MovementQuery = z.output<typeof MovementReportQuerySchema>;
type AdjustmentQuery = z.output<typeof AdjustmentReportQuerySchema>;
type VarianceQuery = z.output<typeof CountVarianceReportQuerySchema>;

const COSTS = 'inventory.costs.view';
const ZERO = new Decimal(0);
const DAY_MS = 86_400_000;
const refSelect = { id: true, code: true, name: true } as const;
const dayOf = (d: Date) => d.toISOString().slice(0, 10);

/** The period's first instant and the instant after its last day. */
function period(from: string | undefined, to: string | undefined) {
  const end = to ?? dayOf(new Date());
  const start = from ?? dayOf(new Date(Date.parse(`${end}T00:00:00Z`) - 29 * DAY_MS));
  if (start > end) throw fieldInvalid('from', 'The start cannot be after the end');
  return {
    from: start,
    to: end,
    gte: new Date(`${start}T00:00:00Z`),
    lt: new Date(Date.parse(`${end}T00:00:00Z`) + DAY_MS),
  };
}

/** CSV text: a header row, then the rows; fields quoted when they need it. */
export function toCsv(header: string[], rows: (string | number | null)[][]): string {
  const cell = (v: string | number | null) => {
    const s = v === null ? '' : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

@Injectable()
export class ReportsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly records: Records,
  ) {}

  /** One item's movements with the balance after each, from the opening balance of the period. */
  async ledger(query: LedgerQuery): Promise<LedgerReport> {
    const p = period(query.from, query.to);
    const item = await this.db.tx.item.findFirst({
      where: { id: query.item_id },
      include: { unit: { select: refSelect } },
    });
    if (!item) throw fieldInvalid('item_id', 'Choose an item');
    const warehouse = query.warehouse_id
      ? await this.db.tx.warehouse.findFirst({
          where: { id: query.warehouse_id },
          select: refSelect,
        })
      : null;
    if (query.warehouse_id && !warehouse) throw fieldInvalid('warehouse_id', 'Choose a warehouse');
    const where = { itemId: item.id, ...(warehouse ? { warehouseId: warehouse.id } : {}) };
    const opening = await this.db.tx.stockMove.aggregate({
      where: { ...where, movedAt: { lt: p.gte } },
      _sum: { quantity: true },
    });
    const moves = await this.db.tx.stockMove.findMany({
      where: { ...where, movedAt: { gte: p.gte, lt: p.lt } },
      include: { warehouse: { select: refSelect }, document: { select: { number: true } } },
      orderBy: [{ movedAt: 'asc' }, { id: 'asc' }],
      take: 20_000,
    });
    const costs = this.records.can(COSTS);
    let balance = new Decimal(opening._sum.quantity ?? 0);
    const start = balance;
    const rows = moves.map((m) => {
      balance = balance.plus(m.quantity);
      return {
        moved_at: m.movedAt.toISOString(),
        document_number: m.document.number,
        kind: m.kind as StockMoveKind,
        warehouse: m.warehouse,
        quantity: quantityText(m.quantity),
        balance: quantityText(balance),
        unit_cost: costs ? moneyText(m.unitCost) : null,
        reference: m.reference,
      };
    });
    return {
      item: { id: item.id, code: item.code, name: item.name },
      unit: item.unit,
      warehouse,
      from: p.from,
      to: p.to,
      opening: quantityText(start),
      closing: quantityText(balance),
      rows,
    };
  }

  /** Stock value now, by item, warehouse or category, largest first. Needs inventory.costs.view. */
  async valuation(query: ValuationQuery): Promise<ValuationReport> {
    if (!this.records.can(COSTS)) {
      throw new ProblemException(
        'permission_denied',
        'Valuation shows cost prices: it needs inventory.costs.view',
      );
    }
    const balances = await this.db.tx.stockBalance.findMany({
      where: {
        ...(query.warehouse_id ? { warehouseId: query.warehouse_id } : {}),
        ...(query.category_id ? { item: { categoryId: query.category_id } } : {}),
      },
      include: {
        item: { select: { ...refSelect, categoryId: true, unit: { select: refSelect } } },
        warehouse: { select: refSelect },
      },
    });
    const categories = new Map(
      (
        await this.db.tx.itemCategory.findMany({
          where: {
            id: { in: balances.flatMap((b) => (b.item.categoryId ? [b.item.categoryId] : [])) },
          },
          select: refSelect,
        })
      ).map((c) => [c.id, c]),
    );
    type Group = {
      key: { id: string; code: string; name: string } | null;
      unit: { id: string; code: string; name: string } | null;
      quantity: Decimal;
      value: Decimal;
    };
    const groups = new Map<string, Group>();
    for (const b of balances) {
      const value = new Decimal(b.quantity).times(b.averageCost);
      const key =
        query.group_by === 'item'
          ? { id: b.item.id, code: b.item.code, name: b.item.name }
          : query.group_by === 'warehouse'
            ? b.warehouse
            : b.item.categoryId
              ? (categories.get(b.item.categoryId) ?? null)
              : null;
      const id = key?.id ?? 'none';
      const g = groups.get(id) ?? {
        key,
        unit: query.group_by === 'item' ? b.item.unit : null,
        quantity: ZERO,
        value: ZERO,
      };
      g.quantity = g.quantity.plus(b.quantity);
      g.value = g.value.plus(value);
      groups.set(id, g);
    }
    const total = [...groups.values()].reduce((s, g) => s.plus(g.value), ZERO);
    const rows = [...groups.values()]
      .sort(
        (a, b) =>
          b.value.comparedTo(a.value) || (a.key?.code ?? '').localeCompare(b.key?.code ?? ''),
      )
      .map((g) => ({
        key: g.key,
        unit: g.unit,
        quantity: query.group_by === 'item' ? quantityText(g.quantity) : null,
        average_cost:
          query.group_by === 'item' && g.quantity.gt(0)
            ? moneyText(g.value.dividedBy(g.quantity).toDecimalPlaces(4))
            : null,
        value: moneyText(g.value.toDecimalPlaces(4))!,
        share_pct: total.isZero() ? '0.00' : g.value.dividedBy(total).times(100).toFixed(2),
      }));
    return { group_by: query.group_by, rows, total_value: moneyText(total.toDecimalPlaces(4))! };
  }

  /**
   * Fast, slow or non-moving, by how long ago an item was last issued (as of the period's end);
   * with what came in and went out during the period and what is on hand now.
   */
  async movement(query: MovementQuery): Promise<MovementReport> {
    if (query.fast_days > query.slow_days) {
      throw fieldInvalid('fast_days', 'Fast moving cannot reach further back than slow moving');
    }
    const p = period(query.from, query.to);
    const scope = query.warehouse_id ? { warehouseId: query.warehouse_id } : {};
    const [items, flows, issues, balances] = await Promise.all([
      this.db.tx.item.findMany({
        where: { archivedAt: null, type: { not: 'service' } },
        include: { unit: { select: refSelect } },
        orderBy: [{ code: 'asc' }],
      }),
      this.db.tx.stockMove.findMany({
        where: { ...scope, movedAt: { gte: p.gte, lt: p.lt } },
        select: { itemId: true, quantity: true },
      }),
      this.db.tx.stockMove.groupBy({
        by: ['itemId'],
        where: { ...scope, kind: 'issue', movedAt: { lt: p.lt } },
        _max: { movedAt: true },
      }),
      this.db.tx.stockBalance.groupBy({ by: ['itemId'], where: scope, _sum: { quantity: true } }),
    ]);
    const inOf = new Map<string, Decimal>();
    const outOf = new Map<string, Decimal>();
    for (const f of flows) {
      const q = new Decimal(f.quantity);
      const map = q.isPositive() ? inOf : outOf;
      map.set(f.itemId, (map.get(f.itemId) ?? ZERO).plus(q.abs()));
    }
    const lastIssue = new Map(issues.map((i) => [i.itemId, i._max.movedAt]));
    const onHand = new Map(balances.map((b) => [b.itemId, new Decimal(b._sum.quantity ?? 0)]));
    const counts = { fast: 0, slow: 0, non_moving: 0 };
    const rows = items
      .filter((i) => (onHand.get(i.id) ?? ZERO).gt(0) || inOf.has(i.id) || outOf.has(i.id))
      .map((i) => {
        const last = lastIssue.get(i.id) ?? null;
        const days = last
          ? Math.floor((p.lt.getTime() - DAY_MS - startOfDay(last)) / DAY_MS)
          : null;
        const cls =
          days === null
            ? 'non_moving'
            : days <= query.fast_days
              ? 'fast'
              : days <= query.slow_days
                ? 'slow'
                : 'non_moving';
        counts[cls]++;
        return {
          item: { id: i.id, code: i.code, name: i.name },
          unit: i.unit,
          quantity_in: quantityText(inOf.get(i.id) ?? ZERO),
          quantity_out: quantityText(outOf.get(i.id) ?? ZERO),
          on_hand: quantityText(onHand.get(i.id) ?? ZERO),
          last_issue: last ? dayOf(last) : null,
          days_since_issue: days,
          class: cls as 'fast' | 'slow' | 'non_moving',
        };
      });
    return { from: p.from, to: p.to, rows, counts };
  }

  /** Posted adjustments in the period, line by line and totalled by reason. */
  async adjustments(query: AdjustmentQuery): Promise<AdjustmentReport> {
    const p = period(query.from, query.to);
    const documents = await this.db.tx.stockDocument.findMany({
      where: {
        kind: 'adjustment',
        status: 'posted',
        postedAt: { gte: p.gte, lt: p.lt },
        ...(query.warehouse_id ? { warehouseId: query.warehouse_id } : {}),
        ...(query.reason ? { reason: query.reason } : {}),
      },
      include: {
        warehouse: { select: refSelect },
        lines: { include: { item: { select: refSelect } }, orderBy: [{ sortOrder: 'asc' }] },
      },
      orderBy: [{ postedAt: 'asc' }, { number: 'asc' }],
    });
    const costs = this.records.can(COSTS);
    const totals = new Map<
      AdjustmentReason,
      { documents: number; added: Decimal; removed: Decimal; value: Decimal }
    >();
    const rows = documents.flatMap((d) => {
      const reason = d.reason as AdjustmentReason;
      const t = totals.get(reason) ?? { documents: 0, added: ZERO, removed: ZERO, value: ZERO };
      t.documents++;
      const out = d.lines.map((l) => {
        const q = new Decimal(l.baseQuantity);
        const value = q.abs().times(l.unitCost ?? 0);
        if (q.isPositive()) t.added = t.added.plus(q);
        else t.removed = t.removed.plus(q.abs());
        t.value = t.value.plus(value);
        return {
          document_number: d.number,
          posted_at: d.postedAt!.toISOString(),
          reason,
          warehouse: d.warehouse,
          item: l.item,
          quantity: quantityText(q),
          value: costs ? moneyText(value.toDecimalPlaces(4)) : null,
        };
      });
      totals.set(reason, t);
      return out;
    });
    return {
      from: p.from,
      to: p.to,
      by_reason: [...totals.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([reason, t]) => ({
          reason,
          documents: t.documents,
          quantity_added: quantityText(t.added),
          quantity_removed: quantityText(t.removed),
          value: costs ? moneyText(t.value.toDecimalPlaces(4)) : null,
        })),
      rows,
    };
  }

  /** Transfers dispatched and not yet received: what is on the road, and for how long. */
  async inTransit(): Promise<InTransitReport> {
    const documents = await this.db.tx.stockDocument.findMany({
      where: { kind: 'transfer', status: 'dispatched' },
      include: {
        warehouse: { select: refSelect },
        lines: {
          include: { item: { select: { ...refSelect, unit: { select: refSelect } } } },
          orderBy: [{ sortOrder: 'asc' }],
        },
      },
      orderBy: [{ dispatchedAt: 'asc' }],
    });
    const destinations = new Map(
      (
        await this.db.tx.warehouse.findMany({
          where: {
            id: { in: documents.flatMap((d) => (d.toWarehouseId ? [d.toWarehouseId] : [])) },
          },
          select: refSelect,
        })
      ).map((w) => [w.id, w]),
    );
    const costs = this.records.can(COSTS);
    const today = Date.parse(`${dayOf(new Date())}T00:00:00Z`);
    let total = ZERO;
    const rows = documents.flatMap((d) =>
      d.lines.map((l) => {
        const value = new Decimal(l.baseQuantity).times(l.unitCost ?? 0);
        total = total.plus(value);
        return {
          document_number: d.number,
          dispatched_at: d.dispatchedAt!.toISOString(),
          days_in_transit: Math.max(0, Math.floor((today - startOfDay(d.dispatchedAt!)) / DAY_MS)),
          from_warehouse: d.warehouse,
          to_warehouse: destinations.get(d.toWarehouseId!)!,
          item: { id: l.item.id, code: l.item.code, name: l.item.name },
          unit: l.item.unit,
          quantity: quantityText(l.baseQuantity),
          value: costs ? moneyText(value.toDecimalPlaces(4)) : null,
        };
      }),
    );
    return { rows, total_value: costs ? moneyText(total.toDecimalPlaces(4)) : null };
  }

  /** What posted counts found different from what the system expected. */
  async countVariances(query: VarianceQuery): Promise<CountVarianceReport> {
    const p = period(query.from, query.to);
    const documents = await this.db.tx.stockDocument.findMany({
      where: {
        kind: 'count',
        status: 'posted',
        postedAt: { gte: p.gte, lt: p.lt },
        ...(query.warehouse_id ? { warehouseId: query.warehouse_id } : {}),
      },
      include: {
        warehouse: { select: refSelect },
        lines: {
          where: { countedQuantity: { not: null } },
          include: { item: { select: { ...refSelect, unit: { select: refSelect } } } },
          orderBy: [{ sortOrder: 'asc' }],
        },
      },
      orderBy: [{ postedAt: 'asc' }],
    });
    const costs = this.records.can(COSTS);
    let total = ZERO;
    const rows = documents.flatMap((d) =>
      d.lines
        .filter((l) => !new Decimal(l.countedQuantity!).eq(l.expectedQuantity ?? 0))
        .map((l) => {
          const variance = new Decimal(l.countedQuantity!).minus(l.expectedQuantity ?? 0);
          const value = variance.times(l.unitCost ?? 0);
          total = total.plus(value);
          return {
            document_number: d.number,
            posted_at: d.postedAt!.toISOString(),
            warehouse: d.warehouse,
            item: { id: l.item.id, code: l.item.code, name: l.item.name },
            unit: l.item.unit,
            expected: quantityText(new Decimal(l.expectedQuantity ?? 0)),
            counted: quantityText(l.countedQuantity!),
            variance: quantityText(variance),
            value: costs ? moneyText(value.toDecimalPlaces(4)) : null,
          };
        }),
    );
    return {
      from: p.from,
      to: p.to,
      rows,
      total_variance_value: costs ? moneyText(total.toDecimalPlaces(4)) : null,
    };
  }
}

function startOfDay(d: Date): number {
  return Date.parse(`${dayOf(d)}T00:00:00Z`);
}
