import { Injectable } from '@nestjs/common';
import {
  ItemCategoryInputSchema,
  MasterListQuerySchema,
  StockIssueSchema,
  StockQuerySchema,
  StockReceiptSchema,
  UnitInputSchema,
  WarehouseInputSchema,
  type StockBalance,
  type StockMove,
  type StockMoveKind,
} from '@erp/contracts';
import { Decimal, Prisma } from '@erp/db';
import type { z } from 'zod';
import { assertIfMatch } from '../../common/etag';
import { ProblemException } from '../../common/problem';
import {
  assertId,
  fieldConflict,
  fieldInvalid,
  moneyText,
  quantityText,
  ref,
  Records,
} from '../../common/records';
import { DatabaseService } from '../database/database.service';
import { StockLedger } from './stock-ledger';

// Inventory (inventory.stock, Part 06 §6.6): units, item categories, warehouses, and stock
// receipts and issues at weighted average cost (items live in ItemsService). A line may be in
// another unit of the item; it is converted to the base unit, in which stock is kept and valued.
// Balances change in one SQL statement each (never read-then-write), so two cashiers cannot
// oversell the same stock, and a balance can never go below zero (CHECK). Inactive items are not
// received or issued. Costs are shown only with inventory.costs.view.

type ListQuery = z.output<typeof MasterListQuerySchema>;
type UnitInput = z.output<typeof UnitInputSchema>;
type CategoryInput = z.output<typeof ItemCategoryInputSchema>;
type WarehouseInput = z.output<typeof WarehouseInputSchema>;
type Receipt = z.output<typeof StockReceiptSchema>;
type Issue = z.output<typeof StockIssueSchema>;
type StockQuery = z.output<typeof StockQuerySchema>;

type Master = 'unit' | 'itemCategory' | 'warehouse';

const COSTS = 'inventory.costs.view';

function search(q: string | undefined) {
  return q
    ? {
        OR: [
          { code: { contains: q.toUpperCase() } },
          { name: { contains: q, mode: 'insensitive' as const } },
        ],
      }
    : {};
}

@Injectable()
export class InventoryService {
  constructor(
    private readonly db: DatabaseService,
    private readonly records: Records,
    private readonly ledger: StockLedger,
  ) {}

  // ───────────────────────────── units, categories, warehouses ─────────────────────────────

  async units(query: ListQuery) {
    const rows = await this.db.tx.unit.findMany({
      where: { AND: [{ archivedAt: query.archived ? { not: null } : null }, search(query.q)] },
      orderBy: [{ code: 'asc' }],
    });
    return { data: rows.map(toUnit) };
  }

  async saveUnit(id: string | null, ifMatch: string | undefined, input: UnitInput) {
    const row = await this.saveMaster('unit', id, ifMatch, input.code, {
      code: input.code,
      name: input.name,
      decimals: input.decimals,
    });
    return toUnit(row as Prisma.UnitGetPayload<object>);
  }

  async categories(query: ListQuery) {
    const rows = await this.db.tx.itemCategory.findMany({
      where: { AND: [{ archivedAt: query.archived ? { not: null } : null }, search(query.q)] },
      orderBy: [{ code: 'asc' }],
    });
    return { data: await this.toCategories(rows) };
  }

  async saveCategory(id: string | null, ifMatch: string | undefined, input: CategoryInput) {
    if (input.parent_id) {
      if (input.parent_id === id)
        throw fieldInvalid('parent_id', 'A category cannot be its own parent');
      await this.assertActive('itemCategory', 'parent_id', input.parent_id);
    }
    const row = await this.saveMaster('itemCategory', id, ifMatch, input.code, {
      code: input.code,
      name: input.name,
      parentId: input.parent_id,
    });
    return (await this.toCategories([row as Prisma.ItemCategoryGetPayload<object>]))[0]!;
  }

  async warehouses(query: ListQuery) {
    const rows = await this.db.tx.warehouse.findMany({
      where: { AND: [{ archivedAt: query.archived ? { not: null } : null }, search(query.q)] },
      orderBy: [{ code: 'asc' }],
    });
    return { data: await this.toWarehouses(rows) };
  }

