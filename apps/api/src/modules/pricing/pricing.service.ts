import { Injectable } from '@nestjs/common';
import {
  MasterListQuerySchema,
  PriceListInputSchema,
  PriceListItemsInputSchema,
  PriceQuoteQuerySchema,
  PriceUpdateSchema,
  SpecialPriceQuerySchema,
  SpecialPricesInputSchema,
  type PriceList,
  type PriceLine,
  type PriceQuote,
  type PriceRounding,
  type SpecialPrice,
} from '@erp/contracts';
import { Decimal, type Prisma } from '@erp/db';
import type { z } from 'zod';
import { assertIfMatch } from '../../common/etag';
import { ProblemException } from '../../common/problem';
import {
  assertId,
  fieldConflict,
  fieldInvalid,
  moneyText,
  quantityText,
  Records,
} from '../../common/records';
import { DatabaseService } from '../database/database.service';

// Price lists (sales.pricing, Part 06 §6.4.1). A list prices items per unit, from a quantity on
// and within dates when given; a derived list takes its base list's price times a factor,
// rounded, wherever it gives none itself. Customers may have special prices (a price, or a
// discount on the list price) and a list of their own (customer role, §6.2.1); otherwise the
// company's default list applies. The quote applies all of this for one line.

type ListQuery = z.output<typeof MasterListQuerySchema>;
type ListInput = z.output<typeof PriceListInputSchema>;
type ItemsInput = z.output<typeof PriceListItemsInputSchema>;
type UpdateInput = z.output<typeof PriceUpdateSchema>;
type SpecialQuery = z.output<typeof SpecialPriceQuerySchema>;
type SpecialInput = z.output<typeof SpecialPricesInputSchema>;
type QuoteQuery = z.output<typeof PriceQuoteQuerySchema>;
type ListRow = Prisma.PriceListGetPayload<object>;
type ItemWithUnits = Prisma.ItemGetPayload<{ include: { units: true } }>;

const refSelect = { id: true, code: true, name: true } as const;
const ZERO = new Decimal(0);
const day = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);
const toDate = (d: string | null) => (d ? new Date(`${d}T00:00:00Z`) : null);
const within = (from: Date | null, to: Date | null, on: string) =>
  (!from || day(from)! <= on) && (!to || day(to)! >= on);

/** Rounds to a multiple of the rounding (half up), or to four decimals when none. */
export function roundPrice(value: Decimal, rounding: PriceRounding): Decimal {
  if (rounding === 'none') return value.toDecimalPlaces(4);
  const step = new Decimal(rounding);
  return value.dividedBy(step).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).times(step);
}

@Injectable()
export class PricingService {
  constructor(
    private readonly db: DatabaseService,
    private readonly records: Records,
  ) {}

  // ───────────────────────────────── price lists ─────────────────────────────────

  async lists(query: ListQuery): Promise<{ data: PriceList[] }> {
    const rows = await this.db.tx.priceList.findMany({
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
      orderBy: [{ isDefault: 'desc' }, { code: 'asc' }],
      take: 500,
    });
    return { data: await this.toLists(rows) };
  }

  async list(id: string): Promise<PriceList> {
    return (await this.toLists([await this.listById(id)]))[0]!;
  }

  /** The company's first list becomes its default. */
  async createList(input: ListInput): Promise<PriceList> {
    const { tenantId, membershipId } = this.records.access();
    await this.checkCode(input.code, null);
    await this.checkBase(null, input.base_price_list_id);
    const hasDefault = await this.db.tx.priceList.count({
      where: { isDefault: true, archivedAt: null },
    });
    const row = await this.db.tx.priceList.create({
      data: {
        tenantId,
        ...this.fields(input),
        isDefault: hasDefault === 0,
        createdBy: membershipId,
        updatedBy: membershipId,
      },
    });
    await this.records.audit('price_list.created', 'price_list', row.id, null, { ...input });
    return this.list(row.id);
  }

