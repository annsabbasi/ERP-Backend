import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { Prisma, PriceList } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ListQuery,
  TenantCrudOptions,
  TenantCrudService,
} from '../../../common/crud/tenant-crud.service';
import { assertOwned } from '../inventory-refs';
import { PriceListItemDto } from './price-lists.dto';

type Db = PrismaService | Prisma.TransactionClient;

export interface EffectivePrice {
  price: Prisma.Decimal | null;
  isManual: boolean;
  derived: boolean;
  currencyId: string | null;
}

export function roundPrice(
  value: Prisma.Decimal,
  method: string,
): Prisma.Decimal {
  switch (method) {
    case 'INTEGER':
      return value.toDecimalPlaces(0, Prisma.Decimal.ROUND_HALF_UP);
    case 'ONE_DECIMAL':
      return value.toDecimalPlaces(1, Prisma.Decimal.ROUND_HALF_UP);
    case 'TWO_DECIMALS':
      return value.toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
    default:
      return value;
  }
}

@Injectable()
export class PriceListsService extends TenantCrudService {
  protected readonly modelName = 'priceList';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Price list',
    orderBy: { code: 'asc' },
    searchFields: ['code', 'name'],
    uniqueBy: ['code'],
    filterableFields: ['isActive'],
    include: {
      basePriceList: { select: { id: true, code: true, name: true } },
    },
  };

  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async ensureDefault(companyId: string, db: Db = this.prisma) {
    const existing = await db.priceList.findFirst({
      where: { companyId, code: '01' },
    });
    if (existing) return existing;
    return db.priceList.upsert({
      where: { companyId_code: { companyId, code: '01' } },
      create: { companyId, code: '01', name: 'Price List 01' },
      update: {},
    });
  }

  async findAll(companyId: string, query: ListQuery = {}) {
    const cid = this.requireCompany(companyId);
    await this.ensureDefault(cid);
    const q: ListQuery = { ...query };
    if (q.active !== undefined && q.active !== '') q.isActive = q.active;
    delete q.active;
    return super.findAll(cid, q);
  }

  private async validate(
    companyId: string,
    dto: Record<string, unknown>,
    id?: string,
  ) {
    await assertOwned(
      this.prisma,
      'currency',
      companyId,
      dto.currencyId as string | null,
      'Currency',
    );
    const baseId = dto.basePriceListId as string | null | undefined;
    if (!baseId) return;
    if (id && baseId === id)
      throw new BadRequestException('A price list cannot be based on itself.');
    await assertOwned(
      this.prisma,
      'priceList',
      companyId,
      baseId,
      'Base price list',
    );
    if (!id) return;
    let cursor: string | null = baseId;
    const seen = new Set<string>();
    while (cursor) {
      if (cursor === id)
        throw new BadRequestException(
          'That base price list would create a loop of base lists.',
        );
      if (seen.has(cursor)) break;
      seen.add(cursor);
      const next: { basePriceListId: string | null } | null =
        await this.prisma.priceList.findFirst({
          where: { id: cursor, companyId },
          select: { basePriceListId: true },
        });
      cursor = next?.basePriceListId ?? null;
    }
  }

  async create(
    companyId: string,
    dto: Record<string, unknown>,
  ): Promise<PriceList> {
    const cid = this.requireCompany(companyId);
    await this.validate(cid, dto);
    return (await super.create(cid, dto)) as PriceList;
  }

  async update(
    companyId: string,
    id: string,
    dto: Record<string, unknown>,
  ): Promise<PriceList> {
    const cid = this.requireCompany(companyId);
    await this.findOne(cid, id);
    await this.validate(cid, dto, id);
    return (await super.update(cid, id, dto)) as PriceList;
  }

  async remove(companyId: string, id: string) {
    const cid = this.requireCompany(companyId);
    const row = (await this.findOne(cid, id)) as PriceList;
    const derived = await this.prisma.priceList.count({
      where: { companyId: cid, basePriceListId: id },
    });
    if (derived) {
      throw new ConflictException(
        `Price list ${row.code} cannot be deleted: ${derived} other price list(s) use it as their base. Deactivate it instead.`,
      );
    }
    return super.remove(cid, id);
  }

  async effectivePrices(
    companyId: string,
    itemIds: string[] | null,
    db: Db = this.prisma,
  ): Promise<Map<string, Map<string, EffectivePrice>>> {
    const lists = await db.priceList.findMany({ where: { companyId } });
    const rows = await db.priceListItem.findMany({
      where: {
        companyId,
        uomId: null,
        ...(itemIds ? { itemId: { in: itemIds } } : {}),
      },
    });
    const byList = new Map<string, Map<string, (typeof rows)[number]>>();
    for (const r of rows) {
      if (!byList.has(r.priceListId)) byList.set(r.priceListId, new Map());
      byList.get(r.priceListId)!.set(r.itemId, r);
    }
    const listById = new Map(lists.map((l) => [l.id, l]));
    const memo = new Map<string, EffectivePrice>();

    const compute = (
      listId: string,
      itemId: string,
      depth: number,
    ): EffectivePrice => {
      const key = `${listId}:${itemId}`;
      const cached = memo.get(key);
      if (cached) return cached;
      const list = listById.get(listId);
      const row = byList.get(listId)?.get(itemId);
      let result: EffectivePrice;
      if (list?.basePriceListId && depth < 20 && !(row && row.isManual)) {
        const base = compute(list.basePriceListId, itemId, depth + 1);
        result = {
          price:
            base.price === null
              ? null
              : roundPrice(base.price.mul(list.factor), list.roundingMethod),
          isManual: false,
          derived: true,
          currencyId: list.currencyId ?? base.currencyId,
        };
      } else {
        result = {
          price: row ? row.price : null,
          isManual: row?.isManual ?? false,
          derived: false,
          currencyId: row?.currencyId ?? list?.currencyId ?? null,
        };
      }
      memo.set(key, result);
      return result;
    };

    const ids = itemIds ?? [...new Set(rows.map((r) => r.itemId))];
    const out = new Map<string, Map<string, EffectivePrice>>();
    for (const l of lists) {
      const m = new Map<string, EffectivePrice>();
      for (const itemId of ids) m.set(itemId, compute(l.id, itemId, 0));
      out.set(l.id, m);
    }
    return out;
  }

  async listItems(
    companyId: string,
    id: string,
    query: { itemId?: string; q?: string },
  ) {
    const cid = this.requireCompany(companyId);
    const list = (await this.findOne(cid, id)) as PriceList;
    const items = await this.prisma.product.findMany({
      where: {
        companyId: cid,
        ...(query.itemId ? { id: query.itemId } : {}),
        ...(query.q
          ? {
              OR: [
                { itemCode: { contains: query.q, mode: 'insensitive' } },
                { name: { contains: query.q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      select: { id: true, itemCode: true, name: true },
      orderBy: { itemCode: 'asc' },
      take: 2000,
    });
    const prices = await this.effectivePrices(
      cid,
      items.map((i) => i.id),
    );
    const forList = prices.get(list.id) ?? new Map();
    return items.map((i) => {
      const p = forList.get(i.id) as EffectivePrice | undefined;
      return {
        itemId: i.id,
        itemCode: i.itemCode,
        itemName: i.name,
        priceListId: list.id,
        price: p?.price ?? null,
        isManual: p?.isManual ?? false,
        derived: p?.derived ?? false,
        currencyId: p?.currencyId ?? null,
      };
    });
  }

  async saveItems(
    companyId: string,
    id: string,
    items: PriceListItemDto[],
    db?: Prisma.TransactionClient,
  ) {
    const cid = this.requireCompany(companyId);
    const list: PriceList | null = await (
      db ?? this.prisma
    ).priceList.findFirst({
      where: { id, companyId: cid },
    });
    if (!list)
      throw new BadRequestException(
        `Price list ${id} does not exist in this company.`,
      );
    const run = async (tx: Prisma.TransactionClient) => {
      for (const it of items) {
        await assertOwned(tx, 'product', cid, it.itemId, 'Item');
        await assertOwned(
          tx,
          'unitOfMeasure',
          cid,
          it.uomId ?? null,
          'Unit of measure',
        );
        await assertOwned(
          tx,
          'currency',
          cid,
          it.currencyId ?? null,
          'Currency',
        );
        const isManual = it.isManual ?? true;
        const existing = await tx.priceListItem.findFirst({
          where: {
            companyId: cid,
            priceListId: id,
            itemId: it.itemId,
            uomId: it.uomId ?? null,
          },
        });
        const data = {
          price: it.price,
          isManual,
          currencyId: it.currencyId ?? list.currencyId ?? null,
        };
        if (existing) {
          await tx.priceListItem.update({ where: { id: existing.id }, data });
        } else {
          await tx.priceListItem.create({
            data: {
              ...data,
              companyId: cid,
              priceListId: id,
              itemId: it.itemId,
              uomId: it.uomId ?? null,
            },
          });
        }
        if (list.code === '01' && !it.uomId) {
          await tx.product.update({
            where: { id: it.itemId },
            data: { price: it.price },
          });
        }
      }
    };
    if (db) await run(db);
    else
      await this.prisma.$transaction(run, { timeout: 60000, maxWait: 10000 });
    return db
      ? null
      : this.listItems(
          cid,
          id,
          items.length === 1 ? { itemId: items[0].itemId } : {},
        );
  }
}
