import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BatchesService, SerialsService, SERIAL_BATCH_LIST_LIMIT } from './serial-batch.service';
import {
  NO_INVENTORY_DOCUMENTS,
  SerialBatchManagementService,
} from './serial-batch-management.service';
import { ItemsService } from '../items/items.service';
import { PriceListsService } from '../pricing/price-lists.service';
import { ItemManagementService } from '../management/item-management.service';
import {
  INVENTORY_SETTINGS_GROUP,
  ItemManagementController,
  PRINT_BP_CATALOG_KEY,
} from '../management/item-management.controller';

const D = (v: number | string) => new Prisma.Decimal(v);
const CID = 'company-1';

const MODELS = [
  'product',
  'itemWarehouse',
  'warehouse',
  'inventoryTransaction',
  'orderItem',
  'aRInvoiceLine',
  'itemAttachment',
  'businessPartner',
  'bpCatalogNumber',
  'alternativeItem',
  'itemSerial',
  'itemBatch',
  'itemBatchQuantity',
  'serialBatchAllocation',
];
const METHODS = [
  'count',
  'findFirst',
  'findMany',
  'aggregate',
  'create',
  'createMany',
  'update',
  'updateMany',
  'delete',
  'deleteMany',
  'groupBy',
  'upsert',
];

function makePrisma() {
  const prisma: any = {};
  for (const m of MODELS) {
    prisma[m] = {};
    for (const fn of METHODS)
      prisma[m][fn] = jest.fn().mockResolvedValue(undefined);
    prisma[m].count.mockResolvedValue(0);
    prisma[m].findMany.mockResolvedValue([]);
    prisma[m].groupBy.mockResolvedValue([]);
    prisma[m].aggregate.mockResolvedValue({
      _sum: { onHand: D(0), committed: D(0), ordered: D(0) },
    });
  }
  prisma.$transaction = jest.fn((arg: unknown) =>
    typeof arg === 'function'
      ? (arg as (tx: unknown) => unknown)(prisma)
      : Promise.all(arg as unknown[]),
  );
  return prisma;
}

const serialItem = { id: 'item-s', itemCode: 'S001', name: 'Scanner', manageBy: 'SERIAL' };
const batchItem = { id: 'item-b', itemCode: 'B001', name: 'Paint', manageBy: 'BATCH' };

const serialRow = (over: Record<string, unknown> = {}) => ({
  id: 'ser-1',
  companyId: CID,
  itemId: 'item-s',
  systemNo: 1,
  serialNo: 'SN-1',
  mfrSerialNo: null,
  lotNo: null,
  warehouseId: 'wh-1',
  inStock: true,
  status: 'RELEASED',
  admissionDate: null,
  manufacturingDate: null,
  expirationDate: null,
  mfrWarrantyStart: null,
  mfrWarrantyEnd: null,
  location: null,
  details: null,
  item: serialItem,
  warehouse: { id: 'wh-1', code: '01', name: 'Main' },
  ...over,
});

const batchRow = (over: Record<string, unknown> = {}) => ({
  id: 'bat-1',
  companyId: CID,
  itemId: 'item-b',
  systemNo: 1,
  batchNo: 'B-1',
  attribute1: null,
  attribute2: null,
  status: 'RELEASED',
  admissionDate: null,
  manufacturingDate: null,
  expirationDate: null,
  details: null,
  item: batchItem,
  ...over,
});

