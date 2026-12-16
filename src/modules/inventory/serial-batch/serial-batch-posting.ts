import { BadRequestException } from '@nestjs/common';
import { ItemManageBy, Prisma } from '@prisma/client';

type Tx = Prisma.TransactionClient;

export interface PostedSerial {
  serialNo: string;
  mfrSerialNo?: string | null;
  lotNo?: string | null;
  admissionDate?: Date | null;
  manufacturingDate?: Date | null;
  expirationDate?: Date | null;
  mfrWarrantyStart?: Date | null;
  mfrWarrantyEnd?: Date | null;
  location?: string | null;
  details?: string | null;
}

export interface PostedBatch {
  batchNo: string;
  quantity: Prisma.Decimal | number | string;
  attribute1?: string | null;
  attribute2?: string | null;
  admissionDate?: Date | null;
  manufacturingDate?: Date | null;
  expirationDate?: Date | null;
  details?: string | null;
}

export interface SerialBatchPostingLine {
  documentLineId: string;
  itemId: string;
  warehouseId: string;
  direction: 'IN' | 'OUT';
  quantity: Prisma.Decimal | number | string;
  serials?: PostedSerial[];
  batches?: PostedBatch[];
}

export interface SerialBatchPostingInput {
  companyId: string;
  documentType: string;
  documentId: string;
  lines: SerialBatchPostingLine[];
}

const dec = (v: Prisma.Decimal | number | string) => new Prisma.Decimal(v);

