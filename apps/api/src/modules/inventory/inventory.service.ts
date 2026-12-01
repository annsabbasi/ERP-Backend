import { Injectable } from '@nestjs/common';
import {
  ItemCategoryInputSchema,
  MasterListQuerySchema,
  StockIssueSchema,
  StockQuerySchema,
  StockReceiptSchema,
  UnitInputSchema,
  uuidv7,
  WarehouseInputSchema,
  type ItemType,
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
type StockItem = Prisma.ItemGetPayload<{
  include: { unit: true; units: { include: { unit: true } } };
}>;

const COSTS = 'inventory.costs.view';

const decimalsOf = (value: string) => (value.split('.')[1] ?? '').length;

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

  /** Goods in: on hand goes up, the average cost moves towards the receipt's cost. */
  async receive(input: Receipt) {
    const { tenantId, membershipId } = this.records.access();
    await this.assertActive('warehouse', 'warehouse_id', input.warehouse_id);
    const items = await this.stockItems(input.lines.map((l) => l.item_id));
    const lines = this.baseLines(input.lines, items);
    const documentId = uuidv7();
    for (const l of lines) {
      await this.db.tx.$executeRaw`
        INSERT INTO app.stock_balances (tenant_id, item_id, warehouse_id, quantity, average_cost, updated_at)
        VALUES (${tenantId}::uuid, ${l.item_id}::uuid, ${input.warehouse_id}::uuid,
                ${l.quantity}::numeric, ${l.unit_cost}::numeric, now())
        ON CONFLICT (tenant_id, item_id, warehouse_id) DO UPDATE SET
          average_cost = round((app.stock_balances.quantity * app.stock_balances.average_cost
                                + EXCLUDED.quantity * EXCLUDED.average_cost)
                               / (app.stock_balances.quantity + EXCLUDED.quantity), 4),
          quantity = app.stock_balances.quantity + EXCLUDED.quantity,
          updated_at = now()`;
    }
    await this.db.tx.stockMove.createMany({
      data: lines.map((l) => ({
        tenantId,
        documentId,
        kind: 'receipt',
        itemId: l.item_id,
        warehouseId: input.warehouse_id,
        quantity: l.quantity,
        unitCost: l.unit_cost,
        reference: input.reference,
        note: input.note,
        createdBy: membershipId,
      })),
    });
    await this.records.audit('stock.received', 'stock_document', documentId, null, {
      warehouse_id: input.warehouse_id,
      lines: input.lines.length,
      reference: input.reference,
    });
    return { document_id: documentId, moves: await this.moves({}, documentId) };
  }

  /** Goods out at the current average cost; refused when the warehouse holds less. */
  async issue(input: Issue) {
    const { tenantId, membershipId } = this.records.access();
    await this.assertActive('warehouse', 'warehouse_id', input.warehouse_id);
    const items = await this.stockItems(input.lines.map((l) => l.item_id));
    const lines = this.baseLines(input.lines, items);
    const documentId = uuidv7();
    const costs: Prisma.Decimal[] = [];
    for (const [i, l] of lines.entries()) {
      const taken = await this.db.tx.$queryRaw<{ average_cost: Prisma.Decimal }[]>`
        UPDATE app.stock_balances SET quantity = quantity - ${l.quantity}::numeric, updated_at = now()
        WHERE tenant_id = ${tenantId}::uuid AND item_id = ${l.item_id}::uuid
          AND warehouse_id = ${input.warehouse_id}::uuid AND quantity >= ${l.quantity}::numeric
        RETURNING average_cost`;
      if (!taken.length) {
        const [balance] = await this.db.tx.$queryRaw<{ quantity: Prisma.Decimal }[]>`
          SELECT quantity FROM app.stock_balances
          WHERE item_id = ${l.item_id}::uuid AND warehouse_id = ${input.warehouse_id}::uuid`;
        const onHand = balance ? quantityText(balance.quantity) : '0';
        const unit = items.get(l.item_id)!.unit.name;
        throw new ProblemException('conflict', 'Not enough stock in this warehouse', {
          errors: [
            {
              field: `lines.${i}.quantity`,
              message: `Only ${onHand} ${unit} on hand in this warehouse`,
              code: 'insufficient_stock',
            },
          ],
        });
      }
      costs.push(taken[0]!.average_cost);
    }
    await this.db.tx.stockMove.createMany({
      data: lines.map((l, i) => ({
        tenantId,
        documentId,
        kind: 'issue',
        itemId: l.item_id,
        warehouseId: input.warehouse_id,
        quantity: new Decimal(l.quantity).negated(),
        unitCost: costs[i]!,
        reference: input.reference,
        note: input.note,
        createdBy: membershipId,
      })),
    });
    await this.records.audit('stock.issued', 'stock_document', documentId, null, {
      warehouse_id: input.warehouse_id,
      lines: input.lines.length,
      reference: input.reference,
    });
    return { document_id: documentId, moves: await this.moves({}, documentId) };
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
      },
      orderBy: [{ movedAt: 'desc' }, { id: 'desc' }],
      take: 500,
    });
    const costs = this.records.can(COSTS);
    const names = await this.records.memberNames(rows.map((r) => r.createdBy));
    return rows.map((m) => ({
      id: m.id,
      document_id: m.documentId,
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

  /** The lines' items with their base unit and other units. */
  private async stockItems(ids: string[]) {
    const rows = await this.db.tx.item.findMany({
      where: { id: { in: [...new Set(ids)] } },
      include: { unit: true, units: { include: { unit: true } } },
    });
    return new Map(rows.map((r) => [r.id, r]));
  }

  /**
   * The lines in base units: each item in use, active and kept in stock; a line's unit is the
   * base unit or one set up on the item; quantities have no more decimals than their unit
   * allows, in the unit entered and once converted; a cost per entered unit becomes a cost per
   * base unit (rounded to four decimals).
   */
  private baseLines<L extends { item_id: string; unit_id: string | null; quantity: string }>(
    lines: readonly (L & { unit_cost?: string })[],
    items: Map<string, StockItem>,
  ): { item_id: string; quantity: string; unit_cost: string }[] {
    const errors: { field: string; message: string }[] = [];
    const out = lines.map((l, i) => {
      const item = items.get(l.item_id);
      const fail = (field: string, message: string) => {
        errors.push({ field: `lines.${i}.${field}`, message });
        return null;
      };
      if (!item || item.archivedAt) return fail('item_id', 'Choose an active item');
      if (item.status !== 'active') return fail('item_id', 'This item is inactive');
      if ((item.type as ItemType) === 'service') {
        return fail('item_id', 'Services are not kept in stock');
      }
      let unit = item.unit;
      let factor = new Decimal(1);
      if (l.unit_id && l.unit_id !== item.unitId) {
        const conversion = item.units.find((u) => u.unitId === l.unit_id);
        if (!conversion) return fail('unit_id', 'This unit is not set up for the item');
        unit = conversion.unit;
        factor = conversion.factor;
      }
      if (decimalsOf(l.quantity) > unit.decimals) {
        return fail('quantity', `${unit.name} allows ${unit.decimals} decimal place(s)`);
      }
      const base = new Decimal(l.quantity).times(factor);
      if (base.decimalPlaces() > item.unit.decimals) {
        return fail(
          'quantity',
          `That is ${quantityText(base)} ${item.unit.name}, which allows ${item.unit.decimals} decimal place(s)`,
        );
      }
      return {
        item_id: l.item_id,
        quantity: base.toFixed(),
        unit_cost:
          l.unit_cost === undefined
            ? '0'
            : new Decimal(l.unit_cost).dividedBy(factor).toDecimalPlaces(4).toFixed(),
      };
    });
    if (errors.length) throw new ProblemException('validation_failed', undefined, { errors });
    return out as { item_id: string; quantity: string; unit_cost: string }[];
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