  async updateList(id: string, ifMatch: string | undefined, input: ListInput) {
    const current = await this.listById(id);
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the price list first');
    await this.checkCode(input.code, id);
    if (input.base_price_list_id !== current.basePriceListId) {
      await this.checkBase(id, input.base_price_list_id);
    }
    await this.bump(current, this.fields(input));
    await this.records.audit(
      'price_list.updated',
      'price_list',
      id,
      { code: current.code },
      { ...input },
    );
    return this.list(id);
  }

  /** The default list cannot be archived; another must become default first. */
  async archiveList(id: string, ifMatch: string | undefined, archived: boolean) {
    const current = await this.listById(id);
    assertIfMatch(ifMatch, current.version);
    if (archived === (current.archivedAt !== null)) {
      throw new ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
    }
    if (archived && current.isDefault) {
      throw new ProblemException(
        'conflict',
        'This is the default price list; make another one default first',
      );
    }
    await this.bump(current, { archivedAt: archived ? new Date() : null });
    await this.records.audit(
      archived ? 'price_list.archived' : 'price_list.restored',
      'price_list',
      id,
      null,
      null,
    );
    return this.list(id);
  }

  async makeDefault(id: string, ifMatch: string | undefined): Promise<PriceList> {
    const current = await this.listById(id);
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the price list first');
    if (current.isDefault)
      throw new ProblemException('conflict', 'It is already the default price list');
    await this.db.tx.priceList.updateMany({
      where: { isDefault: true, id: { not: id } },
      data: { isDefault: false, version: { increment: 1 } },
    });
    await this.bump(current, { isDefault: true });
    await this.records.audit('price_list.made_default', 'price_list', id, null, null);
    return this.list(id);
  }

  async items(
    id: string,
  ): Promise<{ price_list: { id: string; code: string; name: string }; data: PriceLine[] }> {
    const list = await this.listById(id);
    const rows = await this.db.tx.priceListItem.findMany({
      where: { priceListId: id },
      include: { item: { select: refSelect }, unit: { select: refSelect } },
      orderBy: [{ item: { code: 'asc' } }, { minQuantity: 'asc' }, { validFrom: 'asc' }],
      take: 10000,
    });
    return {
      price_list: { id: list.id, code: list.code, name: list.name },
      data: rows.map((r) => ({
        id: r.id,
        item: r.item,
        unit: r.unit,
        min_quantity: quantityText(r.minQuantity),
        price: moneyText(r.price)!,
        valid_from: day(r.validFrom),
        valid_to: day(r.validTo),
      })),
    };
  }

  /** The list's own prices, replaced at once (If-Match the list). */
  async saveItems(id: string, ifMatch: string | undefined, input: ItemsInput) {
    const current = await this.listById(id);
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the price list first');
    const before = await this.db.tx.priceListItem.findMany({
      where: { priceListId: id },
      select: { itemId: true },
    });
    const units = await this.unitsFor(input.prices, new Set(before.map((b) => b.itemId)), 'prices');
    const { tenantId } = this.records.access();
    await this.bump(current, {});
    await this.db.tx.priceListItem.deleteMany({ where: { priceListId: id } });
    if (input.prices.length) {
      await this.db.tx.priceListItem.createMany({
        data: input.prices.map((p, i) => ({
          tenantId,
          priceListId: id,
          itemId: p.item_id,
          unitId: units[i]!,
          minQuantity: p.min_quantity,
          price: p.price,
          validFrom: toDate(p.valid_from),
          validTo: toDate(p.valid_to),
        })),
      });
    }
    await this.records.audit(
      'price_list.prices_saved',
      'price_list',
      id,
      { prices: before.length },
      {
        prices: input.prices.length,
      },
    );
    return this.items(id);
  }

