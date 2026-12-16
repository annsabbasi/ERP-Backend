import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BpCardType, ItemValuationMethod, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { assertOwned } from '../inventory-refs';
import {
  AlternativeItemRowDto,
  BpCatalogRowDto,
  GlobalUpdateBpCatalogDto,
} from './item-management.dto';

const inRange = (
  value: string | null | undefined,
  from?: string,
  to?: string,
) => {
  const v = value ?? '';
  if (
    from &&
    v.localeCompare(from, undefined, { numeric: true, sensitivity: 'base' }) < 0
  )
    return false;
  if (
    to &&
    v.localeCompare(to, undefined, { numeric: true, sensitivity: 'base' }) > 0
  )
    return false;
  return true;
};

const bpHasProperties = (props: unknown, wanted: number[]) => {
  if (!wanted.length) return true;
  const set = new Set<number>();
  if (Array.isArray(props)) props.forEach((p) => set.add(Number(p)));
  else if (props && typeof props === 'object') {
    for (const [k, v] of Object.entries(props as Record<string, unknown>))
      if (v) set.add(Number(k));
  }
  return wanted.every((n) => set.has(n));
};

@Injectable()
export class ItemManagementService {
  constructor(private readonly prisma: PrismaService) {}

  private requireCompany(companyId: string | null | undefined): string {
    if (!companyId) {
      throw new ForbiddenException(
        'This endpoint is company-scoped; choose the company you are administering first.',
      );
    }
    return companyId;
  }

  private async item(cid: string, id: string) {
    const it = await this.prisma.product.findFirst({
      where: { id, companyId: cid },
      select: { id: true, itemCode: true, name: true },
    });
    if (!it) throw new NotFoundException(`Item ${id} not found`);
    return it;
  }