  async saveWarehouse(id: string | null, ifMatch: string | undefined, input: WarehouseInput) {
    if (input.branch_id) {
      const branch = await this.db.tx.branch.findFirst({
        where: { id: input.branch_id, archivedAt: null },
        select: { id: true },
      });
      if (!branch) throw fieldInvalid('branch_id', 'Choose an active branch');
    }
    const row = await this.saveMaster('warehouse', id, ifMatch, input.code, {
      code: input.code,
      name: input.name,
      type: input.type,
      branchId: input.branch_id,
    });
    return (await this.toWarehouses([row as Prisma.WarehouseGetPayload<object>]))[0]!;
  }

  /** Archive (true) or restore (false) a unit, category or warehouse. */
  async archive(model: Master, id: string, ifMatch: string | undefined, archived: boolean) {
    assertId(id);
    const delegate = this.delegate(model);
    const current = await delegate.findUnique({ where: { id } });
    if (!current) throw new ProblemException('not_found');
    assertIfMatch(ifMatch, current.version);
    if (archived === (current.archivedAt !== null)) {
      throw new ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
    }
    await this.bump(model, id, current.version, { archivedAt: archived ? new Date() : null });
    await this.records.audit(
      `${model}.${archived ? 'archived' : 'restored'}`,
      model,
      id,
      null,
      null,
    );
    return delegate.findUniqueOrThrow({ where: { id } });
  }

  async archived(model: Master, id: string, ifMatch: string | undefined, archived: boolean) {
    const row = await this.archive(model, id, ifMatch, archived);
    switch (model) {
      case 'unit':
        return toUnit(row as Prisma.UnitGetPayload<object>);
      case 'itemCategory':
        return (await this.toCategories([row as Prisma.ItemCategoryGetPayload<object>]))[0]!;
      case 'warehouse':
        return (await this.toWarehouses([row as Prisma.WarehouseGetPayload<object>]))[0]!;
    }
  }

  // ───────────────────────────── stock ─────────────────────────────

  /** Goods receipt (GR): on hand goes up, the average cost moves towards the receipt's cost. */
  async receive(input: Receipt) {
    await this.ledger.assertWarehouse('warehouse_id', input.warehouse_id);
    const items = await this.ledger.items(input.lines.map((l) => l.item_id));
    const lines = this.ledger.resolve(input.lines, items);
    for (const l of lines) {
      await this.ledger.into(l.item_id, input.warehouse_id, l.base_quantity, l.unit_cost!);
    }
    const document = await this.ledger.document(
      {
        kind: 'receipt',
        status: 'posted',
        warehouseId: input.warehouse_id,
        reference: input.reference,
        note: input.note,
        value: valueOf(lines.map((l) => [l.base_quantity, l.unit_cost!])),
      },
      lines.map((l) => ({
        itemId: l.item_id,
        unitId: l.unit_id,
        factor: l.factor,
        quantity: l.quantity,
        baseQuantity: l.base_quantity,
        unitCost: l.unit_cost,
      })),
    );
    await this.ledger.moves(
      document.id,
      lines.map((l) => ({
        kind: 'receipt' as const,
        itemId: l.item_id,
        warehouseId: input.warehouse_id,
        quantity: l.base_quantity,
        unitCost: l.unit_cost!,
        reference: input.reference,
        note: input.note,
      })),
    );
    await this.records.audit('stock.received', 'stock_document', document.id, null, {
      number: document.number,
      warehouse_id: input.warehouse_id,
      lines: input.lines.length,
      reference: input.reference,
    });
    return {
      document_id: document.id,
      number: document.number,
      moves: await this.moves({}, document.id),
    };
  }