  /** Raises or lowers the list's own prices by a percentage, rounded. */
  async updatePrices(id: string, ifMatch: string | undefined, input: UpdateInput) {
    const current = await this.listById(id);
    assertIfMatch(ifMatch, current.version);
    if (current.archivedAt) throw new ProblemException('conflict', 'Restore the price list first');
    const rows = await this.db.tx.priceListItem.findMany({
      where: {
        priceListId: id,
        ...(input.item_ids.length ? { itemId: { in: input.item_ids } } : {}),
        ...(input.category_id ? { item: { categoryId: input.category_id } } : {}),
      },
    });
    const factor = new Decimal(100).plus(input.change_pct).dividedBy(100);
    const rounding = input.rounding ?? (current.rounding as PriceRounding);
    for (const r of rows) {
      await this.db.tx.priceListItem.updateMany({
        where: { id: r.id },
        data: { price: roundPrice(new Decimal(r.price).times(factor), rounding).toFixed() },
      });
    }
    await this.bump(current, {});
    await this.records.audit('price_list.prices_updated', 'price_list', id, null, {
      ...input,
      updated: rows.length,
    });
    return { updated: rows.length, version: current.version + 1 };
  }

  // ───────────────────────────────── special prices ─────────────────────────────────

  async specialPrices(query: SpecialQuery): Promise<{ data: SpecialPrice[] }> {
    const rows = await this.db.tx.specialPrice.findMany({
      where: {
        ...(query.customer_id ? { partyId: query.customer_id } : {}),
        ...(query.item_id ? { itemId: query.item_id } : {}),
      },
      include: {
        party: { select: { id: true, name: true } },
        item: { select: refSelect },
        unit: { select: refSelect },
      },
      orderBy: [{ party: { name: 'asc' } }, { item: { code: 'asc' } }, { minQuantity: 'asc' }],
      take: 10000,
    });
    return {
      data: rows.map((r) => ({
        id: r.id,
        customer: r.party,
        item: r.item,
        unit: r.unit,
        min_quantity: quantityText(r.minQuantity),
        price: r.price === null ? null : moneyText(r.price),
        discount_pct: r.discountPct === null ? null : quantityText(r.discountPct),
        valid_from: day(r.validFrom),
        valid_to: day(r.validTo),
      })),
    };
  }

  /** Replaces a customer's special prices. The party must hold the customer role. */
  async saveSpecialPrices(customerId: string, input: SpecialInput) {
    assertId(customerId);
    const customer = await this.db.tx.party.findFirst({
      where: { id: customerId, roles: { some: { role: 'customer' } } },
      select: { id: true, archivedAt: true },
    });
    if (!customer) throw new ProblemException('not_found');
    if (customer.archivedAt) throw new ProblemException('conflict', 'Restore the customer first');
    const before = await this.db.tx.specialPrice.findMany({
      where: { partyId: customerId },
      select: { itemId: true },
    });
    const units = await this.unitsFor(input.prices, new Set(before.map((b) => b.itemId)), 'prices');
    const { tenantId } = this.records.access();
    await this.db.tx.specialPrice.deleteMany({ where: { partyId: customerId } });
    if (input.prices.length) {
      await this.db.tx.specialPrice.createMany({
        data: input.prices.map((p, i) => ({
          tenantId,
          partyId: customerId,
          itemId: p.item_id,
          unitId: units[i]!,
          minQuantity: p.min_quantity,
          price: p.price,
          discountPct: p.discount_pct,
          validFrom: toDate(p.valid_from),
          validTo: toDate(p.valid_to),
        })),
      });
    }
    await this.records.audit(
      'customer.special_prices_saved',
      'party',
      customerId,
      { prices: before.length },
      {
        prices: input.prices.length,
      },
    );
    return this.specialPrices({ customer_id: customerId });
  }

  // ───────────────────────────────── the quote ─────────────────────────────────