describe('Serial numbers', () => {
  it('filters with AND, case-insensitive contains, and at most 200 rows', async () => {
    const prisma = makePrisma();
    const svc = new SerialsService(prisma);
    await svc.list(CID, {
      itemCode: ' s0 ',
      itemName: 'scan',
      serialNo: 'sn',
      mfrSerialNo: 'm',
      lotNo: 'l',
      warehouseId: 'wh-1',
      status: 'LOCKED',
    });
    const arg = prisma.itemSerial.findMany.mock.calls[0][0];
    expect(arg.take).toBe(SERIAL_BATCH_LIST_LIMIT);
    expect(arg.where).toEqual({
      companyId: CID,
      item: {
        itemCode: { contains: 's0', mode: 'insensitive' },
        name: { contains: 'scan', mode: 'insensitive' },
      },
      serialNo: { contains: 'sn', mode: 'insensitive' },
      mfrSerialNo: { contains: 'm', mode: 'insensitive' },
      lotNo: { contains: 'l', mode: 'insensitive' },
      warehouseId: 'wh-1',
      status: 'LOCKED',
    });
  });

  it('refuses an item filter for an item not managed by serial numbers', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue({ id: 'item-b', itemCode: 'B001', manageBy: 'BATCH' });
    const svc = new SerialsService(prisma);
    await expect(svc.list(CID, { itemId: 'item-b' })).rejects.toThrow(
      'Item B001 is not managed by serial numbers.',
    );
  });

  it('returns 404 for a serial of another company', async () => {
    const prisma = makePrisma();
    prisma.itemSerial.findFirst.mockResolvedValue(null);
    const svc = new SerialsService(prisma);
    await expect(svc.get(CID, 'x')).rejects.toBeInstanceOf(NotFoundException);
  });

  it.each(['itemId', 'systemNo', 'warehouseId', 'inStock'])(
    'refuses a change to %s',
    async (field) => {
      const prisma = makePrisma();
      prisma.itemSerial.findFirst.mockResolvedValue(serialRow());
      const svc = new SerialsService(prisma);
      const err = await svc.update(CID, 'ser-1', { [field]: 'x' } as any).catch((e) => e);
      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.message).toMatch(new RegExp(`${field} cannot be changed`));
      expect(prisma.itemSerial.update).not.toHaveBeenCalled();
    },
  );

  it('saves the editable fields', async () => {
    const prisma = makePrisma();
    prisma.itemSerial.findFirst.mockResolvedValue(serialRow());
    const svc = new SerialsService(prisma);
    await svc.update(CID, 'ser-1', {
      mfrSerialNo: ' M-9 ',
      lotNo: '',
      status: 'LOCKED',
      location: 'Shelf 2',
      details: 'checked',
      manufacturingDate: '2026-01-01',
      expirationDate: '2027-01-01',
      mfrWarrantyStart: '2026-02-01',
      mfrWarrantyEnd: '2028-02-01',
    });
    const data = prisma.itemSerial.update.mock.calls[0][0].data;
    expect(data).toEqual(
      expect.objectContaining({
        mfrSerialNo: 'M-9',
        lotNo: null,
        status: 'LOCKED',
        location: 'Shelf 2',
        details: 'checked',
        manufacturingDate: new Date('2026-01-01'),
        expirationDate: new Date('2027-01-01'),
      }),
    );
  });

  it('renames a serial that was never issued', async () => {
    const prisma = makePrisma();
    prisma.itemSerial.findFirst.mockResolvedValue(serialRow());
    const svc = new SerialsService(prisma);
    await svc.update(CID, 'ser-1', { serialNo: 'SN-2' });
    expect(prisma.itemSerial.update.mock.calls[0][0].data).toEqual({ serialNo: 'SN-2' });
  });

  it('refuses to rename a serial that has an OUT allocation', async () => {
    const prisma = makePrisma();
    prisma.itemSerial.findFirst.mockResolvedValue(serialRow());
    prisma.serialBatchAllocation.count.mockResolvedValue(1);
    const svc = new SerialsService(prisma);
    await expect(svc.update(CID, 'ser-1', { serialNo: 'SN-2' })).rejects.toThrow(
      'has already been issued and cannot be renamed',
    );
    expect(prisma.serialBatchAllocation.count.mock.calls[0][0].where).toEqual({
      companyId: CID,
      serialId: 'ser-1',
      direction: 'OUT',
    });
  });

  it('keeps serial numbers unique per item', async () => {
    const prisma = makePrisma();
    prisma.itemSerial.findFirst.mockResolvedValue(serialRow());
    prisma.itemSerial.count.mockResolvedValue(1);
    const svc = new SerialsService(prisma);
    const err = await svc.update(CID, 'ser-1', { serialNo: 'SN-9' }).catch((e) => e);
    expect(err).toBeInstanceOf(ConflictException);
    expect(prisma.itemSerial.count.mock.calls[0][0].where).toEqual({
      companyId: CID,
      itemId: 'item-s',
      serialNo: 'SN-9',
      NOT: { id: 'ser-1' },
    });
  });

  it('refuses a blank serial number', async () => {
    const prisma = makePrisma();
    prisma.itemSerial.findFirst.mockResolvedValue(serialRow());
    const svc = new SerialsService(prisma);
    await expect(svc.update(CID, 'ser-1', { serialNo: '  ' })).rejects.toThrow(
      'Serial Number cannot be blank.',
    );
  });

  it('checks manufacturing against the saved expiration date', async () => {
    const prisma = makePrisma();
    prisma.itemSerial.findFirst.mockResolvedValue(
      serialRow({ expirationDate: new Date('2026-01-01') }),
    );
    const svc = new SerialsService(prisma);
    await expect(
      svc.update(CID, 'ser-1', { manufacturingDate: '2026-06-01' }),
    ).rejects.toThrow('Manufacturing Date must not be after Expiration Date.');
  });

  it('checks the warranty start against the end', async () => {
    const prisma = makePrisma();
    prisma.itemSerial.findFirst.mockResolvedValue(serialRow());
    const svc = new SerialsService(prisma);
    await expect(
      svc.update(CID, 'ser-1', {
        mfrWarrantyStart: '2027-01-01',
        mfrWarrantyEnd: '2026-01-01',
      }),
    ).rejects.toThrow('Mfr Warranty Start must not be after Mfr Warranty End.');
  });

  it('refuses an edit when the item is no longer managed by serial numbers', async () => {
    const prisma = makePrisma();
    prisma.itemSerial.findFirst.mockResolvedValue(
      serialRow({ item: { ...serialItem, manageBy: 'NONE' } }),
    );
    const svc = new SerialsService(prisma);
    await expect(svc.update(CID, 'ser-1', { details: 'x' })).rejects.toThrow(
      'is not managed by serial numbers',
    );
  });
});

