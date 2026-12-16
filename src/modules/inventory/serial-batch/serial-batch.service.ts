import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ItemManageBy, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ListBatchesQueryDto,
  ListSerialsQueryDto,
  UpdateBatchDto,
  UpdateSerialDto,
} from './serial-batch.dto';

export const SERIAL_BATCH_LIST_LIMIT = 200;

const contains = (v?: string) =>
  v?.trim()
    ? { contains: v.trim(), mode: 'insensitive' as const }
    : undefined;

const text = (v: string | null | undefined) => {
  if (v === undefined) return undefined;
  const t = (v ?? '').trim();
  return t ? t : null;
};

const dateOf = (v: string | null | undefined) => {
  if (v === undefined) return undefined;
  return v ? new Date(v) : null;
};

function requireCompany(companyId: string | null | undefined): string {
  if (!companyId) {
    throw new ForbiddenException(
      'This endpoint is company-scoped; choose the company you are administering first.',
    );
  }
  return companyId;
}

function rejectLocked(dto: object, fields: string[], label: string) {
  const sent = fields.filter(
    (f) => (dto as Record<string, unknown>)[f] !== undefined,
  );
  if (sent.length) {
    throw new BadRequestException(
      `${sent.join(', ')} cannot be changed on a ${label}.`,
    );
  }
}

function checkOrder(
  from: Date | null | undefined,
  to: Date | null | undefined,
  message: string,
) {
  if (from && to && from.getTime() > to.getTime())
    throw new BadRequestException(message);
}

function requireManageBy(
  item: { itemCode: string | null; manageBy: ItemManageBy },
  wanted: ItemManageBy,
) {
  if (item.manageBy !== wanted) {
    const noun = wanted === ItemManageBy.SERIAL ? 'serial numbers' : 'batches';
    const code = item.itemCode ? ` ${item.itemCode}` : '';
    throw new BadRequestException(`Item${code} is not managed by ${noun}.`);
  }
}

async function itemForFilter(
  prisma: PrismaService,
  companyId: string,
  itemId: string,
  wanted: ItemManageBy,
) {
  const item = await prisma.product.findFirst({
    where: { id: itemId, companyId },
    select: { id: true, itemCode: true, manageBy: true },
  });
  if (!item) throw new NotFoundException(`Item ${itemId} not found`);
  requireManageBy(item, wanted);
}

const ITEM_SELECT = {
  select: { id: true, itemCode: true, name: true, manageBy: true },
} as const;
const WAREHOUSE_SELECT = {
  select: { id: true, code: true, name: true },
} as const;