  /**
   * One line priced: the customer's special price first; else the list (the one asked for, the
   * customer's, or the default) at the best quantity break valid that day, or its base list's
   * price times its factor; then the special price's discount or the customer's discount.
   */
  async quote(query: QuoteQuery): Promise<PriceQuote> {
    const on = query.date ?? new Date().toISOString().slice(0, 10);
    const item = await this.db.tx.item.findFirst({
      where: { id: query.item_id, archivedAt: null },
      include: { units: true },
    });
    if (!item) throw fieldInvalid('item_id', 'Choose an item in use');
    const unitId = query.unit_id ?? item.unitId;
    const factor = this.factorOf(item, unitId);
    if (!factor) throw fieldInvalid('unit_id', 'This unit is not set up for the item');
    const quantity = new Decimal(query.quantity);

    let profile: { priceListId: string | null; discountPct: Prisma.Decimal | null } | null = null;
    if (query.customer_id) {
      const party = await this.db.tx.party.findFirst({
        where: { id: query.customer_id, roles: { some: { role: 'customer' } } },
        include: { customerProfile: true },
      });
      if (!party) throw fieldInvalid('customer_id', 'Choose a customer');
      profile = party.customerProfile;
    }

    const list = await this.listFor(query.price_list_id ?? null, profile?.priceListId ?? null, on);
    const special = query.customer_id
      ? await this.bestEntry(
          await this.db.tx.specialPrice.findMany({
            where: { partyId: query.customer_id, itemId: item.id },
          }),
          item,
          unitId,
          factor,
          quantity,
          on,
        )
      : null;

    let source: PriceQuote['source'] = 'none';
    let listPrice: Decimal | null = null;
    let discount = new Decimal(profile?.discountPct ?? 0);
    if (special && special.entry.price !== null) {
      source = 'special_price';
      listPrice = new Decimal(special.entry.price).times(special.scale);
      discount = ZERO;
    } else {
      const priced = list
        ? await this.priceFrom(list, item, unitId, factor, quantity, on, 0)
        : null;
      if (priced) {
        listPrice = priced.price;
        source = priced.derived ? 'base_price_list' : 'price_list';
      }
      if (special && special.entry.discountPct !== null) {
        discount = new Decimal(special.entry.discountPct);
        if (listPrice) source = 'special_price';
      }
    }
    const unitPrice = listPrice
      ? listPrice.times(new Decimal(100).minus(discount)).dividedBy(100).toDecimalPlaces(4)
      : null;
    const unit = await this.db.tx.unit.findUniqueOrThrow({
      where: { id: unitId },
      select: refSelect,
    });
    return {
      item: { id: item.id, code: item.code, name: item.name },
      unit,
      quantity: quantityText(quantity),
      price_list: list ? { id: list.id, code: list.code, name: list.name } : null,
      source,
      list_price: listPrice ? moneyText(listPrice.toDecimalPlaces(4)) : null,
      discount_pct: quantityText(discount),
      unit_price: unitPrice ? moneyText(unitPrice) : null,
      line_total: unitPrice ? moneyText(unitPrice.times(quantity).toDecimalPlaces(4)) : null,
      prices_include_tax: list?.pricesIncludeTax ?? false,
      currency: list?.currency ?? null,
    };
  }

  // ───────────────────────────────── helpers ─────────────────────────────────

  private async listById(id: string): Promise<ListRow> {
    assertId(id);
    const row = await this.db.tx.priceList.findUnique({ where: { id } });
    if (!row) throw new ProblemException('not_found');
    return row;
  }

  private fields(input: ListInput) {
    return {
      code: input.code,
      name: input.name,
      currency: input.currency,
      basePriceListId: input.base_price_list_id,
      factor: input.factor,
      rounding: input.rounding,
      pricesIncludeTax: input.prices_include_tax,
      validFrom: toDate(input.valid_from),
      validTo: toDate(input.valid_to),
      description: input.description,
    };
  }