  async getAlternatives(companyId: string, itemId: string) {
    const cid = this.requireCompany(companyId);
    const item = await this.item(cid, itemId);
    const rows = await this.prisma.alternativeItem.findMany({
      where: { companyId: cid, itemId },
      include: {
        altItem: { select: { id: true, itemCode: true, name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
    return { item, alternatives: rows };
  }

  async saveAlternatives(
    companyId: string,
    itemId: string,
    rows: AlternativeItemRowDto[],
  ) {
    const cid = this.requireCompany(companyId);
    await this.item(cid, itemId);
    const previous = new Set(
      (
        await this.prisma.alternativeItem.findMany({
          where: { companyId: cid, itemId },
          select: { altItemId: true },
        })
      ).map((r) => r.altItemId),
    );
    const seen = new Set<string>();
    for (const r of rows) {
      if (r.altItemId === itemId)
        throw new BadRequestException(
          'An item cannot be an alternative to itself.',
        );
      if (seen.has(r.altItemId))
        throw new BadRequestException(
          'Each alternative item can appear only once.',
        );
      seen.add(r.altItemId);
      await assertOwned(
        this.prisma,
        'product',
        cid,
        r.altItemId,
        'Alternative item',
      );
    }
    const added = rows
      .map((r) => r.altItemId)
      .filter((id) => !previous.has(id));
    if (added.length) await this.assertItemsActive(cid, [itemId, ...added]);
    await this.prisma.$transaction(async (tx) => {
      await tx.alternativeItem.deleteMany({
        where: { companyId: cid, itemId },
      });
      if (rows.length) {
        await tx.alternativeItem.createMany({
          data: rows.map((r) => ({
            companyId: cid,
            itemId,
            altItemId: r.altItemId,
            matchFactor: r.matchFactor ?? 100,
            remarks: r.remarks ?? null,
          })),
        });
      }
    });
    return this.getAlternatives(cid, itemId);
  }

  private async assertItemsActive(cid: string, ids: string[]) {
    if (!ids.length) return;
    const inactive = await this.prisma.product.findMany({
      where: { companyId: cid, id: { in: [...new Set(ids)] }, status: 'INACTIVE' },
      select: { itemCode: true, name: true },
    });
    if (inactive.length) {
      throw new BadRequestException(
        `Item ${inactive.map((i) => i.itemCode ?? i.name).join(', ')} is inactive and cannot be selected.`,
      );
    }
  }

  private async assertBpsActive(cid: string, ids: string[]) {
    if (!ids.length) return;
    const inactive = await this.prisma.businessPartner.findMany({
      where: { companyId: cid, id: { in: [...new Set(ids)] }, isActive: false },
      select: { cardCode: true },
    });
    if (inactive.length) {
      throw new BadRequestException(
        `Business partner ${inactive.map((b) => b.cardCode).join(', ')} is inactive and cannot be selected.`,
      );
    }
  }

  private async assertCatalogUnique(
    cid: string,
    rows: { bpId: string; itemId: string; catalogNo: string }[],
    replacedFor: (bpId: string, itemId: string) => boolean,
  ) {
    const bpIds = [...new Set(rows.map((r) => r.bpId))];
    if (!bpIds.length) return;
    const others = await this.prisma.bpCatalogNumber.findMany({
      where: { companyId: cid, bpId: { in: bpIds } },
      select: { bpId: true, itemId: true, catalogNo: true },
    });
    const finalRows = [
      ...others.filter((o) => !replacedFor(o.bpId, o.itemId)),
      ...rows,
    ];
    const owner = new Map<string, string>();
    const clash: { bpId: string; catalogNo: string; items: string[] }[] = [];
    for (const r of finalRows) {
      const k = `${r.bpId}|${r.catalogNo.trim().toLowerCase()}`;
      const first = owner.get(k);
      if (first === undefined) owner.set(k, r.itemId);
      else if (first !== r.itemId) {
        clash.push({ bpId: r.bpId, catalogNo: r.catalogNo, items: [first, r.itemId] });
        break;
      }
    }
    if (!clash.length) return;
    const c = clash[0];
    const [bp, items] = await Promise.all([
      this.prisma.businessPartner.findFirst({
        where: { companyId: cid, id: c.bpId },
        select: { cardCode: true },
      }),
      this.prisma.product.findMany({
        where: { companyId: cid, id: { in: c.items } },
        select: { id: true, itemCode: true, name: true },
      }),
    ]);
    const name = (id: string) => {
      const it = items.find((i) => i.id === id);
      return it ? (it.itemCode ?? it.name) : id;
    };
    throw new ConflictException(
      `Catalog number ${c.catalogNo} is used twice for business partner ${bp?.cardCode ?? c.bpId}: on item ${name(c.items[0])} and on item ${name(c.items[1])}. A catalog number must point to one item per business partner.`,
    );
  }

  private async decorateCatalog(
    cid: string,
    rows: Array<{ bpId: string; item?: unknown } & Record<string, unknown>>,
  ) {
    const bpIds = [...new Set(rows.map((r) => r.bpId))];
    const bps = await this.prisma.businessPartner.findMany({
      where: { companyId: cid, id: { in: bpIds } },
      select: { id: true, cardCode: true, cardName: true },
    });
    const byId = new Map(bps.map((b) => [b.id, b]));
    return rows.map((r) => ({ ...r, bp: byId.get(r.bpId) ?? null }));
  }

  async listCatalog(
    companyId: string,
    query: { bpId?: string; itemId?: string },
  ) {
    const cid = this.requireCompany(companyId);
    if (!query.bpId && !query.itemId)
      throw new BadRequestException('Pass bpId or itemId.');
    const rows = await this.prisma.bpCatalogNumber.findMany({
      where: {
        companyId: cid,
        ...(query.bpId ? { bpId: query.bpId } : {}),
        ...(query.itemId ? { itemId: query.itemId } : {}),
      },
      include: { item: { select: { id: true, itemCode: true, name: true } } },
      orderBy: [{ createdAt: 'asc' }],
    });
    return this.decorateCatalog(cid, rows);
  }

  async saveCatalog(
    companyId: string,
    scope: { bpId?: string; itemId?: string },
    rows: BpCatalogRowDto[],
  ) {
    const cid = this.requireCompany(companyId);
    if (!scope.bpId && !scope.itemId)
      throw new BadRequestException(
        'Pass bpId or itemId to say which catalog numbers are being saved.',
      );
    await assertOwned(
      this.prisma,
      'businessPartner',
      cid,
      scope.bpId,
      'Business partner',
    );
    await assertOwned(this.prisma, 'product', cid, scope.itemId, 'Item');
    const keys = new Set<string>();
    for (const r of rows) {
      if (scope.bpId && r.bpId !== scope.bpId)
        throw new BadRequestException(
          'Every row must belong to the selected business partner.',
        );
      if (scope.itemId && r.itemId !== scope.itemId)
        throw new BadRequestException(
          'Every row must belong to the selected item.',
        );
      const k = `${r.bpId}|${r.itemId}|${r.catalogNo.trim()}`;
      if (keys.has(k))
        throw new BadRequestException(
          `Catalog number ${r.catalogNo} is entered twice for the same item.`,
        );
      keys.add(k);
      await assertOwned(
        this.prisma,
        'businessPartner',
        cid,
        r.bpId,
        'Business partner',
      );
      await assertOwned(this.prisma, 'product', cid, r.itemId, 'Item');
    }
    const where = {
      companyId: cid,
      ...(scope.bpId ? { bpId: scope.bpId } : {}),
      ...(scope.itemId ? { itemId: scope.itemId } : {}),
    };
    const existing = await this.prisma.bpCatalogNumber.findMany({ where });
    const keyOf = (r: { bpId: string; itemId: string; catalogNo: string }) =>
      `${r.bpId}|${r.itemId}|${r.catalogNo.trim()}`;
    const before = new Map(existing.map((e) => [keyOf(e), e]));
    const changed = rows.filter((r) => !before.has(keyOf(r)));
    await this.assertItemsActive(
      cid,
      changed.map((r) => r.itemId),
    );
    await this.assertBpsActive(
      cid,
      changed.map((r) => r.bpId),
    );
    await this.assertCatalogUnique(
      cid,
      rows.map((r) => ({
        bpId: r.bpId,
        itemId: r.itemId,
        catalogNo: r.catalogNo.trim(),
      })),
      (bpId, itemId) =>
        (!scope.bpId || bpId === scope.bpId) &&
        (!scope.itemId || itemId === scope.itemId),
    );

    const stamp = Date.now();
    const data = rows.map((r, i) => {
      const prev = before.get(keyOf(r));
      return {
        companyId: cid,
        bpId: r.bpId,
        itemId: r.itemId,
        catalogNo: r.catalogNo.trim(),
        description: r.description ?? null,
        isDefault: prev?.isDefault ?? false,
        createdAt: prev?.createdAt ?? new Date(stamp + i),
      };
    });
    const pairs = new Map<string, typeof data>();
    for (const d of data) {
      const k = `${d.bpId}|${d.itemId}`;
      pairs.set(k, [...(pairs.get(k) ?? []), d]);
    }
    for (const group of pairs.values()) {
      const ordered = [...group].sort(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
      );
      const keep = ordered.find((d) => d.isDefault) ?? ordered[0];
      for (const d of group) d.isDefault = d === keep;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.bpCatalogNumber.deleteMany({ where });
      if (data.length) await tx.bpCatalogNumber.createMany({ data });
    });
    return this.listCatalog(cid, scope);
  }

  async setCatalogDefault(companyId: string, id: string) {
    const cid = this.requireCompany(companyId);
    const row = await this.prisma.bpCatalogNumber.findFirst({
      where: { id, companyId: cid },
    });
    if (!row) throw new NotFoundException(`Catalog number ${id} not found`);
    await this.prisma.$transaction([
      this.prisma.bpCatalogNumber.updateMany({
        where: { companyId: cid, bpId: row.bpId, itemId: row.itemId },
        data: { isDefault: false },
      }),
      this.prisma.bpCatalogNumber.update({
        where: { id },
        data: { isDefault: true },
      }),
    ]);
    return this.listCatalog(cid, { bpId: row.bpId });
  }

  async globalUpdate(companyId: string, dto: GlobalUpdateBpCatalogDto) {
    const cid = this.requireCompany(companyId);
    const source = await this.prisma.businessPartner.findFirst({
      where: { id: dto.sourceBpId, companyId: cid },
    });
    if (!source)
      throw new BadRequestException(
        'Choose the business partner whose catalog numbers are copied.',
      );

    const allSourceRows = await this.prisma.bpCatalogNumber.findMany({
      where: { companyId: cid, bpId: source.id },
      include: { item: true },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    const perItem = new Map<string, (typeof allSourceRows)[number]>();
    for (const r of allSourceRows) {
      if (r.item.status === 'INACTIVE') continue;
      const cur = perItem.get(r.itemId);
      if (!cur || (!cur.isDefault && r.isDefault)) perItem.set(r.itemId, r);
    }
    const sourceRows = [...perItem.values()];
    const vendorIds = [
      ...new Set(
        sourceRows.map((r) => r.item.preferredVendorId).filter(Boolean),
      ),
    ] as string[];
    const vendors = await this.prisma.businessPartner.findMany({
      where: { companyId: cid, id: { in: vendorIds } },
      select: { id: true, cardCode: true },
    });
    const vendorCode = new Map(vendors.map((v) => [v.id, v.cardCode]));
    const itemProps = dto.itemProperties ?? [];
    const pickedRows = sourceRows.filter((r) => {
      const it = r.item;
      if (!inRange(it.itemCode, dto.itemCodeFrom, dto.itemCodeTo)) return false;
      if (dto.itemGroupId && it.itemGroupId !== dto.itemGroupId) return false;
      if (
        itemProps.length &&
        !itemProps.every((n) => it.properties.includes(n))
      )
        return false;
      if (dto.vendorCodeFrom || dto.vendorCodeTo) {
        const vc = it.preferredVendorId
          ? vendorCode.get(it.preferredVendorId)
          : undefined;
        if (!vc || !inRange(vc, dto.vendorCodeFrom, dto.vendorCodeTo))
          return false;
      }
      return true;
    });

    const bps = await this.prisma.businessPartner.findMany({
      where: {
        companyId: cid,
        isActive: true,
        NOT: { id: source.id },
        cardType: { in: [BpCardType.CUSTOMER, BpCardType.VENDOR] },
      },
      select: {
        id: true,
        cardCode: true,
        cardName: true,
        cardType: true,
        groupId: true,
        properties: true,
      },
      orderBy: { cardCode: 'asc' },
    });
    const targets = bps.filter((b) => {
      if (!inRange(b.cardCode, dto.bpCodeFrom, dto.bpCodeTo)) return false;
      if (
        b.cardType === BpCardType.CUSTOMER &&
        dto.customerGroupId &&
        b.groupId !== dto.customerGroupId
      )
        return false;
      if (
        b.cardType === BpCardType.VENDOR &&
        dto.vendorGroupId &&
        b.groupId !== dto.vendorGroupId
      )
        return false;
      return bpHasProperties(b.properties, dto.bpProperties ?? []);
    });

    const existing = await this.prisma.bpCatalogNumber.findMany({
      where: {
        companyId: cid,
        bpId: { in: targets.map((t) => t.id) },
        itemId: { in: pickedRows.map((r) => r.itemId) },
      },
    });
    const existingBy = new Map<string, (typeof existing)[number][]>();
    for (const e of existing) {
      const k = `${e.bpId}|${e.itemId}`;
      existingBy.set(k, [...(existingBy.get(k) ?? []), e]);
    }

    const changes: Array<{
      bpId: string;
      bpCode: string;
      bpName: string;
      itemId: string;
      itemCode: string | null;
      itemName: string;
      catalogNo: string;
      current: string | null;
      action: 'add' | 'replace' | 'skip';
    }> = [];
    for (const t of targets) {
      for (const r of pickedRows) {
        const cur = existingBy.get(`${t.id}|${r.itemId}`) ?? [];
        const curNo = cur.length
          ? cur.map((c) => c.catalogNo).join(', ')
          : null;
        let action: 'add' | 'replace' | 'skip';
        if (!cur.length) action = dto.replace === 'existing' ? 'skip' : 'add';
        else if (cur.length === 1 && cur[0].catalogNo === r.catalogNo)
          action = 'skip';
        else action = dto.replace === 'none' ? 'skip' : 'replace';
        changes.push({
          bpId: t.id,
          bpCode: t.cardCode,
          bpName: t.cardName,
          itemId: r.itemId,
          itemCode: r.item.itemCode,
          itemName: r.item.name,
          catalogNo: r.catalogNo,
          current: curNo,
          action,
        });
      }
    }

    const summary = {
      targets: targets.length,
      items: pickedRows.length,
      add: changes.filter((c) => c.action === 'add').length,
      replace: changes.filter((c) => c.action === 'replace').length,
      skip: changes.filter((c) => c.action === 'skip').length,
    };

    if (dto.mode === 'apply') {
      const work = changes.filter((c) => c.action !== 'skip');
      const byItem = new Map(pickedRows.map((r) => [r.itemId, r]));
      const touched = new Set(work.map((c) => `${c.bpId}|${c.itemId}`));
      await this.assertCatalogUnique(
        cid,
        work.map((c) => ({
          bpId: c.bpId,
          itemId: c.itemId,
          catalogNo: c.catalogNo,
        })),
        (bpId, itemId) => touched.has(`${bpId}|${itemId}`),
      );
      await this.prisma.$transaction(
        async (tx) => {
          for (const c of work) {
            await tx.bpCatalogNumber.deleteMany({
              where: { companyId: cid, bpId: c.bpId, itemId: c.itemId },
            });
            await tx.bpCatalogNumber.create({
              data: {
                companyId: cid,
                bpId: c.bpId,
                itemId: c.itemId,
                catalogNo: c.catalogNo,
                description: byItem.get(c.itemId)?.description ?? null,
                isDefault: true,
              },
            });
          }
        },
        { timeout: 120000, maxWait: 10000 },
      );
    }
    return { mode: dto.mode, applied: dto.mode === 'apply', summary, changes };
  }

  async listValuation(
    companyId: string,
    query: {
      itemFrom?: string;
      itemTo?: string;
      groupId?: string;
      properties?: string;
      propertyLink?: string;
    },
  ) {
    const cid = this.requireCompany(companyId);
    if (
      query.itemFrom &&
      query.itemTo &&
      query.itemFrom.localeCompare(query.itemTo, undefined, {
        numeric: true,
        sensitivity: 'base',
      }) > 0
    )
      throw new BadRequestException('Item No. "From" must not be after "To".');
    const props = (query.properties ?? '')
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 64);
    const where: Prisma.ProductWhereInput = {
      companyId: cid,
      isInventoryItem: true,
      ...(query.groupId ? { itemGroupId: query.groupId } : {}),
      ...(props.length
        ? query.propertyLink === 'or'
          ? { properties: { hasSome: props } }
          : { properties: { hasEvery: props } }
        : {}),
    };
    const items = (
      await this.prisma.product.findMany({
        where,
        select: {
          id: true,
          itemCode: true,
          name: true,
          valuationMethod: true,
          itemGroup: { select: { code: true, name: true } },
        },
        orderBy: { itemCode: 'asc' },
        take: 5000,
      })
    ).filter((i) => inRange(i.itemCode, query.itemFrom, query.itemTo));
    const ids = items.map((i) => i.id);
    const [stock, txs] = await Promise.all([
      this.prisma.itemWarehouse.groupBy({
        by: ['itemId'],
        where: { companyId: cid, itemId: { in: ids } },
        _sum: { onHand: true },
      }),
      this.prisma.inventoryTransaction.groupBy({
        by: ['productId'],
        where: { companyId: cid, productId: { in: ids } },
        _count: { _all: true },
      }),
    ]);
    const onHand = new Map(
      stock.map((s) => [s.itemId, s._sum.onHand ?? new Prisma.Decimal(0)]),
    );
    const txCount = new Map(txs.map((t) => [t.productId, t._count._all]));
    return items.map((i) => {
      const qty = onHand.get(i.id) ?? new Prisma.Decimal(0);
      return {
        ...i,
        onHand: qty,
        transactionCount: txCount.get(i.id) ?? 0,
        canChange: qty.isZero(),
      };
    });
  }

  async changeValuation(
    companyId: string,
    itemIds: string[],
    method: ItemValuationMethod,
  ) {
    const cid = this.requireCompany(companyId);
    const items = await this.prisma.product.findMany({
      where: { companyId: cid, id: { in: itemIds } },
      select: { id: true, itemCode: true },
    });
    if (items.length !== new Set(itemIds).size) {
      throw new BadRequestException(
        'One or more items do not exist in this company.',
      );
    }
    const stock = await this.prisma.itemWarehouse.groupBy({
      by: ['itemId'],
      where: { companyId: cid, itemId: { in: itemIds } },
      _sum: { onHand: true },
    });
    const blocked = stock
      .filter((s) => s._sum.onHand && !s._sum.onHand.isZero())
      .map((s) => s.itemId);
    if (blocked.length) {
      const codes = items
        .filter((i) => blocked.includes(i.id))
        .map((i) => i.itemCode ?? i.id);
      throw new BadRequestException(
        `The valuation method can be changed only when the item's stock is 0. ${codes.join(', ')} still ${codes.length === 1 ? 'has' : 'have'} stock. ` +
          'Clear the stock first, or change the cost through an Inventory Revaluation once inventory transactions are enabled (Stage 2).',
      );
    }
    const res = await this.prisma.product.updateMany({
      where: { companyId: cid, id: { in: itemIds } },
      data: { valuationMethod: method },
    });
    return { updated: res.count, valuationMethod: method };
  }
}
