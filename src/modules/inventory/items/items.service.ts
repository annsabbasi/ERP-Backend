import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { BpCardType, Prisma, TaxCodeType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { STORAGE_ADAPTER } from '../../documents/storage/storage.module';
import type { ObjectStorageAdapter } from '../../documents/storage/storage.types';
import {
  assertAccounts,
  assertActive,
  assertOwned,
  toDecimal,
} from '../inventory-refs';
import { PriceListsService } from '../pricing/price-lists.service';
import {
  BarcodeRowDto,
  CreateItemDto,
  ItemWarehouseRowDto,
  UpdateItemDto,
} from './items.dto';

type Tx = Prisma.TransactionClient;

const EXTRA_FIELDS = [
  'warehouses',
  'priceListId',
  'unitPrice',
  'barcode',
] as const;

const ITEM_TYPES = ['ITEM', 'LABOR', 'TRAVEL', 'FIXED_ASSET'];

export interface ItemListQuery {
  q?: string;
  itemGroupId?: string;
  type?: string;
  active?: string;
  page?: string | number;
  pageSize?: string | number;
}

export interface UploadedItemFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Injectable()
export class ItemsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly priceLists: PriceListsService,
    private readonly config: ConfigService,
    @Inject(STORAGE_ADAPTER) private readonly storage: ObjectStorageAdapter,
  ) {}

  private requireCompany(companyId: string | null | undefined): string {
    if (!companyId) {
      throw new ForbiddenException(
        'This endpoint is company-scoped; choose the company you are administering first.',
      );
    }
    return companyId;
  }

  private async findItem(
    companyId: string,
    id: string,
    db: PrismaService | Tx = this.prisma,
  ) {
    const item = await db.product.findFirst({ where: { id, companyId } });
    if (!item) throw new NotFoundException(`Item ${id} not found`);
    return item;
  }

  async hasTransactions(
    companyId: string,
    itemId: string,
    db: PrismaService | Tx = this.prisma,
  ) {
    const [tx, orders, invoices] = await Promise.all([
      db.inventoryTransaction.count({
        where: { companyId, productId: itemId },
      }),
      db.orderItem.count({ where: { companyId, productId: itemId } }),
      db.aRInvoiceLine.count({ where: { companyId, productId: itemId } }),
    ]);
    return {
      inventoryTransactions: tx,
      orderLines: orders,
      invoiceLines: invoices,
      any: tx + orders + invoices > 0,
    };
  }

  async serialBatchCounts(
    companyId: string,
    itemId: string,
    db: PrismaService | Tx = this.prisma,
  ) {
    const [serials, batches] = await Promise.all([
      db.itemSerial.count({ where: { companyId, itemId } }),
      db.itemBatch.count({ where: { companyId, itemId } }),
    ]);
    return { serials, batches };
  }

  async stockTotals(
    companyId: string,
    itemId: string,
    db: PrismaService | Tx = this.prisma,
  ) {
    const agg = await db.itemWarehouse.aggregate({
      where: { companyId, itemId },
      _sum: { onHand: true, committed: true, ordered: true },
    });
    return {
      onHand: agg._sum.onHand ?? new Prisma.Decimal(0),
      committed: agg._sum.committed ?? new Prisma.Decimal(0),
      ordered: agg._sum.ordered ?? new Prisma.Decimal(0),
    };
  }

  async list(companyId: string, query: ItemListQuery) {
    const cid = this.requireCompany(companyId);
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(200, Math.max(1, Number(query.pageSize) || 50));
    const where: Prisma.ProductWhereInput = { companyId: cid };
    if (query.q) {
      where.OR = [
        { itemCode: { contains: query.q, mode: 'insensitive' } },
        { name: { contains: query.q, mode: 'insensitive' } },
      ];
    }
    if (query.itemGroupId) where.itemGroupId = query.itemGroupId;
    if (query.type) {
      if (!ITEM_TYPES.includes(query.type)) {
        throw new BadRequestException(
          `type must be one of ${ITEM_TYPES.join(', ')}`,
        );
      }
      where.itemType = query.type as Prisma.ProductWhereInput['itemType'];
    }
    if (query.active === 'true') where.status = { not: 'INACTIVE' };
    if (query.active === 'false') where.status = 'INACTIVE';
    const [total, rows] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        orderBy: { itemCode: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          itemCode: true,
          name: true,
          foreignName: true,
          itemType: true,
          status: true,
          isInventoryItem: true,
          isSalesItem: true,
          isPurchaseItem: true,
          itemGroup: { select: { id: true, code: true, name: true } },
        },
      }),
    ]);
    return { items: rows, total, page, pageSize };
  }

  async lookup(
    companyId: string,
    query: {
      q?: string;
      purpose?: string;
      priceListId?: string;
      take?: string;
    },
  ) {
    const cid = this.requireCompany(companyId);
    const purpose = query.purpose ?? 'inventory';
    if (!['sales', 'purchase', 'inventory'].includes(purpose)) {
      throw new BadRequestException(
        'purpose must be sales, purchase or inventory',
      );
    }
    const where: Prisma.ProductWhereInput = {
      companyId: cid,
      status: { not: 'INACTIVE' },
    };
    if (purpose === 'sales') where.isSalesItem = true;
    if (purpose === 'purchase') where.isPurchaseItem = true;
    if (purpose === 'inventory') where.isInventoryItem = true;
    if (query.q) {
      where.OR = [
        { itemCode: { contains: query.q, mode: 'insensitive' } },
        { name: { contains: query.q, mode: 'insensitive' } },
      ];
    }
    const rows = await this.prisma.product.findMany({
      where,
      orderBy: { itemCode: 'asc' },
      take: Math.min(200, Math.max(1, Math.trunc(Number(query.take)) || 50)),
      select: {
        id: true,
        itemCode: true,
        name: true,
        inventoryUomId: true,
        salesUomId: true,
        purchaseUomId: true,
      },
    });
    const ids = rows.map((r) => r.id);
    const uomIds = [
      ...new Set(
        rows
          .flatMap((r) => [r.inventoryUomId, r.salesUomId, r.purchaseUomId])
          .filter(Boolean),
      ),
    ] as string[];
    const [uoms, stock, list] = await Promise.all([
      this.prisma.unitOfMeasure.findMany({
        where: { companyId: cid, id: { in: uomIds } },
        select: { id: true, code: true },
      }),
      this.prisma.itemWarehouse.groupBy({
        by: ['itemId'],
        where: { companyId: cid, itemId: { in: ids } },
        _sum: { onHand: true },
      }),
      query.priceListId
        ? this.prisma.priceList.findFirst({
            where: { id: query.priceListId, companyId: cid },
          })
        : this.priceLists.ensureDefault(cid),
    ]);
    if (!list)
      throw new BadRequestException(
        `Price list ${query.priceListId} does not exist in this company.`,
      );
    const prices = (await this.priceLists.effectivePrices(cid, ids)).get(
      list.id,
    );
    const uomCode = new Map(uoms.map((u) => [u.id, u.code]));
    const onHand = new Map(
      stock.map((s) => [s.itemId, s._sum.onHand ?? new Prisma.Decimal(0)]),
    );
    return rows.map((r) => {
      const uomId =
        purpose === 'sales'
          ? r.salesUomId
          : purpose === 'purchase'
            ? r.purchaseUomId
            : r.inventoryUomId;
      return {
        id: r.id,
        itemCode: r.itemCode,
        name: r.name,
        uom: uomId ? (uomCode.get(uomId) ?? null) : null,
        price: prices?.get(r.id)?.price ?? null,
        onHand: onHand.get(r.id) ?? new Prisma.Decimal(0),
      };
    });
  }

  async get(companyId: string, id: string) {
    const cid = this.requireCompany(companyId);
    const item = await this.prisma.product.findFirst({
      where: { id, companyId: cid },
      include: {
        itemGroup: {
          select: {
            id: true,
            code: true,
            name: true,
            glMethod: true,
            defaultValuationMethod: true,
          },
        },
        itemWarehouses: {
          include: {
            warehouse: {
              select: { id: true, code: true, name: true, isLocked: true },
            },
          },
          orderBy: { warehouse: { code: 'asc' } },
        },
        barcodes: { orderBy: { createdAt: 'asc' } },
        attachments: { orderBy: { uploadedAt: 'asc' } },
      },
    });
    if (!item) throw new NotFoundException(`Item ${id} not found`);
    const [tx, totals, lists] = await Promise.all([
      this.hasTransactions(cid, id),
      this.stockTotals(cid, id),
      this.prisma.priceList.findMany({
        where: { companyId: cid },
        orderBy: { code: 'asc' },
      }),
    ]);
    const effective = await this.priceLists.effectivePrices(cid, [id]);
    const prices = lists.map((l) => {
      const p = effective.get(l.id)?.get(id);
      return {
        priceListId: l.id,
        code: l.code,
        name: l.name,
        price: p?.price ?? null,
        isManual: p?.isManual ?? false,
        derived: p?.derived ?? false,
        currencyId: p?.currencyId ?? null,
      };
    });
    return {
      ...item,
      hasTransactions: tx.any,
      transactionCounts: tx,
      onHandTotal: totals.onHand,
      committedTotal: totals.committed,
      orderedTotal: totals.ordered,
      prices,
    };
  }

  async navigate(companyId: string, id: string, dir: string) {
    const cid = this.requireCompany(companyId);
    if (!['first', 'prev', 'next', 'last'].includes(dir)) {
      throw new BadRequestException('dir must be first, prev, next or last');
    }
    const base: Prisma.ProductWhereInput = {
      companyId: cid,
      itemCode: { not: null },
    };
    let target: { id: string } | null = null;
    if (dir === 'first' || dir === 'last') {
      target = await this.prisma.product.findFirst({
        where: base,
        orderBy: { itemCode: dir === 'first' ? 'asc' : 'desc' },
        select: { id: true },
      });
    } else {
      const current = await this.findItem(cid, id);
      target = await this.prisma.product.findFirst({
        where: {
          ...base,
          itemCode:
            dir === 'next'
              ? { gt: current.itemCode ?? '' }
              : { lt: current.itemCode ?? '' },
        },
        orderBy: { itemCode: dir === 'next' ? 'asc' : 'desc' },
        select: { id: true },
      });
    }
    return target ? this.get(cid, target.id) : null;
  }

  private splitDto(dto: Partial<CreateItemDto>) {
    const data: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(dto)) {
      if ((EXTRA_FIELDS as readonly string[]).includes(k) || v === undefined)
        continue;
      data[k] = v === '' ? null : v;
    }
    if (typeof data.itemCode === 'string') data.itemCode = data.itemCode.trim();
    if (data.activeFrom) data.activeFrom = new Date(data.activeFrom as string);
    if (data.activeTo) data.activeTo = new Date(data.activeTo as string);
    if (data.status !== undefined) data.isActive = data.status !== 'INACTIVE';
    return data;
  }

  private async validateRefs(
    cid: string,
    d: Record<string, unknown>,
    db: PrismaService | Tx,
    previous?: Record<string, unknown> | null,
  ) {
    const s = (k: string) => d[k] as string | null | undefined;
    const p = (k: string) =>
      previous
        ? ((previous[k] as string | null | undefined) ?? null)
        : undefined;
    await assertActive(
      db,
      'itemGroup',
      cid,
      s('itemGroupId'),
      'Item group',
      p('itemGroupId'),
    );
    await assertOwned(
      db,
      'uomGroup',
      cid,
      s('uomGroupId'),
      'Unit of measure group',
    );
    for (const [k, label] of [
      ['inventoryUomId', 'Inventory UoM'],
      ['purchaseUomId', 'Purchasing UoM'],
      ['salesUomId', 'Sales UoM'],
      ['purchasePackUomId', 'Purchasing packaging UoM'],
      ['salesPackUomId', 'Sales packaging UoM'],
    ]) {
      await assertActive(db, 'unitOfMeasure', cid, s(k), label, p(k));
    }
    await assertActive(
      db,
      'manufacturer',
      cid,
      s('manufacturerId'),
      'Manufacturer',
      p('manufacturerId'),
    );
    await assertActive(
      db,
      'shippingType',
      cid,
      s('shippingTypeId'),
      'Shipping type',
      p('shippingTypeId'),
    );
    await assertActive(
      db,
      'customsGroup',
      cid,
      s('customsGroupId'),
      'Customs group',
      p('customsGroupId'),
    );
    await assertOwned(
      db,
      'taxCode',
      cid,
      s('purchaseTaxCodeId'),
      'Purchasing tax code',
      { type: TaxCodeType.PURCHASE },
    );
    await assertOwned(
      db,
      'taxCode',
      cid,
      s('salesTaxCodeId'),
      'Sales tax code',
      { type: TaxCodeType.SALES },
    );
    await assertOwned(
      db,
      'businessPartner',
      cid,
      s('preferredVendorId'),
      'Preferred vendor',
      { cardType: BpCardType.VENDOR },
    );
    await assertOwned(
      db,
      'lengthUnit',
      cid,
      s('purchaseLengthUnitId'),
      'Purchasing length unit',
    );
    await assertOwned(
      db,
      'lengthUnit',
      cid,
      s('salesLengthUnitId'),
      'Sales length unit',
    );
    await assertOwned(
      db,
      'weightUnit',
      cid,
      s('purchaseWeightUnitId'),
      'Purchasing weight unit',
    );
    await assertOwned(
      db,
      'weightUnit',
      cid,
      s('salesWeightUnitId'),
      'Sales weight unit',
    );
    await assertOwned(
      db,
      'assetClass',
      cid,
      s('fixedAssetClassId'),
      'Asset class',
    );
    await assertActive(
      db,
      'warehouse',
      cid,
      s('defaultWarehouseId'),
      'Default warehouse',
      p('defaultWarehouseId'),
    );
    await assertAccounts(db, cid, d, previous);
  }

  private async validateWarehouseRows(
    cid: string,
    rows: ItemWarehouseRowDto[],
    saved: Record<string, unknown>[] = [],
  ) {
    for (const r of rows) {
      const before = saved.find((c) => c.warehouseId === r.warehouseId);
      await assertActive(
        this.prisma,
        'warehouse',
        cid,
        r.warehouseId,
        'Warehouse',
        before ? r.warehouseId : undefined,
      );
      await assertAccounts(
        this.prisma,
        cid,
        r as unknown as Record<string, unknown>,
        before ?? null,
      );
    }
  }

  private savedWarehouseRows(cid: string, itemId: string) {
    return this.prisma.itemWarehouse.findMany({
      where: { companyId: cid, itemId },
    }) as unknown as Promise<Record<string, unknown>[]>;
  }

  private checkRules(merged: Record<string, any>) {
    if (
      !merged.isInventoryItem &&
      !merged.isSalesItem &&
      !merged.isPurchaseItem
    ) {
      throw new BadRequestException(
        'Select at least one of Inventory Item, Sales Item and Purchasing Item.',
      );
    }
    const min = toDecimal(merged.minStock);
    const max = toDecimal(merged.maxStock);
    if (max.gt(0) && min.gt(max)) {
      throw new BadRequestException(
        'Minimum inventory cannot be greater than the maximum inventory.',
      );
    }
    if (merged.status === 'ADVANCED' && merged.activeFrom && merged.activeTo) {
      if (
        new Date(merged.activeFrom as string) >
        new Date(merged.activeTo as string)
      ) {
        throw new BadRequestException(
          'Active From must be on or before Active To.',
        );
      }
    }
  }

  private checkWarehouseRows(rows: ItemWarehouseRowDto[]) {
    const seen = new Set<string>();
    for (const r of rows) {
      if (seen.has(r.warehouseId))
        throw new BadRequestException(
          'A warehouse can appear only once for an item.',
        );
      seen.add(r.warehouseId);
      const min = toDecimal(r.minStock);
      const max = toDecimal(r.maxStock);
      if (max.gt(0) && min.gt(max)) {
        throw new BadRequestException(
          'A warehouse row has a minimum stock greater than its maximum stock.',
        );
      }
    }
  }

  private translate(e: unknown, itemCode?: string): unknown {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002'
    ) {
      const target = (e.meta?.target as string[] | undefined) ?? [];
      if (target.includes('barcode'))
        return new ConflictException(
          'That bar code is already used by another item.',
        );
      return new ConflictException(
        itemCode
          ? `Item No. ${itemCode} already exists.`
          : 'That Item No. already exists.',
      );
    }
    return e;
  }

  async create(companyId: string, dto: CreateItemDto) {
    const cid = this.requireCompany(companyId);
    const data = this.splitDto(dto);
    if (!data.itemCode) throw new BadRequestException('Item No. is required');
    const merged: Record<string, any> = {
      isInventoryItem: true,
      isSalesItem: true,
      isPurchaseItem: true,
      ...data,
    };
    this.checkRules(merged);
    await this.validateRefs(cid, data, this.prisma);

    if (!data.valuationMethod && data.itemGroupId) {
      const g = await this.prisma.itemGroup.findFirst({
        where: { id: data.itemGroupId as string, companyId: cid },
      });
      if (g) data.valuationMethod = g.defaultValuationMethod;
    }

    let rows = dto.warehouses;
    if (!rows) {
      const def = await this.prisma.warehouse.findFirst({
        where: { companyId: cid, isDefault: true, isActive: true },
      });
      rows = def ? [{ warehouseId: def.id }] : [];
    }
    this.checkWarehouseRows(rows);
    await this.validateWarehouseRows(cid, rows);
    const defaultWarehouseId =
      (data.defaultWarehouseId as string | null | undefined) ??
      rows[0]?.warehouseId ??
      null;
    if (
      defaultWarehouseId &&
      !rows.some((r) => r.warehouseId === defaultWarehouseId)
    ) {
      throw new BadRequestException(
        "The default warehouse must be one of the item's warehouses.",
      );
    }

    try {
      const id = await this.prisma.$transaction(
        async (tx) => {
          const created = await tx.product.create({
            data: {
              ...(data as Prisma.ProductUncheckedCreateInput),
              companyId: cid,
              price: 0,
              defaultWarehouseId,
            },
          });
          if (rows.length) {
            await tx.itemWarehouse.createMany({
              data: rows.map((r) => ({
                ...this.warehouseRowData(r),
                companyId: cid,
                itemId: created.id,
                warehouseId: r.warehouseId,
              })),
            });
          }
          await this.applyPrice(
            tx,
            cid,
            created.id,
            dto.priceListId,
            dto.unitPrice,
          );
          await this.applyHeaderBarcode(
            tx,
            cid,
            created.id,
            dto.barcode,
            (data.inventoryUomId as string | null) ?? null,
          );
          return created.id;
        },
        { timeout: 60000, maxWait: 10000 },
      );
      return this.get(cid, id);
    } catch (e) {
      throw this.translate(e, data.itemCode as string);
    }
  }

  private warehouseRowData(r: ItemWarehouseRowDto) {
    return {
      isLocked: r.isLocked ?? false,
      minStock: r.minStock ?? 0,
      maxStock: r.maxStock ?? 0,
      requiredStock: r.requiredStock ?? 0,
      inventoryAccountId: r.inventoryAccountId ?? null,
      cogsAccountId: r.cogsAccountId ?? null,
      adjustmentAccountId: r.adjustmentAccountId ?? null,
      priceDifferenceAccountId: r.priceDifferenceAccountId ?? null,
    };
  }

  private async applyPrice(
    tx: Tx,
    cid: string,
    itemId: string,
    priceListId?: string | null,
    unitPrice?: number | null,
  ) {
    if (unitPrice === undefined || unitPrice === null) return;
    const list = priceListId
      ? await tx.priceList.findFirst({
          where: { id: priceListId, companyId: cid },
        })
      : await this.priceLists.ensureDefault(cid, tx);
    if (!list)
      throw new BadRequestException(
        `Price list ${priceListId} does not exist in this company.`,
      );
    await this.priceLists.saveItems(
      cid,
      list.id,
      [{ itemId, price: unitPrice, isManual: true }],
      tx,
    );
  }

  private async applyHeaderBarcode(
    tx: Tx,
    cid: string,
    itemId: string,
    barcode: string | null | undefined,
    uomId: string | null,
  ) {
    const code = barcode?.trim();
    if (!code) return;
    const existing = await tx.itemBarcode.findFirst({
      where: { companyId: cid, barcode: code },
    });
    if (existing && existing.itemId === itemId) return;
    if (existing)
      throw new ConflictException(
        `Bar code ${code} is already used by another item.`,
      );
    await tx.itemBarcode.create({
      data: { companyId: cid, itemId, barcode: code, uomId },
    });
  }

  async update(companyId: string, id: string, dto: UpdateItemDto) {
    const cid = this.requireCompany(companyId);
    const existing = await this.findItem(cid, id);
    const data = this.splitDto(dto);
    if (data.itemCode === '' || data.itemCode === null)
      throw new BadRequestException('Item No. is required');
    if ('name' in data && (typeof data.name !== 'string' || !data.name.trim()))
      throw new BadRequestException('Description is required');
    if ('itemType' in data && data.itemType === null)
      throw new BadRequestException('Item Type is required');
    const merged: Record<string, any> = { ...existing, ...data };
    this.checkRules(merged);

    const tx = await this.hasTransactions(cid, id);
    const totals = await this.stockTotals(cid, id);
    if (
      data.isInventoryItem === false &&
      existing.isInventoryItem &&
      !totals.onHand.isZero()
    ) {
      throw new BadRequestException(
        `Inventory Item cannot be cleared: the item has ${totals.onHand.toString()} in stock.`,
      );
    }
    if (data.manageBy !== undefined && data.manageBy !== existing.manageBy) {
      const tracked = await this.serialBatchCounts(cid, id);
      if (tracked.serials || tracked.batches) {
        throw new BadRequestException(
          'Manage Item By cannot be changed while the item has serial numbers or batches.',
        );
      }
    }
    if (tx.any) {
      if (data.manageBy !== undefined && data.manageBy !== existing.manageBy) {
        throw new BadRequestException(
          'Manage Item By cannot be changed after the item has transactions.',
        );
      }
      if (
        data.valuationMethod !== undefined &&
        data.valuationMethod !== existing.valuationMethod
      ) {
        throw new BadRequestException(
          'Valuation Method cannot be changed after the item has transactions. Use Inventory Valuation Method when its stock is 0, or an inventory revaluation.',
        );
      }
    }
    await this.validateRefs(cid, data, this.prisma, existing);

    if (dto.warehouses) {
      this.checkWarehouseRows(dto.warehouses);
      await this.validateWarehouseRows(
        cid,
        dto.warehouses,
        await this.savedWarehouseRows(cid, id),
      );
    }

    try {
      await this.prisma.$transaction(
        async (t) => {
          if (dto.warehouses)
            await this.replaceWarehouses(t, cid, id, dto.warehouses);
          const rows = await t.itemWarehouse.findMany({
            where: { companyId: cid, itemId: id },
            select: { warehouseId: true },
          });
          let defaultWarehouseId = merged.defaultWarehouseId as string | null;
          if (!defaultWarehouseId && rows.length)
            defaultWarehouseId = rows[0].warehouseId;
          if (
            defaultWarehouseId &&
            !rows.some((r) => r.warehouseId === defaultWarehouseId)
          ) {
            throw new BadRequestException(
              "The default warehouse must be one of the item's warehouses.",
            );
          }
          await t.product.update({
            where: { id },
            data: {
              ...(data as Prisma.ProductUncheckedUpdateInput),
              defaultWarehouseId,
            },
          });
          await this.applyPrice(t, cid, id, dto.priceListId, dto.unitPrice);
          await this.applyHeaderBarcode(
            t,
            cid,
            id,
            dto.barcode,
            (merged.inventoryUomId as string | null) ?? null,
          );
        },
        { timeout: 60000, maxWait: 10000 },
      );
    } catch (e) {
      throw this.translate(
        e,
        (data.itemCode as string) ?? existing.itemCode ?? undefined,
      );
    }
    return this.get(cid, id);
  }

  private async replaceWarehouses(
    t: Tx,
    cid: string,
    itemId: string,
    rows: ItemWarehouseRowDto[],
  ) {
    const current = await t.itemWarehouse.findMany({
      where: { companyId: cid, itemId },
      include: { warehouse: { select: { code: true } } },
    });
    const keep = new Set(rows.map((r) => r.warehouseId));
    for (const c of current) {
      if (keep.has(c.warehouseId)) continue;
      if (!c.onHand.isZero() || !c.committed.isZero() || !c.ordered.isZero()) {
        throw new BadRequestException(
          `Warehouse ${c.warehouse.code} cannot be removed from the item: it holds stock or open quantities.`,
        );
      }
      await t.itemWarehouse.delete({ where: { id: c.id } });
    }
    for (const r of rows) {
      const found = current.find((c) => c.warehouseId === r.warehouseId);
      const patch = this.warehouseRowData(r);
      if (found) {
        await t.itemWarehouse.update({ where: { id: found.id }, data: patch });
      } else {
        await t.itemWarehouse.create({
          data: {
            ...patch,
            companyId: cid,
            itemId,
            warehouseId: r.warehouseId,
          },
        });
      }
    }
  }

  async saveWarehouses(
    companyId: string,
    id: string,
    rows: ItemWarehouseRowDto[],
  ) {
    const cid = this.requireCompany(companyId);
    const item = await this.findItem(cid, id);
    this.checkWarehouseRows(rows);
    await this.validateWarehouseRows(
      cid,
      rows,
      await this.savedWarehouseRows(cid, id),
    );
    if (
      item.defaultWarehouseId &&
      !rows.some((r) => r.warehouseId === item.defaultWarehouseId)
    ) {
      throw new BadRequestException(
        'The default warehouse cannot be removed. Set another warehouse as the default first.',
      );
    }
    await this.prisma.$transaction(
      async (t) => {
        await this.replaceWarehouses(t, cid, id, rows);
        if (!item.defaultWarehouseId && rows.length) {
          await t.product.update({
            where: { id },
            data: { defaultWarehouseId: rows[0].warehouseId },
          });
        }
      },
      { timeout: 60000, maxWait: 10000 },
    );
    return this.get(cid, id);
  }

  async setDefaultWarehouse(
    companyId: string,
    id: string,
    warehouseId: string,
  ) {
    const cid = this.requireCompany(companyId);
    await this.findItem(cid, id);
    const row = await this.prisma.itemWarehouse.findFirst({
      where: { companyId: cid, itemId: id, warehouseId },
    });
    if (!row) {
      throw new BadRequestException(
        'Add the warehouse to the item before making it the default.',
      );
    }
    await this.prisma.product.update({
      where: { id },
      data: { defaultWarehouseId: warehouseId },
    });
    return this.get(cid, id);
  }

  async remove(companyId: string, id: string) {
    const cid = this.requireCompany(companyId);
    const item = await this.findItem(cid, id);
    const tx = await this.hasTransactions(cid, id);
    const totals = await this.stockTotals(cid, id);
    if (tx.any || !totals.onHand.isZero()) {
      throw new ConflictException(
        `Item ${item.itemCode ?? id} cannot be deleted: it has inventory transactions or document lines. Set its status to Inactive instead.`,
      );
    }
    const tracked = await this.serialBatchCounts(cid, id);
    if (tracked.serials || tracked.batches) {
      throw new ConflictException(
        `Item ${item.itemCode ?? id} cannot be deleted: it has ${tracked.serials} serial number(s) and ${tracked.batches} batch(es). Set its status to Inactive instead.`,
      );
    }
    const attachments = await this.prisma.itemAttachment.findMany({
      where: { companyId: cid, itemId: id },
    });
    await this.prisma.product.delete({ where: { id } });
    for (const a of attachments) await this.storage.delete(a.storageKey);
    return { id, message: `Item ${item.itemCode ?? id} deleted` };
  }

  async getBarcodes(companyId: string, id: string) {
    const cid = this.requireCompany(companyId);
    await this.findItem(cid, id);
    return this.prisma.itemBarcode.findMany({
      where: { companyId: cid, itemId: id },
      orderBy: { createdAt: 'asc' },
    });
  }

  async saveBarcodes(companyId: string, id: string, rows: BarcodeRowDto[]) {
    const cid = this.requireCompany(companyId);
    await this.findItem(cid, id);
    const codes = rows.map((r) => r.barcode.trim());
    if (codes.some((c) => !c))
      throw new BadRequestException('A bar code cannot be blank.');
    if (new Set(codes).size !== codes.length)
      throw new BadRequestException('Each bar code can appear only once.');
    for (const r of rows)
      await assertOwned(
        this.prisma,
        'unitOfMeasure',
        cid,
        r.uomId ?? null,
        'Unit of measure',
      );
    const taken = await this.prisma.itemBarcode.findMany({
      where: { companyId: cid, barcode: { in: codes }, NOT: { itemId: id } },
      include: { item: { select: { itemCode: true } } },
    });
    if (taken.length) {
      throw new ConflictException(
        `Bar code ${taken[0].barcode} is already used by item ${taken[0].item.itemCode ?? taken[0].itemId}.`,
      );
    }
    await this.prisma.$transaction(async (t) => {
      await t.itemBarcode.deleteMany({ where: { companyId: cid, itemId: id } });
      if (rows.length) {
        const base = Date.now();
        await t.itemBarcode.createMany({
          data: rows.map((r, i) => ({
            companyId: cid,
            itemId: id,
            barcode: r.barcode.trim(),
            uomId: r.uomId ?? null,
            createdAt: new Date(base + i),
          })),
        });
      }
    });
    return this.getBarcodes(cid, id);
  }

  async uploadAttachment(
    companyId: string,
    userId: string | null,
    id: string,
    file: UploadedItemFile | undefined,
  ) {
    const cid = this.requireCompany(companyId);
    await this.findItem(cid, id);
    if (!file)
      throw new BadRequestException('No file uploaded under field "file"');
    const max = this.config.get<number>(
      'storage.maxUploadBytes',
      50 * 1024 * 1024,
    );
    if (file.size > max)
      throw new BadRequestException(`File exceeds size limit (${max} bytes)`);
    const attId = randomUUID();
    const key = `companies/${cid}/items/${id}/${attId}`;
    await this.storage.put(key, file.buffer, file.mimetype);
    try {
      return await this.prisma.itemAttachment.create({
        data: {
          id: attId,
          companyId: cid,
          itemId: id,
          fileName: file.originalname,
          storageKey: key,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          uploadedById: userId,
        },
      });
    } catch (e) {
      await this.storage.delete(key);
      throw e;
    }
  }

  async downloadAttachment(companyId: string, attId: string) {
    const cid = this.requireCompany(companyId);
    const att = await this.prisma.itemAttachment.findFirst({
      where: { id: attId, companyId: cid },
    });
    if (!att) throw new NotFoundException(`Attachment ${attId} not found`);
    const buffer = await this.storage.get(att.storageKey).catch(() => {
      throw new NotFoundException(
        `The stored file for attachment ${att.fileName} is missing.`,
      );
    });
    return {
      buffer,
      fileName: att.fileName,
      mimeType: att.mimeType ?? 'application/octet-stream',
    };
  }

  async deleteAttachment(companyId: string, attId: string) {
    const cid = this.requireCompany(companyId);
    const att = await this.prisma.itemAttachment.findFirst({
      where: { id: attId, companyId: cid },
    });
    if (!att) throw new NotFoundException(`Attachment ${attId} not found`);
    await this.prisma.itemAttachment.delete({ where: { id: attId } });
    await this.storage.delete(att.storageKey);
    return { id: attId, message: `Attachment ${att.fileName} deleted` };
  }
}