  private async bump(current: ListRow, data: Prisma.PriceListUncheckedUpdateManyInput) {
    const { count } = await this.db.tx.priceList.updateMany({
      where: { id: current.id, version: current.version },
      data: { ...data, updatedBy: this.records.access().membershipId, version: { increment: 1 } },
    });
    if (count !== 1) {
      throw new ProblemException(
        'precondition_failed',
        'The record was changed by someone else; reload it',
      );
    }
  }

  private async checkCode(code: string, exceptId: string | null) {
    const taken = await this.db.tx.priceList.findFirst({
      where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
      select: { id: true },
    });
    if (taken) throw fieldConflict('code', 'Another price list already uses this code');
  }

  /** A base list must be in use and must not lead back to this list. */
  private async checkBase(id: string | null, baseId: string | null) {
    if (!baseId) return;
    if (baseId === id) throw fieldInvalid('base_price_list_id', 'A list cannot be its own base');
    const all = await this.db.tx.priceList.findMany({
      select: { id: true, basePriceListId: true, archivedAt: true },
    });
    const byId = new Map(all.map((l) => [l.id, l]));
    const base = byId.get(baseId);
    if (!base || base.archivedAt)
      throw fieldInvalid('base_price_list_id', 'Choose a price list in use');
    for (let at: string | null = baseId, steps = 0; at && steps < 100; steps++) {
      if (at === id) throw fieldInvalid('base_price_list_id', 'That list is derived from this one');
      at = byId.get(at)?.basePriceListId ?? null;
    }
  }

  /** Base units in one of `unitId` for the item, or null when the unit is not set up. */
  private factorOf(item: ItemWithUnits, unitId: string): Decimal | null {
    if (unitId === item.unitId) return new Decimal(1);
    const conversion = item.units.find((u) => u.unitId === unitId);
    return conversion ? new Decimal(conversion.factor) : null;
  }

  /**
   * Each line's unit: the item's base unit or one set up on it; items in use (or already
   * priced); and no two lines for the same item, unit, quantity and start date once the base
   * unit is filled in.
   */
  private async unitsFor(
    lines: readonly {
      item_id: string;
      unit_id: string | null;
      min_quantity: string;
      valid_from: string | null;
    }[],
    kept: Set<string>,
    field: string,
  ): Promise<string[]> {
    const items = await this.db.tx.item.findMany({
      where: { id: { in: [...new Set(lines.map((l) => l.item_id))] } },
      include: { units: true },
    });
    const byId = new Map(items.map((i) => [i.id, i]));
    const errors: { field: string; message: string }[] = [];
    const units = lines.map((l, i) => {
      const item = byId.get(l.item_id);
      if (!item || (item.archivedAt && !kept.has(item.id))) {
        errors.push({ field: `${field}.${i}.item_id`, message: 'Choose an item in use' });
        return '';
      }
      const unitId = l.unit_id ?? item.unitId;
      if (!this.factorOf(item, unitId)) {
        errors.push({
          field: `${field}.${i}.unit_id`,
          message: 'This unit is not set up for the item',
        });
      }
      return unitId;
    });
    const seen = new Set<string>();
    lines.forEach((l, i) => {
      const key = [
        l.item_id,
        units[i],
        new Decimal(l.min_quantity).toFixed(),
        l.valid_from ?? '',
      ].join('|');
      if (units[i] && seen.has(key)) {
        errors.push({
          field: `${field}.${i}.min_quantity`,
          message: 'The same item, unit, quantity and start date are priced twice',
        });
      }
      seen.add(key);
    });
    if (errors.length) throw new ProblemException('validation_failed', undefined, { errors });
    return units;
  }

  /** The list to price from: the one asked for, the customer's, else the default (in use that day). */
  private async listFor(asked: string | null, customers: string | null, on: string) {
    if (asked) {
      const list = await this.db.tx.priceList.findFirst({ where: { id: asked, archivedAt: null } });
      if (!list) throw fieldInvalid('price_list_id', 'Choose a price list in use');
      return list;
    }
    for (const where of [customers ? { id: customers } : null, { isDefault: true }]) {
      if (!where) continue;
      const list = await this.db.tx.priceList.findFirst({ where: { ...where, archivedAt: null } });
      if (list && within(list.validFrom, list.validTo, on)) return list;
    }
    return null;
  }