export async function writeSerialBatchAllocations(
  tx: Tx,
  input: SerialBatchPostingInput,
): Promise<{ allocations: number }> {
  const { companyId, documentType, documentId } = input;
  const itemIds = [...new Set(input.lines.map((l) => l.itemId))];
  const items = await tx.product.findMany({
    where: { companyId, id: { in: itemIds } },
    select: { id: true, itemCode: true, manageBy: true },
  });
  const byId = new Map(items.map((i) => [i.id, i]));
  let allocations = 0;

  for (const line of input.lines) {
    const item = byId.get(line.itemId);
    if (!item)
      throw new BadRequestException(`Item ${line.itemId} does not exist in this company.`);
    const code = item.itemCode ?? item.id;
    const qty = dec(line.quantity);
    const base = {
      companyId,
      documentType,
      documentId,
      documentLineId: line.documentLineId,
      itemId: line.itemId,
      warehouseId: line.warehouseId,
      direction: line.direction,
    };

    if (item.manageBy === ItemManageBy.NONE) {
      if (line.serials?.length || line.batches?.length)
        throw new BadRequestException(`Item ${code} is not managed by serial numbers or batches.`);
      continue;
    }

    if (item.manageBy === ItemManageBy.SERIAL) {
      if (line.batches?.length)
        throw new BadRequestException(`Item ${code} is managed by serial numbers, not batches.`);
      const serials = line.serials ?? [];
      if (!qty.isInteger() || !qty.equals(serials.length)) {
        throw new BadRequestException(
          `Item ${code} needs exactly ${qty.toString()} serial number(s); ${serials.length} given.`,
        );
      }
      const seen = new Set<string>();
      for (const s of serials) {
        const serialNo = s.serialNo?.trim();
        if (!serialNo) throw new BadRequestException(`A serial number of item ${code} is blank.`);
        if (seen.has(serialNo))
          throw new BadRequestException(`Serial number ${serialNo} is entered twice for item ${code}.`);
        seen.add(serialNo);
        const existing = await tx.itemSerial.findFirst({
          where: { companyId, itemId: line.itemId, serialNo },
        });
        let serialId: string;
        if (line.direction === 'IN') {
          if (existing?.inStock)
            throw new BadRequestException(`Serial number ${serialNo} of item ${code} is already in stock.`);
          if (existing) {
            await tx.itemSerial.update({
              where: { id: existing.id },
              data: { inStock: true, warehouseId: line.warehouseId },
            });
            serialId = existing.id;
          } else {
            const last = await tx.itemSerial.aggregate({
              where: { companyId, itemId: line.itemId },
              _max: { systemNo: true },
            });
            const created = await tx.itemSerial.create({
              data: {
                companyId,
                itemId: line.itemId,
                systemNo: (last._max.systemNo ?? 0) + 1,
                serialNo,
                mfrSerialNo: s.mfrSerialNo ?? null,
                lotNo: s.lotNo ?? null,
                warehouseId: line.warehouseId,
                inStock: true,
                admissionDate: s.admissionDate ?? new Date(),
                manufacturingDate: s.manufacturingDate ?? null,
                expirationDate: s.expirationDate ?? null,
                mfrWarrantyStart: s.mfrWarrantyStart ?? null,
                mfrWarrantyEnd: s.mfrWarrantyEnd ?? null,
                location: s.location ?? null,
                details: s.details ?? null,
              },
            });
            serialId = created.id;
          }
        } else {
          if (!existing || !existing.inStock || existing.warehouseId !== line.warehouseId)
            throw new BadRequestException(
              `Serial number ${serialNo} of item ${code} is not in stock in the issuing warehouse.`,
            );
          if (existing.status !== 'RELEASED')
            throw new BadRequestException(`Serial number ${serialNo} of item ${code} is not released.`);
          await tx.itemSerial.update({
            where: { id: existing.id },
            data: { inStock: false, warehouseId: null },
          });
          serialId = existing.id;
        }
        await tx.serialBatchAllocation.create({
          data: { ...base, serialId, quantity: dec(1) },
        });
        allocations++;
      }
      continue;
    }

    if (line.serials?.length)
      throw new BadRequestException(`Item ${code} is managed by batches, not serial numbers.`);
    const batches = line.batches ?? [];
    const total = batches.reduce((s, b) => s.plus(dec(b.quantity)), dec(0));
    if (!total.equals(qty)) {
      throw new BadRequestException(
        `Batch quantities of item ${code} add up to ${total.toString()}, not ${qty.toString()}.`,
      );
    }
    for (const b of batches) {
      const batchNo = b.batchNo?.trim();
      const q = dec(b.quantity);
      if (!batchNo) throw new BadRequestException(`A batch of item ${code} is blank.`);
      if (q.lessThanOrEqualTo(0))
        throw new BadRequestException(`Batch ${batchNo} of item ${code} needs a positive quantity.`);
      let batch = await tx.itemBatch.findFirst({
        where: { companyId, itemId: line.itemId, batchNo },
      });
      if (line.direction === 'IN') {
        if (!batch) {
          const last = await tx.itemBatch.aggregate({
            where: { companyId, itemId: line.itemId },
            _max: { systemNo: true },
          });
          batch = await tx.itemBatch.create({
            data: {
              companyId,
              itemId: line.itemId,
              systemNo: (last._max.systemNo ?? 0) + 1,
              batchNo,
              attribute1: b.attribute1 ?? null,
              attribute2: b.attribute2 ?? null,
              admissionDate: b.admissionDate ?? new Date(),
              manufacturingDate: b.manufacturingDate ?? null,
              expirationDate: b.expirationDate ?? null,
              details: b.details ?? null,
            },
          });
        }
        await tx.itemBatchQuantity.upsert({
          where: { batchId_warehouseId: { batchId: batch.id, warehouseId: line.warehouseId } },
          create: { companyId, batchId: batch.id, warehouseId: line.warehouseId, quantity: q },
          update: { quantity: { increment: q } },
        });
      } else {
        if (!batch)
          throw new BadRequestException(`Batch ${batchNo} of item ${code} does not exist.`);
        if (batch.status !== 'RELEASED')
          throw new BadRequestException(`Batch ${batchNo} of item ${code} is not released.`);
        const held = await tx.itemBatchQuantity.findFirst({
          where: { companyId, batchId: batch.id, warehouseId: line.warehouseId },
        });
        const free = held ? held.quantity.minus(held.committed) : dec(0);
        if (!held || free.lessThan(q))
          throw new BadRequestException(
            `Batch ${batchNo} of item ${code} has only ${free.toString()} available in the issuing warehouse.`,
          );
        await tx.itemBatchQuantity.update({
          where: { id: held.id },
          data: { quantity: { decrement: q } },
        });
      }
      await tx.serialBatchAllocation.create({
        data: { ...base, batchId: batch.id, quantity: q },
      });
      allocations++;
    }
  }
  return { allocations };
}