  /** Goods issue (GI) at the current average cost; refused when the warehouse holds less. */
  async issue(input: Issue) {
    await this.ledger.assertWarehouse('warehouse_id', input.warehouse_id);
    const items = await this.ledger.items(input.lines.map((l) => l.item_id));
    const lines = this.ledger.resolve(input.lines, items);
    const costs: Decimal[] = [];
    for (const [i, l] of lines.entries()) {
      costs.push(
        await this.ledger.outOf(
          items.get(l.item_id)!,
          input.warehouse_id,
          l.base_quantity,
          `lines.${i}.quantity`,
        ),
      );
    }
    const document = await this.ledger.document(
      {
        kind: 'issue',
        status: 'posted',
        warehouseId: input.warehouse_id,
        reference: input.reference,
        note: input.note,
        value: valueOf(lines.map((l, i) => [l.base_quantity, costs[i]!])),
      },
      lines.map((l, i) => ({
        itemId: l.item_id,
        unitId: l.unit_id,
        factor: l.factor,
        quantity: l.quantity,
        baseQuantity: l.base_quantity,
        unitCost: costs[i]!,
      })),
    );
    await this.ledger.moves(
      document.id,
      lines.map((l, i) => ({
        kind: 'issue' as const,
        itemId: l.item_id,
        warehouseId: input.warehouse_id,
        quantity: l.base_quantity.negated(),
        unitCost: costs[i]!,
        reference: input.reference,
        note: input.note,
      })),
    );
    await this.records.audit('stock.issued', 'stock_document', document.id, null, {
      number: document.number,
      warehouse_id: input.warehouse_id,
      lines: input.lines.length,
      reference: input.reference,
    });
    return {
      document_id: document.id,
      number: document.number,
      moves: await this.moves({}, document.id),
    };
  }

  async stock(query: StockQuery): Promise<{ data: StockBalance[] }> {
    const rows = await this.db.tx.stockBalance.findMany({
      where: {
        ...(query.warehouse_id ? { warehouseId: query.warehouse_id } : {}),
        ...(query.item_id ? { itemId: query.item_id } : {}),
      },
      include: {
        item: { select: { id: true, code: true, name: true, reorderLevel: true, unit: true } },
        warehouse: { select: { id: true, code: true, name: true } },
      },
      orderBy: [{ item: { code: 'asc' } }, { warehouse: { code: 'asc' } }],
      take: 2000,
    });
    const costs = this.records.can(COSTS);
    return {
      data: rows.map((b) => ({
        item: { id: b.item.id, code: b.item.code, name: b.item.name },
        warehouse: b.warehouse,
        unit: { id: b.item.unit.id, code: b.item.unit.code, name: b.item.unit.name },
        quantity: quantityText(b.quantity),
        average_cost: costs ? moneyText(b.averageCost) : null,
        value: costs ? moneyText(b.quantity.times(b.averageCost)) : null,
        below_reorder_level: b.item.reorderLevel !== null && b.quantity.lt(b.item.reorderLevel),
      })),
    };
  }

  /** The stock ledger, newest first. */
  async moves(query: StockQuery, documentId?: string): Promise<StockMove[]> {
    const rows = await this.db.tx.stockMove.findMany({
      where: {
        ...(documentId ? { documentId } : {}),
        ...(query.warehouse_id ? { warehouseId: query.warehouse_id } : {}),
        ...(query.item_id ? { itemId: query.item_id } : {}),
      },
      include: {
        item: { select: { id: true, code: true, name: true } },
        warehouse: { select: { id: true, code: true, name: true } },
        document: { select: { number: true } },
      },
      orderBy: [{ movedAt: 'desc' }, { id: 'desc' }],
      take: 500,
    });
    const costs = this.records.can(COSTS);
    const names = await this.records.memberNames(rows.map((r) => r.createdBy));
    return rows.map((m) => ({
      id: m.id,
      document_id: m.documentId,
      document_number: m.document.number,
      moved_at: m.movedAt.toISOString(),
      kind: m.kind as StockMoveKind,
      item: m.item,
      warehouse: m.warehouse,
      quantity: quantityText(m.quantity),
      unit_cost: costs ? moneyText(m.unitCost) : null,
      reference: m.reference,
      note: m.note,
      by: ref(m.createdBy, names),
    }));
  }

  // ───────────────────────────── helpers ─────────────────────────────