@Injectable()
export class SerialsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(companyId: string, q: ListSerialsQueryDto) {
    const cid = requireCompany(companyId);
    if (q.itemId)
      await itemForFilter(this.prisma, cid, q.itemId, ItemManageBy.SERIAL);
    const item: Prisma.ProductWhereInput = {};
    if (contains(q.itemCode)) item.itemCode = contains(q.itemCode);
    if (contains(q.itemName)) item.name = contains(q.itemName);
    const where: Prisma.ItemSerialWhereInput = {
      companyId: cid,
      ...(q.itemId ? { itemId: q.itemId } : {}),
      ...(Object.keys(item).length ? { item } : {}),
      ...(contains(q.serialNo) ? { serialNo: contains(q.serialNo) } : {}),
      ...(contains(q.mfrSerialNo)
        ? { mfrSerialNo: contains(q.mfrSerialNo) }
        : {}),
      ...(contains(q.lotNo) ? { lotNo: contains(q.lotNo) } : {}),
      ...(q.warehouseId ? { warehouseId: q.warehouseId } : {}),
      ...(q.status ? { status: q.status } : {}),
    };
    return this.prisma.itemSerial.findMany({
      where,
      include: { item: ITEM_SELECT, warehouse: WAREHOUSE_SELECT },
      orderBy: [{ item: { itemCode: 'asc' } }, { systemNo: 'asc' }],
      take: SERIAL_BATCH_LIST_LIMIT,
    });
  }

  async get(companyId: string, id: string) {
    const cid = requireCompany(companyId);
    const row = await this.prisma.itemSerial.findFirst({
      where: { id, companyId: cid },
      include: { item: ITEM_SELECT, warehouse: WAREHOUSE_SELECT },
    });
    if (!row) throw new NotFoundException(`Serial number ${id} not found`);
    return row;
  }

  async update(companyId: string, id: string, dto: UpdateSerialDto) {
    const cid = requireCompany(companyId);
    rejectLocked(
      dto,
      ['itemId', 'systemNo', 'warehouseId', 'inStock'],
      'serial number',
    );
    const current = await this.get(cid, id);
    requireManageBy(current.item, ItemManageBy.SERIAL);

    const data: Prisma.ItemSerialUpdateInput = {};
    if (dto.serialNo !== undefined) {
      const serialNo = (dto.serialNo ?? '').trim();
      if (!serialNo)
        throw new BadRequestException('Serial Number cannot be blank.');
      if (serialNo !== current.serialNo) {
        const out = await this.prisma.serialBatchAllocation.count({
          where: { companyId: cid, serialId: id, direction: 'OUT' },
        });
        if (out) {
          throw new BadRequestException(
            `Serial number ${current.serialNo} has already been issued and cannot be renamed.`,
          );
        }
        const taken = await this.prisma.itemSerial.count({
          where: {
            companyId: cid,
            itemId: current.itemId,
            serialNo,
            NOT: { id },
          },
        });
        if (taken) {
          throw new ConflictException(
            `Serial number ${serialNo} already exists for item ${current.item.itemCode ?? ''}.`,
          );
        }
        data.serialNo = serialNo;
      }
    }
    if (dto.mfrSerialNo !== undefined) data.mfrSerialNo = text(dto.mfrSerialNo);
    if (dto.lotNo !== undefined) data.lotNo = text(dto.lotNo);
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.location !== undefined) data.location = text(dto.location);
    if (dto.details !== undefined) data.details = text(dto.details);
    const dates = {
      admissionDate: dateOf(dto.admissionDate),
      manufacturingDate: dateOf(dto.manufacturingDate),
      expirationDate: dateOf(dto.expirationDate),
      mfrWarrantyStart: dateOf(dto.mfrWarrantyStart),
      mfrWarrantyEnd: dateOf(dto.mfrWarrantyEnd),
    };
    for (const [k, v] of Object.entries(dates))
      if (v !== undefined) (data as Record<string, unknown>)[k] = v;
    const pick = <K extends keyof typeof dates>(k: K) =>
      dates[k] !== undefined ? dates[k] : current[k];
    checkOrder(
      pick('manufacturingDate'),
      pick('expirationDate'),
      'Manufacturing Date must not be after Expiration Date.',
    );
    checkOrder(
      pick('mfrWarrantyStart'),
      pick('mfrWarrantyEnd'),
      'Mfr Warranty Start must not be after Mfr Warranty End.',
    );

    if (Object.keys(data).length)
      await this.prisma.itemSerial.update({ where: { id }, data });
    return this.get(cid, id);
  }
}

