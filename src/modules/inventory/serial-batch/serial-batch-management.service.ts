import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotImplementedException,
} from '@nestjs/common';
import { ItemManageBy, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { serialBatchDocumentHooks } from '../../financials/document-printing/document-type-registry';
import {
  SerialBatchManagementApplyDto,
  SerialBatchManagementSearchDto,
} from './serial-batch.dto';
import {
  SERIAL_BATCH_DOCUMENT_TYPES,
  serialBatchDocumentTypeList,
} from './serial-batch-document-types';

export const NO_INVENTORY_DOCUMENTS =
  'No inventory documents exist yet. Serial and batch documents are added in Stage 2.';

const ROW_LIMIT = 1000;

const compareCode = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

const inRange = (v: string | null, from?: string, to?: string) => {
  const s = v ?? '';
  if (from && compareCode(s, from) < 0) return false;
  if (to && compareCode(s, to) > 0) return false;
  return true;
};

const startOfDay = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00.000Z`);
const endOfDay = (iso: string) => new Date(`${iso.slice(0, 10)}T23:59:59.999Z`);

export interface ManagementRow {
  operation: 'update' | 'complete' | 'delete';
  documentType: string;
  documentLabel: string;
  documentId: string;
  documentNumber: string | null;
  documentLineId: string;
  allocationId: string | null;
  itemId: string;
  itemCode: string | null;
  itemName: string;
  warehouseCode: string | null;
  serialOrBatch: string | null;
  quantity: string;
  allocated: string | null;
  date: Date;
}

@Injectable()
export class SerialBatchManagementService {
  constructor(private readonly prisma: PrismaService) {}

  private requireCompany(companyId: string | null | undefined): string {
    if (!companyId) {
      throw new ForbiddenException(
        'This endpoint is company-scoped; choose the company you are administering first.',
      );
    }
    return companyId;
  }

  documentTypes() {
    return serialBatchDocumentTypeList();
  }

  private label(key: string) {
    return SERIAL_BATCH_DOCUMENT_TYPES.find((t) => t.key === key)?.label ?? key;
  }

  private checkTypes(keys: string[]) {
    const known = new Set(SERIAL_BATCH_DOCUMENT_TYPES.map((t) => t.key));
    const unknown = keys.filter((k) => !known.has(k));
    if (unknown.length) {
      throw new BadRequestException(
        `Unknown document type(s): ${unknown.join(', ')}`,
      );
    }
  }

  async search(companyId: string, dto: SerialBatchManagementSearchDto) {
    const cid = this.requireCompany(companyId);
    const keys = [...new Set(dto.documentTypes)];
    this.checkTypes(keys);
    if (dto.itemFrom && dto.itemTo && compareCode(dto.itemFrom, dto.itemTo) > 0)
      throw new BadRequestException('Item No. "From" must not be after "To".');
    if (dto.dateFrom && dto.dateTo && dto.dateFrom.slice(0, 10) > dto.dateTo.slice(0, 10))
      throw new BadRequestException('Date "From" must not be after "To".');

    const available = keys.filter((k) => !!serialBatchDocumentHooks(k));
    const unavailableTypes = keys
      .filter((k) => !serialBatchDocumentHooks(k))
      .map((k) => ({ key: k, label: this.label(k) }));
    if (!available.length) {
      return { rows: [] as ManagementRow[], unavailableTypes, message: NO_INVENTORY_DOCUMENTS };
    }

    const items = await this.items(cid, dto);
    if (!items.length) return { rows: [] as ManagementRow[], unavailableTypes };
    const byId = new Map(items.map((i) => [i.id, i]));
    const itemIds = items.map((i) => i.id);

    let rows: ManagementRow[];
    if (dto.operation === 'complete') {
      rows = await this.incompleteLines(cid, dto, available, itemIds, byId);
    } else {
      rows = await this.allocationRows(cid, dto, available, itemIds);
    }
    return { rows: rows.slice(0, ROW_LIMIT), unavailableTypes, truncated: rows.length > ROW_LIMIT };
  }

  async apply(
    companyId: string,
    operation: 'update' | 'complete' | 'delete',
    dto: SerialBatchManagementApplyDto,
  ) {
    this.requireCompany(companyId);
    this.checkTypes([dto.documentType]);
    if (!serialBatchDocumentHooks(dto.documentType)) {
      throw new BadRequestException(NO_INVENTORY_DOCUMENTS);
    }
    throw new NotImplementedException(
      `${operation} for ${this.label(dto.documentType)} is delivered with the Stage 2 documents.`,
    );
  }

  private async items(cid: string, dto: SerialBatchManagementSearchDto) {
    const props = dto.properties ?? [];
    const where: Prisma.ProductWhereInput = {
      companyId: cid,
      manageBy: dto.kind === 'serial' ? ItemManageBy.SERIAL : ItemManageBy.BATCH,
      ...(dto.itemGroupId ? { itemGroupId: dto.itemGroupId } : {}),
      ...(props.length
        ? dto.propertyLink === 'or'
          ? { properties: { hasSome: props } }
          : { properties: { hasEvery: props } }
        : {}),
    };
    const rows = await this.prisma.product.findMany({
      where,
      select: { id: true, itemCode: true, name: true },
      orderBy: { itemCode: 'asc' },
      take: 5000,
    });
    return rows.filter((r) => inRange(r.itemCode, dto.itemFrom, dto.itemTo));
  }

  private dateFilter(dto: SerialBatchManagementSearchDto) {
    if (!dto.dateFrom && !dto.dateTo) return undefined;
    const f: Prisma.DateTimeFilter = {};
    if (dto.dateFrom) f.gte = startOfDay(dto.dateFrom);
    if (dto.dateTo) f.lte = endOfDay(dto.dateTo);
    return f;
  }

  private async allocationRows(
    cid: string,
    dto: SerialBatchManagementSearchDto,
    types: string[],
    itemIds: string[],
  ): Promise<ManagementRow[]> {
    const createdAt = this.dateFilter(dto);
    const serial = dto.kind === 'serial';
    const allocations = await this.prisma.serialBatchAllocation.findMany({
      where: {
        companyId: cid,
        documentType: { in: types },
        itemId: { in: itemIds },
        ...(serial ? { serialId: { not: null } } : { batchId: { not: null } }),
        ...(dto.operation === 'delete' ? { direction: 'IN' as const } : {}),
        ...(createdAt ? { createdAt } : {}),
      },
      include: {
        item: { select: { itemCode: true, name: true } },
        warehouse: { select: { code: true } },
        serial: { select: { serialNo: true } },
        batch: { select: { batchNo: true } },
      },
      orderBy: { createdAt: 'asc' },
      take: ROW_LIMIT * 5,
    });

    let kept = allocations;
    if (dto.operation === 'delete') {
      const ids = [
        ...new Set(
          allocations
            .map((a) => (serial ? a.serialId : a.batchId))
            .filter((x): x is string => !!x),
        ),
      ];
      const outs = ids.length
        ? await this.prisma.serialBatchAllocation.findMany({
            where: {
              companyId: cid,
              direction: 'OUT',
              ...(serial ? { serialId: { in: ids } } : { batchId: { in: ids } }),
            },
            select: { serialId: true, batchId: true, createdAt: true },
          })
        : [];
      kept = allocations.filter((a) => {
        const ref = serial ? a.serialId : a.batchId;
        return !outs.some(
          (o) =>
            (serial ? o.serialId : o.batchId) === ref &&
            o.createdAt.getTime() >= a.createdAt.getTime(),
        );
      });
    }

    return kept.map((a) => ({
      operation: dto.operation,
      documentType: a.documentType,
      documentLabel: this.label(a.documentType),
      documentId: a.documentId,
      documentNumber: null,
      documentLineId: a.documentLineId,
      allocationId: a.id,
      itemId: a.itemId,
      itemCode: a.item.itemCode,
      itemName: a.item.name,
      warehouseCode: a.warehouse.code,
      serialOrBatch: serial ? (a.serial?.serialNo ?? null) : (a.batch?.batchNo ?? null),
      quantity: a.quantity.toString(),
      allocated: null,
      date: a.createdAt,
    }));
  }

  private async incompleteLines(
    cid: string,
    dto: SerialBatchManagementSearchDto,
    types: string[],
    itemIds: string[],
    items: Map<string, { itemCode: string | null; name: string }>,
  ): Promise<ManagementRow[]> {
    const out: ManagementRow[] = [];
    const warehouses = new Map<string, string>();
    for (const type of types) {
      const hooks = serialBatchDocumentHooks(type);
      if (!hooks) continue;
      const lines = await hooks.lines(
        { prisma: this.prisma, companyId: cid },
        {
          itemIds,
          dateFrom: dto.dateFrom ? startOfDay(dto.dateFrom) : undefined,
          dateTo: dto.dateTo ? endOfDay(dto.dateTo) : undefined,
        },
      );
      const relevant = lines.filter((l) => items.has(l.itemId));
      if (!relevant.length) continue;
      const sums = await this.prisma.serialBatchAllocation.groupBy({
        by: ['documentLineId'],
        where: {
          companyId: cid,
          documentType: type,
          documentLineId: { in: relevant.map((l) => l.documentLineId) },
        },
        _sum: { quantity: true },
      });
      const allocated = new Map(
        sums.map((s) => [s.documentLineId, s._sum.quantity ?? new Prisma.Decimal(0)]),
      );
      const missingWhs = [
        ...new Set(relevant.map((l) => l.warehouseId).filter((w) => !warehouses.has(w))),
      ];
      if (missingWhs.length) {
        const whs = await this.prisma.warehouse.findMany({
          where: { companyId: cid, id: { in: missingWhs } },
          select: { id: true, code: true },
        });
        for (const w of whs) warehouses.set(w.id, w.code);
      }
      for (const l of relevant) {
        const done = allocated.get(l.documentLineId) ?? new Prisma.Decimal(0);
        if (done.greaterThanOrEqualTo(l.quantity)) continue;
        const it = items.get(l.itemId)!;
        out.push({
          operation: 'complete',
          documentType: type,
          documentLabel: this.label(type),
          documentId: l.documentId,
          documentNumber: l.documentNumber,
          documentLineId: l.documentLineId,
          allocationId: null,
          itemId: l.itemId,
          itemCode: it.itemCode,
          itemName: it.name,
          warehouseCode: warehouses.get(l.warehouseId) ?? null,
          serialOrBatch: null,
          quantity: l.quantity.toString(),
          allocated: done.toString(),
          date: l.postingDate,
        });
      }
    }
    return out;
  }
}