describe('Batches', () => {
  it('filters by warehouse through the batch quantities', async () => {
    const prisma = makePrisma();
    const svc = new BatchesService(prisma);
    await svc.list(CID, { batchNo: 'b', warehouseId: 'wh-2' });
    const where = prisma.itemBatch.findMany.mock.calls[0][0].where;
    expect(where).toEqual({
      companyId: CID,
      batchNo: { contains: 'b', mode: 'insensitive' },
      quantities: { some: { warehouseId: 'wh-2' } },
    });
  });

  it('returns quantity, committed and available per warehouse', async () => {
    const prisma = makePrisma();
    prisma.itemBatch.findFirst.mockResolvedValue(batchRow());
    prisma.itemBatchQuantity.findMany.mockResolvedValue([
      {
        warehouseId: 'wh-1',
        quantity: D(10),
        committed: D(3),
        warehouse: { id: 'wh-1', code: '01', name: 'Main' },
      },
    ]);
    const svc = new BatchesService(prisma);
    const res = await svc.quantities(CID, 'bat-1');
    expect(res).toHaveLength(1);
    expect(res[0]).toEqual(
      expect.objectContaining({ warehouseId: 'wh-1', code: '01', name: 'Main' }),
    );
    expect(res[0].available.toString()).toBe('7');
  });

  it('refuses the quantities of a batch whose item is not batch-managed', async () => {
    const prisma = makePrisma();
    prisma.itemBatch.findFirst.mockResolvedValue(
      batchRow({ item: { ...batchItem, manageBy: 'SERIAL' } }),
    );
    const svc = new BatchesService(prisma);
    await expect(svc.quantities(CID, 'bat-1')).rejects.toThrow(
      'is not managed by batches',
    );
  });

  it.each(['itemId', 'systemNo', 'warehouseId', 'quantity'])(
    'refuses a change to %s',
    async (field) => {
      const prisma = makePrisma();
      prisma.itemBatch.findFirst.mockResolvedValue(batchRow());
      const svc = new BatchesService(prisma);
      await expect(
        svc.update(CID, 'bat-1', { [field]: 1 } as any),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.itemBatch.update).not.toHaveBeenCalled();
    },
  );

  it('keeps batch numbers unique per item', async () => {
    const prisma = makePrisma();
    prisma.itemBatch.findFirst.mockResolvedValue(batchRow());
    prisma.itemBatch.count.mockResolvedValue(1);
    const svc = new BatchesService(prisma);
    await expect(svc.update(CID, 'bat-1', { batchNo: 'B-2' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('refuses to rename an issued batch', async () => {
    const prisma = makePrisma();
    prisma.itemBatch.findFirst.mockResolvedValue(batchRow());
    prisma.serialBatchAllocation.count.mockResolvedValue(2);
    const svc = new BatchesService(prisma);
    await expect(svc.update(CID, 'bat-1', { batchNo: 'B-2' })).rejects.toThrow(
      'has already been issued and cannot be renamed',
    );
  });

  it('saves attributes, status and dates in order', async () => {
    const prisma = makePrisma();
    prisma.itemBatch.findFirst.mockResolvedValue(batchRow());
    const svc = new BatchesService(prisma);
    await svc.update(CID, 'bat-1', {
      attribute1: 'red',
      status: 'NOT_ACCESSIBLE',
      manufacturingDate: '2026-01-01',
      expirationDate: '2026-12-31',
    });
    expect(prisma.itemBatch.update.mock.calls[0][0].data).toEqual(
      expect.objectContaining({ attribute1: 'red', status: 'NOT_ACCESSIBLE' }),
    );
  });

  it('refuses manufacturing after expiration', async () => {
    const prisma = makePrisma();
    prisma.itemBatch.findFirst.mockResolvedValue(batchRow());
    const svc = new BatchesService(prisma);
    await expect(
      svc.update(CID, 'bat-1', {
        manufacturingDate: '2027-01-01',
        expirationDate: '2026-01-01',
      }),
    ).rejects.toThrow('Manufacturing Date must not be after Expiration Date.');
  });
});

describe('Serial / batch management', () => {
  it('lists every document type as unavailable until Stage 2', () => {
    const svc = new SerialBatchManagementService(makePrisma());
    const types = svc.documentTypes();
    expect(types.length).toBe(14);
    expect(types.every((t) => t.available === false)).toBe(true);
  });

  it('returns no rows and names the unavailable types without reading the database', async () => {
    const prisma = makePrisma();
    const svc = new SerialBatchManagementService(prisma);
    const res = await svc.search(CID, {
      kind: 'serial',
      operation: 'update',
      documentTypes: ['delivery', 'goods_receipt'],
    });
    expect(res.rows).toEqual([]);
    expect(res.unavailableTypes).toEqual([
      { key: 'delivery', label: 'Delivery' },
      { key: 'goods_receipt', label: 'Goods Receipt' },
    ]);
    expect(res.message).toBe(NO_INVENTORY_DOCUMENTS);
    expect(prisma.serialBatchAllocation.findMany).not.toHaveBeenCalled();
    expect(prisma.product.findMany).not.toHaveBeenCalled();
  });

  it('refuses an unknown document type', async () => {
    const svc = new SerialBatchManagementService(makePrisma());
    await expect(
      svc.search(CID, { kind: 'batch', operation: 'delete', documentTypes: ['nope'] }),
    ).rejects.toThrow('Unknown document type(s): nope');
  });

  it('refuses an item range in the wrong order', async () => {
    const svc = new SerialBatchManagementService(makePrisma());
    await expect(
      svc.search(CID, {
        kind: 'serial',
        operation: 'complete',
        documentTypes: ['delivery'],
        itemFrom: 'A10',
        itemTo: 'A9',
      }),
    ).rejects.toThrow('Item No. "From" must not be after "To".');
  });

  it('refuses a date range in the wrong order', async () => {
    const svc = new SerialBatchManagementService(makePrisma());
    await expect(
      svc.search(CID, {
        kind: 'serial',
        operation: 'update',
        documentTypes: ['delivery'],
        dateFrom: '2026-12-10',
        dateTo: '2026-12-01',
      }),
    ).rejects.toThrow('Date "From" must not be after "To".');
  });

  it.each(['update', 'complete', 'delete'] as const)(
    'refuses %s until inventory documents exist',
    async (op) => {
      const svc = new SerialBatchManagementService(makePrisma());
      await expect(
        svc.apply(CID, op, { kind: 'serial', documentType: 'delivery', rows: [{}] }),
      ).rejects.toThrow(NO_INVENTORY_DOCUMENTS);
    },
  );
});

describe('Item deletion with serial numbers or batches', () => {
  const storage = { put: jest.fn(), get: jest.fn(), delete: jest.fn(), signedUrl: jest.fn(), driver: 'local' as const };
  const config = { get: jest.fn((_k: string, d: unknown) => d) };
  const makeItems = (prisma: any) =>
    new ItemsService(prisma, new PriceListsService(prisma), config as any, storage);

  it('is blocked while the item has serial numbers', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue({ id: 'item-s', companyId: CID, itemCode: 'S001', name: 'Scanner' });
    prisma.itemSerial.count.mockResolvedValue(3);
    const err = await makeItems(prisma).remove(CID, 'item-s').catch((e) => e);
    expect(err).toBeInstanceOf(ConflictException);
    expect(err.message).toMatch(/3 serial number\(s\) and 0 batch\(es\)/);
    expect(prisma.product.delete).not.toHaveBeenCalled();
  });

  it('is blocked while the item has batches', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue({ id: 'item-b', companyId: CID, itemCode: 'B001', name: 'Paint' });
    prisma.itemBatch.count.mockResolvedValue(1);
    await expect(makeItems(prisma).remove(CID, 'item-b')).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.product.delete).not.toHaveBeenCalled();
  });

  it('goes ahead when there are none', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue({ id: 'item-1', companyId: CID, itemCode: 'A001', name: 'Widget' });
    await makeItems(prisma).remove(CID, 'item-1');
    expect(prisma.product.delete).toHaveBeenCalledWith({ where: { id: 'item-1' } });
  });
});

const catItem = (id: string, code: string, status = 'ACTIVE') => ({
  id,
  itemCode: code,
  name: code,
  status,
  itemGroupId: null,
  properties: [],
  preferredVendorId: null,
  description: null,
});

describe('Global Update to BP catalog numbers (G1, G2)', () => {
  const setup = () => {
    const prisma = makePrisma();
    prisma.businessPartner.findFirst.mockResolvedValue({ id: 'src', cardCode: 'V001' });
    prisma.businessPartner.findMany.mockImplementation((args: any) =>
      Promise.resolve(
        args?.where?.isActive
          ? [{ id: 't1', cardCode: 'C001', cardName: 'One', cardType: 'CUSTOMER', groupId: null, properties: null }]
          : [],
      ),
    );
    return prisma;
  };

  it('uses one source row per item: the default one', async () => {
    const prisma = setup();
    prisma.bpCatalogNumber.findMany.mockImplementation((args: any) => {
      if (args?.where?.bpId === 'src')
        return Promise.resolve([
          { bpId: 'src', itemId: 'i1', catalogNo: 'OLDER', isDefault: false, createdAt: new Date(1), item: catItem('i1', 'A1') },
          { bpId: 'src', itemId: 'i1', catalogNo: 'DEF', isDefault: true, createdAt: new Date(2), item: catItem('i1', 'A1') },
        ]);
      return Promise.resolve([]);
    });
    const svc = new ItemManagementService(prisma);
    const res = await svc.globalUpdate(CID, { mode: 'preview', sourceBpId: 'src', replace: 'all' } as any);
    expect(res.changes).toHaveLength(1);
    expect(res.changes[0]).toEqual(expect.objectContaining({ itemId: 'i1', catalogNo: 'DEF', action: 'add' }));
  });

  it('uses the oldest source row when none is the default, and skips inactive items', async () => {
    const prisma = setup();
    prisma.bpCatalogNumber.findMany.mockImplementation((args: any) => {
      if (args?.where?.bpId === 'src')
        return Promise.resolve([
          { bpId: 'src', itemId: 'i1', catalogNo: 'FIRST', isDefault: false, createdAt: new Date(1), item: catItem('i1', 'A1') },
          { bpId: 'src', itemId: 'i1', catalogNo: 'SECOND', isDefault: false, createdAt: new Date(2), item: catItem('i1', 'A1') },
          { bpId: 'src', itemId: 'i2', catalogNo: 'GONE', isDefault: true, createdAt: new Date(3), item: catItem('i2', 'A2', 'INACTIVE') },
        ]);
      return Promise.resolve([]);
    });
    const svc = new ItemManagementService(prisma);
    const res = await svc.globalUpdate(CID, { mode: 'preview', sourceBpId: 'src', replace: 'all' } as any);
    expect(res.changes.map((c) => c.catalogNo)).toEqual(['FIRST']);
  });

  it('apply removes every row for the BP and item, then writes one default row', async () => {
    const prisma = setup();
    prisma.bpCatalogNumber.findMany.mockImplementation((args: any) => {
      if (args?.where?.bpId === 'src')
        return Promise.resolve([
          { bpId: 'src', itemId: 'i1', catalogNo: 'NEW', isDefault: true, createdAt: new Date(1), item: catItem('i1', 'A1') },
        ]);
      if (args?.where?.bpId?.in)
        return Promise.resolve(
          args.select
            ? [
                { bpId: 't1', itemId: 'i1', catalogNo: 'X' },
                { bpId: 't1', itemId: 'i1', catalogNo: 'Y' },
              ]
            : [
                { bpId: 't1', itemId: 'i1', catalogNo: 'X', isDefault: true },
                { bpId: 't1', itemId: 'i1', catalogNo: 'Y', isDefault: true },
              ],
        );
      return Promise.resolve([]);
    });
    const svc = new ItemManagementService(prisma);
    const res = await svc.globalUpdate(CID, { mode: 'apply', sourceBpId: 'src', replace: 'all' } as any);
    expect(res.summary.replace).toBe(1);
    expect(prisma.bpCatalogNumber.deleteMany).toHaveBeenCalledWith({
      where: { companyId: CID, bpId: 't1', itemId: 'i1' },
    });
    expect(prisma.bpCatalogNumber.create).toHaveBeenCalledTimes(1);
    expect(prisma.bpCatalogNumber.create.mock.calls[0][0].data).toEqual(
      expect.objectContaining({ bpId: 't1', itemId: 'i1', catalogNo: 'NEW', isDefault: true }),
    );
  });

  it('apply refuses a catalog number the target BP already uses on another item', async () => {
    const prisma = setup();
    prisma.bpCatalogNumber.findMany.mockImplementation((args: any) => {
      if (args?.where?.bpId === 'src')
        return Promise.resolve([
          { bpId: 'src', itemId: 'i1', catalogNo: 'K1', isDefault: true, createdAt: new Date(1), item: catItem('i1', 'A1') },
        ]);
      if (args?.where?.bpId?.in && args.select?.catalogNo)
        return Promise.resolve([{ bpId: 't1', itemId: 'i9', catalogNo: 'k1' }]);
      return Promise.resolve([]);
    });
    prisma.product.findMany.mockResolvedValue([
      { id: 'i1', itemCode: 'A1', name: 'A1' },
      { id: 'i9', itemCode: 'A9', name: 'A9' },
    ]);
    prisma.businessPartner.findFirst
      .mockResolvedValueOnce({ id: 'src', cardCode: 'V001' })
      .mockResolvedValueOnce({ cardCode: 'C001' });
    const svc = new ItemManagementService(prisma);
    const err = await svc
      .globalUpdate(CID, { mode: 'apply', sourceBpId: 'src', replace: 'all' } as any)
      .catch((e) => e);
    expect(err).toBeInstanceOf(ConflictException);
    expect(err.message).toMatch(/C001/);
    expect(err.message).toMatch(/A9/);
    expect(err.message).toMatch(/A1/);
    expect(prisma.bpCatalogNumber.create).not.toHaveBeenCalled();
  });
});

describe('BP catalog numbers (G2, G3, G5)', () => {
  const owned = (prisma: any) => {
    prisma.businessPartner.count.mockResolvedValue(1);
    prisma.product.count.mockResolvedValue(1);
  };

  it('refuses one catalog number on two items of the same BP', async () => {
    const prisma = makePrisma();
    owned(prisma);
    prisma.product.findMany.mockImplementation((args: any) =>
      Promise.resolve(
        args?.where?.status === 'INACTIVE'
          ? []
          : [
              { id: 'i1', itemCode: 'A1', name: 'A1' },
              { id: 'i2', itemCode: 'A2', name: 'A2' },
            ],
      ),
    );
    prisma.businessPartner.findFirst.mockResolvedValue({ cardCode: 'C001' });
    const svc = new ItemManagementService(prisma);
    const err = await svc
      .saveCatalog(CID, { bpId: 'bp1' }, [
        { bpId: 'bp1', itemId: 'i1', catalogNo: 'X1' },
        { bpId: 'bp1', itemId: 'i2', catalogNo: 'x1' },
      ] as any)
      .catch((e) => e);
    expect(err).toBeInstanceOf(ConflictException);
    expect(err.message).toMatch(/on item A1 and on item A2/);
    expect(prisma.bpCatalogNumber.createMany).not.toHaveBeenCalled();
  });

  it('refuses a clash with a row saved from the other tab', async () => {
    const prisma = makePrisma();
    owned(prisma);
    prisma.bpCatalogNumber.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ bpId: 'bp1', itemId: 'i7', catalogNo: 'Z' }]);
    prisma.product.findMany.mockResolvedValue([]);
    prisma.businessPartner.findFirst.mockResolvedValue({ cardCode: 'C001' });
    const svc = new ItemManagementService(prisma);
    await expect(
      svc.saveCatalog(CID, { itemId: 'i1' }, [{ bpId: 'bp1', itemId: 'i1', catalogNo: 'Z' }] as any),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('makes the oldest row the default when a BP and item have none', async () => {
    const prisma = makePrisma();
    owned(prisma);
    const svc = new ItemManagementService(prisma);
    await svc.saveCatalog(CID, { bpId: 'bp1' }, [
      { bpId: 'bp1', itemId: 'i1', catalogNo: 'FIRST' },
      { bpId: 'bp1', itemId: 'i1', catalogNo: 'SECOND' },
      { bpId: 'bp1', itemId: 'i2', catalogNo: 'OTHER' },
    ] as any);
    const data = prisma.bpCatalogNumber.createMany.mock.calls[0][0].data;
    expect(data.map((d: any) => [d.catalogNo, d.isDefault])).toEqual([
      ['FIRST', true],
      ['SECOND', false],
      ['OTHER', true],
    ]);
  });

  it('keeps the existing default when rows are saved again', async () => {
    const prisma = makePrisma();
    owned(prisma);
    prisma.bpCatalogNumber.findMany.mockResolvedValueOnce([
      { bpId: 'bp1', itemId: 'i1', catalogNo: 'FIRST', isDefault: false, createdAt: new Date(1) },
      { bpId: 'bp1', itemId: 'i1', catalogNo: 'SECOND', isDefault: true, createdAt: new Date(2) },
    ]);
    const svc = new ItemManagementService(prisma);
    await svc.saveCatalog(CID, { bpId: 'bp1' }, [
      { bpId: 'bp1', itemId: 'i1', catalogNo: 'FIRST' },
      { bpId: 'bp1', itemId: 'i1', catalogNo: 'SECOND' },
    ] as any);
    const data = prisma.bpCatalogNumber.createMany.mock.calls[0][0].data;
    expect(data.map((d: any) => [d.catalogNo, d.isDefault])).toEqual([
      ['FIRST', false],
      ['SECOND', true],
    ]);
  });

  it('refuses a new row for an inactive item', async () => {
    const prisma = makePrisma();
    owned(prisma);
    prisma.product.findMany.mockResolvedValueOnce([{ itemCode: 'OLD1', name: 'Old' }]);
    const svc = new ItemManagementService(prisma);
    await expect(
      svc.saveCatalog(CID, { bpId: 'bp1' }, [{ bpId: 'bp1', itemId: 'i1', catalogNo: 'N' }] as any),
    ).rejects.toThrow('Item OLD1 is inactive and cannot be selected.');
  });

  it('refuses a new row for an inactive business partner', async () => {
    const prisma = makePrisma();
    owned(prisma);
    prisma.businessPartner.findMany.mockResolvedValueOnce([{ cardCode: 'C-OFF' }]);
    const svc = new ItemManagementService(prisma);
    await expect(
      svc.saveCatalog(CID, { itemId: 'i1' }, [{ bpId: 'bp9', itemId: 'i1', catalogNo: 'N' }] as any),
    ).rejects.toThrow('Business partner C-OFF is inactive and cannot be selected.');
  });

  it('keeps an unchanged row even when its item is now inactive', async () => {
    const prisma = makePrisma();
    owned(prisma);
    prisma.bpCatalogNumber.findMany.mockResolvedValueOnce([
      { bpId: 'bp1', itemId: 'i1', catalogNo: 'KEEP', isDefault: true, createdAt: new Date(1) },
    ]);
    const svc = new ItemManagementService(prisma);
    await svc.saveCatalog(CID, { bpId: 'bp1' }, [{ bpId: 'bp1', itemId: 'i1', catalogNo: 'KEEP' }] as any);
    const inactiveChecks = prisma.product.findMany.mock.calls.filter(
      (c: any[]) => c[0]?.where?.status === 'INACTIVE',
    );
    expect(inactiveChecks).toHaveLength(0);
    expect(prisma.bpCatalogNumber.createMany).toHaveBeenCalled();
  });
});

describe('Alternative items (G5)', () => {
  it('refuses a newly added inactive alternative', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue({ id: 'item-1', itemCode: 'A001', name: 'W' });
    prisma.product.count.mockResolvedValue(1);
    prisma.product.findMany.mockResolvedValueOnce([{ itemCode: 'A002', name: 'Old' }]);
    const svc = new ItemManagementService(prisma);
    await expect(
      svc.saveAlternatives(CID, 'item-1', [{ altItemId: 'item-2' }]),
    ).rejects.toThrow('Item A002 is inactive and cannot be selected.');
    expect(prisma.alternativeItem.createMany).not.toHaveBeenCalled();
  });

  it('keeps an existing alternative that has since become inactive', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue({ id: 'item-1', itemCode: 'A001', name: 'W' });
    prisma.product.count.mockResolvedValue(1);
    prisma.alternativeItem.findMany.mockResolvedValueOnce([{ altItemId: 'item-2' }]);
    const svc = new ItemManagementService(prisma);
    await svc.saveAlternatives(CID, 'item-1', [{ altItemId: 'item-2' }]);
    const inactiveChecks = prisma.product.findMany.mock.calls.filter(
      (c: any[]) => c[0]?.where?.status === 'INACTIVE',
    );
    expect(inactiveChecks).toHaveLength(0);
  });
});