  /**
   * The entry for the quoted unit with the highest quantity break reached (latest start first);
   * else one for the base unit, scaled to the quoted unit.
   */
  private async bestEntry<
    E extends {
      unitId: string;
      minQuantity: Prisma.Decimal;
      validFrom: Date | null;
      validTo: Date | null;
    },
  >(
    entries: E[],
    item: ItemWithUnits,
    unitId: string,
    factor: Decimal,
    quantity: Decimal,
    on: string,
  ) {
    const valid = entries.filter((e) => within(e.validFrom, e.validTo, on));
    const pick = (unit: string, qty: Decimal) =>
      valid
        .filter((e) => e.unitId === unit && new Decimal(e.minQuantity).lte(qty))
        .sort(
          (a, b) =>
            new Decimal(b.minQuantity).comparedTo(a.minQuantity) ||
            (day(b.validFrom) ?? '').localeCompare(day(a.validFrom) ?? ''),
        )[0];
    const exact = pick(unitId, quantity);
    if (exact) return { entry: exact, scale: new Decimal(1) };
    if (unitId !== item.unitId) {
      const base = pick(item.unitId, quantity.times(factor));
      if (base) return { entry: base, scale: factor };
    }
    return null;
  }

  private async priceFrom(
    list: ListRow,
    item: ItemWithUnits,
    unitId: string,
    factor: Decimal,
    quantity: Decimal,
    on: string,
    depth: number,
  ): Promise<{ price: Decimal; derived: boolean } | null> {
    const own = await this.bestEntry(
      await this.db.tx.priceListItem.findMany({ where: { priceListId: list.id, itemId: item.id } }),
      item,
      unitId,
      factor,
      quantity,
      on,
    );
    if (own) return { price: new Decimal(own.entry.price).times(own.scale), derived: false };
    if (!list.basePriceListId || depth >= 5) return null;
    const base = await this.db.tx.priceList.findFirst({ where: { id: list.basePriceListId } });
    if (!base) return null;
    const priced = await this.priceFrom(base, item, unitId, factor, quantity, on, depth + 1);
    if (!priced) return null;
    return {
      price: roundPrice(priced.price.times(list.factor), list.rounding as PriceRounding),
      derived: true,
    };
  }

  private async toLists(rows: ListRow[]): Promise<PriceList[]> {
    const [counts, bases] = await Promise.all([
      rows.length
        ? this.db.tx.priceListItem.groupBy({
            by: ['priceListId'],
            where: { priceListId: { in: rows.map((r) => r.id) } },
            _count: { _all: true },
          })
        : [],
      this.db.tx.priceList.findMany({
        where: { id: { in: rows.flatMap((r) => (r.basePriceListId ? [r.basePriceListId] : [])) } },
        select: refSelect,
      }),
    ]);
    const countOf = new Map(counts.map((c) => [c.priceListId, c._count._all]));
    const baseOf = new Map(bases.map((b) => [b.id, b]));
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      currency: r.currency,
      base_price_list: r.basePriceListId ? (baseOf.get(r.basePriceListId) ?? null) : null,
      factor: quantityText(r.factor),
      rounding: r.rounding as PriceRounding,
      prices_include_tax: r.pricesIncludeTax,
      is_default: r.isDefault,
      valid_from: day(r.validFrom),
      valid_to: day(r.validTo),
      description: r.description,
      prices: countOf.get(r.id) ?? 0,
      archived_at: r.archivedAt?.toISOString() ?? null,
      updated_at: r.updatedAt.toISOString(),
      version: r.version,
    }));
  }
}
