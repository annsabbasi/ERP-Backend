import { Injectable } from '@nestjs/common';
import {
  STOCK_DOCUMENT_PREFIX,
  type ItemType,
  type StockDocumentKind,
  type StockMoveKind,
} from '@erp/contracts';
import { Decimal, type Prisma } from '@erp/db';
import { ProblemException } from '../../common/problem';
import { fieldInvalid, quantityText, Records } from '../../common/records';
import { DatabaseService } from '../database/database.service';

// The stock ledger every inventory document posts through (Part 06 §6.6). Balances change in
// one SQL statement each, never read-then-write, so two people cannot take the same stock; a
// balance never goes below zero (CHECK). Stock comes in at its cost and moves the weighted
// average; it goes out at the average cost of that moment. Document numbers are taken one at a
// time from a counter row per series, so two documents never share a number.

export type StockItem = Prisma.ItemGetPayload<{
  include: { unit: true; units: { include: { unit: true } } };
}>;

/** A line resolved to the item's base unit. */
export type BaseLine = {
  item_id: string;
  /** The unit it was entered in (the base unit when none was given). */
  unit_id: string;
  factor: Decimal;
  /** As entered, with its sign. */
  quantity: string;
  /** In base units, with the entered sign. */
  base_quantity: Decimal;
  /** Per base unit, when one was entered. */
  unit_cost: Decimal | null;
};

const decimalsOf = (value: string) => (value.replace(/^-/, '').split('.')[1] ?? '').length;

@Injectable()
export class StockLedger {
  constructor(
    private readonly db: DatabaseService,
    private readonly records: Records,
  ) {}

  /** The next number of a document series: GR-000001, TR-000002 … */
  async number(kind: StockDocumentKind): Promise<string> {
    const { tenantId } = this.records.access();
    const series = STOCK_DOCUMENT_PREFIX[kind];
    const [row] = await this.db.tx.$queryRaw<{ last: number }[]>`
      INSERT INTO app.document_counters (tenant_id, series, last)
      VALUES (${tenantId}::uuid, ${series}, 1)
      ON CONFLICT (tenant_id, series) DO UPDATE SET last = app.document_counters.last + 1
      RETURNING last`;
    return `${series}-${String(row!.last).padStart(6, '0')}`;
  }

  async assertWarehouse(field: string, id: string): Promise<void> {
    const found = await this.db.tx.warehouse.findFirst({
      where: { id, archivedAt: null },
      select: { id: true },
    });
    if (!found) throw fieldInvalid(field, 'Choose a warehouse in use');
  }

  /** The lines' items with their base unit and other units. */
  async items(ids: string[]): Promise<Map<string, StockItem>> {
    const rows = await this.db.tx.item.findMany({
      where: { id: { in: [...new Set(ids)] } },
      include: { unit: true, units: { include: { unit: true } } },
    });
    return new Map(rows.map((r) => [r.id, r]));
  }