@Injectable()
export class BatchesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(companyId: string, q: ListBatchesQueryDto) {
    const cid = requireCompany(companyId);
    if (q.itemId)
      await itemForFilter(this.prisma, cid, q.itemId, ItemManageBy.BATCH);
    const item: Prisma.ProductWhereInput = {};
    if (contains(q.itemCode)) item.itemCode = contains(q.itemCode);
    if (contains(q.itemName)) item.name = contains(q.itemName);
    const where: Prisma.ItemBatchWhereInput = {
      companyId: cid,
      ...(q.itemId ? { itemId: q.itemId } : {}),
      ...(Object.keys(item).length ? { item } : {}),
      ...(contains(q.batchNo) ? { batchNo: contains(q.batchNo) } : {}),
      ...(contains(q.attribute1) ? { attribute1: contains(q.attribute1) } : {}),
      ...(contains(q.attribute2) ? { attribute2: contains(q.attribute2) } : {}),
      ...(q.warehouseId
        ? { quantities: { some: { warehouseId: q.warehouseId } } }
        : {}),
      ...(q.status ? { status: q.status } : {}),
    };
    return this.prisma.itemBatch.findMany({
      where,
      include: { item: ITEM_SELECT },
      orderBy: [{ item: { itemCode: 'asc' } }, { systemNo: 'asc' }],
      take: SERIAL_BATCH_LIST_LIMIT,
    });
  }

  async get(companyId: string, id: string) {
    const cid = requireCompany(companyId);
    const row = await this.prisma.itemBatch.findFirst({
      where: { id, companyId: cid },
      include: { item: ITEM_SELECT },
    });
    if (!row) throw new NotFoundException(`Batch ${id} not found`);
    return row;
  }

  async quantities(companyId: string, id: string) {
    const cid = requireCompany(companyId);
    const batch = await this.get(cid, id);
    requireManageBy(batch.item, ItemManageBy.BATCH);
    const rows = await this.prisma.itemBatchQuantity.findMany({
      where: { companyId: cid, batchId: id },
      include: { warehouse: WAREHOUSE_SELECT },
      orderBy: { warehouse: { code: 'asc' } },
    });
    return rows.map((r) => ({
      warehouseId: r.warehouseId,
      code: r.warehouse.code,
      name: r.warehouse.name,
      quantity: r.quantity,
      committed: r.committed,
      available: r.quantity.minus(r.committed),
    }));
  }

  async update(companyId: string, id: string, dto: UpdateBatchDto) {
    const cid = requireCompany(companyId);
    rejectLocked(
      dto,
      ['itemId', 'systemNo', 'warehouseId', 'quantity'],
      'batch',
    );
    const current = await this.get(cid, id);
    requireManageBy(current.item, ItemManageBy.BATCH);

    const data: Prisma.ItemBatchUpdateInput = {};
    if (dto.batchNo !== undefined) {
      const batchNo = (dto.batchNo ?? '').trim();
      if (!batchNo) throw new BadRequestException('Batch cannot be blank.');
      if (batchNo !== current.batchNo) {
        const out = await this.prisma.serialBatchAllocation.count({
          where: { companyId: cid, batchId: id, direction: 'OUT' },
        });
        if (out) {
          throw new BadRequestException(
            `Batch ${current.batchNo} has already been issued and cannot be renamed.`,
          );
        }
        const taken = await this.prisma.itemBatch.count({
          where: {
            companyId: cid,
            itemId: current.itemId,
            batchNo,
            NOT: { id },
          },
        });
        if (taken) {
          throw new ConflictException(
            `Batch ${batchNo} already exists for item ${current.item.itemCode ?? ''}.`,
          );
        }
        data.batchNo = batchNo;
      }
    }
    if (dto.attribute1 !== undefined) data.attribute1 = text(dto.attribute1);
    if (dto.attribute2 !== undefined) data.attribute2 = text(dto.attribute2);
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.details !== undefined) data.details = text(dto.details);
    const dates = {
      admissionDate: dateOf(dto.admissionDate),
      manufacturingDate: dateOf(dto.manufacturingDate),
      expirationDate: dateOf(dto.expirationDate),
    };
    for (const [k, v] of Object.entries(dates))
      if (v !== undefined) (data as Record<string, unknown>)[k] = v;
    const pick = <K extends keyof typeof dates>(k: K) =>
      dates[k] !== undefined ? dates[k] : current[k];
    checkOrder(
      pick('manufacturingDate'),
      pick('expirationDate'),
      'Manufacturing Date must not be after Expiration Date.',
    );

    if (Object.keys(data).length)
      await this.prisma.itemBatch.update({ where: { id }, data });
    return this.get(cid, id);
  }
}