  private delegate(model: Master) {
    return this.db.tx[model] as unknown as {
      findUnique(
        args: object,
      ): Promise<{ id: string; version: number; archivedAt: Date | null; code: string } | null>;
      findUniqueOrThrow(args: object): Promise<unknown>;
      findFirst(args: object): Promise<{ id: string } | null>;
      create(args: object): Promise<unknown>;
      updateMany(args: object): Promise<{ count: number }>;
    };
  }

  /** Create (id null) or update a master record with a unique code, If-Match and audit. */
  private async saveMaster(
    model: Master,
    id: string | null,
    ifMatch: string | undefined,
    code: string,
    data: Record<string, unknown>,
  ): Promise<unknown> {
    const delegate = this.delegate(model);
    const { tenantId, membershipId } = this.records.access();
    const taken = await delegate.findFirst({
      where: { code, ...(id ? { id: { not: id } } : {}) },
      select: { id: true },
    });
    if (taken) throw fieldConflict('code', 'This code is already used');
    if (!id) {
      const row = (await delegate.create({
        data: { ...data, tenantId, createdBy: membershipId, updatedBy: membershipId },
      })) as { id: string };
      await this.records.audit(`${model}.created`, model, row.id, null, data);
      return row;
    }
    assertId(id);
    const current = await delegate.findUnique({ where: { id } });
    if (!current) throw new ProblemException('not_found');
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore it first');
    await this.bump(model, id, current.version, { ...data, updatedBy: membershipId });
    await this.records.audit(`${model}.updated`, model, id, null, data);
    return delegate.findUniqueOrThrow({ where: { id } });
  }

  private async bump(model: Master, id: string, version: number, data: Record<string, unknown>) {
    const { count } = await this.delegate(model).updateMany({
      where: { id, version },
      data: { ...data, version: { increment: 1 } },
    });
    if (count !== 1) {
      throw new ProblemException(
        'precondition_failed',
        'The record was changed by someone else; reload it',
      );
    }
  }

  private async assertActive(model: Master, field: string, id: string): Promise<void> {
    const found = await this.delegate(model).findFirst({
      where: { id, archivedAt: null },
      select: { id: true },
    });
    if (!found) throw fieldInvalid(field, 'Choose an active record');
  }

  private async toCategories(rows: Prisma.ItemCategoryGetPayload<object>[]) {
    const parentIds = rows.flatMap((r) => (r.parentId ? [r.parentId] : []));
    const parents = parentIds.length
      ? await this.db.tx.itemCategory.findMany({
          where: { id: { in: parentIds } },
          select: { id: true, code: true, name: true },
        })
      : [];
    const byId = new Map(parents.map((p) => [p.id, p]));
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      parent: r.parentId ? (byId.get(r.parentId) ?? null) : null,
      archived_at: r.archivedAt?.toISOString() ?? null,
      version: r.version,
    }));
  }

  private async toWarehouses(rows: Prisma.WarehouseGetPayload<object>[]) {
    const branchIds = rows.flatMap((r) => (r.branchId ? [r.branchId] : []));
    const branches = branchIds.length
      ? await this.db.tx.branch.findMany({
          where: { id: { in: branchIds } },
          select: { id: true, code: true, name: true },
        })
      : [];
    const byId = new Map(branches.map((b) => [b.id, b]));
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      type: r.type as 'warehouse' | 'store' | 'kitchen' | 'shop',
      branch: r.branchId ? (byId.get(r.branchId) ?? null) : null,
      archived_at: r.archivedAt?.toISOString() ?? null,
      version: r.version,
    }));
  }
}

function toUnit(r: Prisma.UnitGetPayload<object>) {
  return {
    id: r.id,
    code: r.code,
    name: r.name,
    decimals: r.decimals,
    archived_at: r.archivedAt?.toISOString() ?? null,
    version: r.version,
  };
}

/** Σ quantity × cost, the value of what moved. */
function valueOf(pairs: [Decimal, Decimal][]): Decimal {
  return pairs
    .reduce((sum, [q, c]) => sum.plus(q.abs().times(c)), new Decimal(0))
    .toDecimalPlaces(4);
}