  /**
   * The lines in base units: each item in use, active and kept in stock; a line's unit is the
   * base unit or one set up on the item; quantities have no more decimals than their unit
   * allows, as entered and once converted; a cost per entered unit becomes a cost per base unit
   * (rounded to four decimals). Errors name `lines.N.field`.
   */
  resolve(
    lines: readonly {
      item_id: string;
      unit_id?: string | null;
      quantity: string;
      unit_cost?: string | null;
    }[],
    items: Map<string, StockItem>,
  ): BaseLine[] {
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
          `That is ${quantityText(base.abs())} ${item.unit.name}, which allows ${item.unit.decimals} decimal place(s)`,
        );
      }
      return {
        item_id: l.item_id,
        unit_id: unit.id,
        factor,
        quantity: l.quantity,
        base_quantity: base,
        unit_cost:
          l.unit_cost === undefined || l.unit_cost === null
            ? null
            : new Decimal(l.unit_cost).dividedBy(factor).toDecimalPlaces(4),
      };
    });
    if (errors.length) throw new ProblemException('validation_failed', undefined, { errors });
    return out as BaseLine[];
  }

  /** Stock in at a cost per base unit: on hand goes up, the average cost moves towards it. */
  async into(itemId: string, warehouseId: string, quantity: Decimal, cost: Decimal) {
    const { tenantId } = this.records.access();
    await this.db.tx.$executeRaw`
      INSERT INTO app.stock_balances (tenant_id, item_id, warehouse_id, quantity, average_cost, updated_at)
      VALUES (${tenantId}::uuid, ${itemId}::uuid, ${warehouseId}::uuid,
              ${quantity.toFixed()}::numeric, ${cost.toFixed()}::numeric, now())
      ON CONFLICT (tenant_id, item_id, warehouse_id) DO UPDATE SET
        average_cost = round((app.stock_balances.quantity * app.stock_balances.average_cost
                              + EXCLUDED.quantity * EXCLUDED.average_cost)
                             / (app.stock_balances.quantity + EXCLUDED.quantity), 4),
        quantity = app.stock_balances.quantity + EXCLUDED.quantity,
        updated_at = now()`;
  }

  /**
   * Stock out of a warehouse at its average cost, which is returned; refused (409, field
   * `field`, code insufficient_stock) when the warehouse holds less.
   */
  async outOf(
    item: StockItem,
    warehouseId: string,
    quantity: Decimal,
    field: string,
  ): Promise<Decimal> {
    const { tenantId } = this.records.access();
    const taken = await this.db.tx.$queryRaw<{ average_cost: Prisma.Decimal }[]>`
      UPDATE app.stock_balances SET quantity = quantity - ${quantity.toFixed()}::numeric, updated_at = now()
      WHERE tenant_id = ${tenantId}::uuid AND item_id = ${item.id}::uuid
        AND warehouse_id = ${warehouseId}::uuid AND quantity >= ${quantity.toFixed()}::numeric
      RETURNING average_cost`;
    if (taken.length) return new Decimal(taken[0]!.average_cost);
    const onHand = await this.onHand(item.id, warehouseId);
    throw new ProblemException('conflict', 'Not enough stock in this warehouse', {
      errors: [
        {
          field,
          message: `Only ${quantityText(onHand)} ${item.unit.name} on hand in this warehouse`,
          code: 'insufficient_stock',
        },
      ],
    });
  }

  async onHand(itemId: string, warehouseId: string): Promise<Decimal> {
    const balance = await this.db.tx.stockBalance.findFirst({ where: { itemId, warehouseId } });
    return balance ? new Decimal(balance.quantity) : new Decimal(0);
  }

  /** The average cost in a warehouse, or null when it never held the item. */
  async averageCost(itemId: string, warehouseId: string): Promise<Decimal | null> {
    const balance = await this.db.tx.stockBalance.findFirst({ where: { itemId, warehouseId } });
    return balance ? new Decimal(balance.averageCost) : null;
  }

  /** Creates a numbered stock document with its lines (quantities as entered, base, cost). */
  async document(
    header: {
      kind: StockDocumentKind;
      status: string;
      warehouseId: string;
      toWarehouseId?: string | null;
      reason?: string | null;
      countScope?: string | null;
      blind?: boolean;
      reference: string | null;
      note: string | null;
      value?: Decimal;
    },
    lines: {
      itemId: string;
      unitId: string;
      factor: Decimal;
      quantity: Decimal | string;
      baseQuantity: Decimal;
      unitCost: Decimal | null;
      expectedQuantity?: Decimal | null;
      note?: string | null;
    }[],
  ) {
    const { tenantId, membershipId } = this.records.access();
    const posted = header.status === 'posted';
    const document = await this.db.tx.stockDocument.create({
      data: {
        tenantId,
        kind: header.kind,
        number: await this.number(header.kind),
        status: header.status,
        warehouseId: header.warehouseId,
        toWarehouseId: header.toWarehouseId ?? null,
        reason: header.reason ?? null,
        countScope: header.countScope ?? null,
        blind: header.blind ?? false,
        reference: header.reference,
        note: header.note,
        value: (header.value ?? new Decimal(0)).toFixed(),
        postedAt: posted ? new Date() : null,
        postedBy: posted ? membershipId : null,
        createdBy: membershipId,
        updatedBy: membershipId,
      },
    });
    await this.lines(document.id, lines);
    return document;
  }

  /** Writes a document's lines (replacing none: callers delete first when they replace). */
  async lines(
    documentId: string,
    lines: {
      itemId: string;
      unitId: string;
      factor: Decimal;
      quantity: Decimal | string;
      baseQuantity: Decimal;
      unitCost: Decimal | null;
      expectedQuantity?: Decimal | null;
      note?: string | null;
    }[],
  ): Promise<void> {
    const { tenantId } = this.records.access();
    if (!lines.length) return;
    await this.db.tx.stockDocumentLine.createMany({
      data: lines.map((l, i) => ({
        tenantId,
        documentId,
        itemId: l.itemId,
        unitId: l.unitId,
        factor: l.factor.toFixed(),
        quantity: new Decimal(l.quantity).toFixed(),
        baseQuantity: l.baseQuantity.toFixed(),
        unitCost: l.unitCost?.toFixed() ?? null,
        expectedQuantity: l.expectedQuantity?.toFixed() ?? null,
        note: l.note ?? null,
        sortOrder: i,
      })),
    });
  }

  /** Writes ledger lines for a document (quantities signed: + in, − out). */
  async moves(
    documentId: string,
    rows: {
      kind: StockMoveKind;
      itemId: string;
      warehouseId: string;
      quantity: Decimal;
      unitCost: Decimal;
      reference: string | null;
      note: string | null;
    }[],
  ): Promise<void> {
    const { tenantId, membershipId } = this.records.access();
    if (!rows.length) return;
    await this.db.tx.stockMove.createMany({
      data: rows.map((r) => ({
        tenantId,
        documentId,
        kind: r.kind,
        itemId: r.itemId,
        warehouseId: r.warehouseId,
        quantity: r.quantity.toFixed(),
        unitCost: r.unitCost.toFixed(),
        reference: r.reference,
        note: r.note,
        createdBy: membershipId,
      })),
    });
  }
}