describe('Valuation method range (G6)', () => {
  it('refuses Item No. From after To', async () => {
    const svc = new ItemManagementService(makePrisma());
    await expect(
      svc.listValuation(CID, { itemFrom: 'A10', itemTo: 'A2' }),
    ).rejects.toThrow('Item No. "From" must not be after "To".');
  });
});

describe('Print BP Catalog Number setting (G4)', () => {
  const user = { sub: 'user-1', companyId: CID } as any;

  it('reads the inventory setting, false by default', async () => {
    const settings = { get: jest.fn().mockResolvedValue(false), upsertGroup: jest.fn() };
    const ctrl = new ItemManagementController({} as any, settings as any);
    await expect(ctrl.catalogSettings(user)).resolves.toEqual({ printBpCatalogNo: false });
    expect(settings.get).toHaveBeenCalledWith(CID, INVENTORY_SETTINGS_GROUP, PRINT_BP_CATALOG_KEY, false);
  });

  it('saves it in the inventory settings group', async () => {
    const settings = {
      get: jest.fn(),
      upsertGroup: jest.fn().mockResolvedValue({ printBpCatalogNo: true }),
    };
    const ctrl = new ItemManagementController({} as any, settings as any);
    await expect(ctrl.saveCatalogSettings(user, { printBpCatalogNo: true })).resolves.toEqual({
      printBpCatalogNo: true,
    });
    expect(settings.upsertGroup).toHaveBeenCalledWith(CID, 'user-1', {
      group: 'inventory',
      values: { printBpCatalogNo: true },
    });
  });
});
