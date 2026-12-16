import { Prisma } from '@prisma/client';
import { DocumentPrintingService } from './document-printing.service';
import {
  DOCUMENT_TYPE_DEFS,
  InventoryDocumentPrinting,
  buildInventoryPrintable,
  inventoryDocumentPrinting,
  registerInventoryDocument,
  serialBatchDocumentHooks,
} from './document-type-registry';

const D = (v: number | string) => new Prisma.Decimal(v);
const COMPANY_ID = 'company-1';
const SERIES_ID = '0b8a4f3e-2b1c-4d5e-8f9a-0b1c2d3e4f5a';

const user = {
  sub: 'user-1',
  email: 'u@example.com',
  companyId: COMPANY_ID,
  isSuperAdmin: false,
  roleType: 'USER',
  departmentId: null,
  branchId: null,
  permissions: ['inventory.view'],
  enabledModuleSlugs: ['inventory'],
};

const source = (id: string, number: string) => ({
  id,
  number,
  postingDate: new Date('2026-12-01T00:00:00Z'),
  currency: 'USD',
  status: 'POSTED',
  isCancelled: false,
  lines: [
    {
      itemCode: 'A001',
      description: 'Widget',
      quantity: D(2),
      uom: 'EA',
      warehouse: '01',
      fromWarehouse: '01',
      toWarehouse: '02',
      price: D(5),
      total: D(10),
    },
  ],
  documentTotal: D(10),
});

const printing: InventoryDocumentPrinting = {
  loadCandidates: jest.fn().mockResolvedValue([
    {
      id: 'g1',
      number: 'GR-000007',
      postingDate: new Date('2026-12-01T00:00:00Z'),
      bpCode: null,
      bpName: null,
      total: D(10),
      currency: 'USD',
      status: 'POSTED',
      isCancelled: false,
    },
  ]),
  loadPrintable: jest.fn().mockResolvedValue([source('g1', 'GR-000007')]),
  existingIds: jest.fn().mockResolvedValue(['g1']),
};

function makeService() {
  const prisma = {
    numberingSeries: { count: jest.fn().mockResolvedValue(1) },
    documentOutputStatus: {
      findMany: jest.fn().mockResolvedValue([]),
      upsert: jest.fn(),
    },
    $transaction: jest.fn((ops: unknown[]) => Promise.resolve(ops)),
  };
  const audit = { record: jest.fn() };
  const service = new DocumentPrintingService(
    prisma as never,
    audit as never,
    { get: jest.fn() } as never,
  );
  return { service, prisma, audit };
}

describe('registerInventoryDocument (Stage 2 contract)', () => {
  it('refuses a non-inventory type and incomplete loaders', () => {
    expect(() =>
      registerInventoryDocument('journal_entry' as never, {
        seriesDocType: 'x',
        printing,
      }),
    ).toThrow('is not an inventory document type');
    expect(() =>
      registerInventoryDocument('goods_issue', {
        seriesDocType: '',
        printing,
      }),
    ).toThrow('numbering-series');
    expect(() =>
      registerInventoryDocument('goods_issue', {
        seriesDocType: 'goods_issue',
        printing: { loadCandidates: jest.fn() } as never,
      }),
    ).toThrow('loadCandidates, loadPrintable and existingIds');
    expect(DOCUMENT_TYPE_DEFS.goods_issue.available).toBe(false);
  });

  it('makes the type available, sets its series type and its serial/batch hooks', () => {
    const lines = jest.fn().mockResolvedValue([]);
    registerInventoryDocument('goods_receipt', {
      seriesDocType: 'goods_receipt',
      printing,
      serialBatch: { lines },
    });
    expect(DOCUMENT_TYPE_DEFS.goods_receipt.available).toBe(true);
    expect(DOCUMENT_TYPE_DEFS.goods_receipt.seriesDocType).toBe('goods_receipt');
    expect(inventoryDocumentPrinting('goods_receipt')).toBe(printing);
    expect(serialBatchDocumentHooks('goods_receipt')?.lines).toBe(lines);
  });

  it('search runs the registered loader and checks the series against its type', async () => {
    const { service, prisma } = makeService();
    const res = await service.search(
      user,
      { documentType: 'goods_receipt', seriesId: SERIES_ID, postingDateFrom: '2026-12-01' },
      'inventory',
    );
    expect(prisma.numberingSeries.count).toHaveBeenCalledWith({
      where: { id: SERIES_ID, companyId: COMPANY_ID, documentType: 'goods_receipt' },
    });
    expect(res.rows.map((r) => [r.number, r.internalNumber])).toEqual([
      ['GR-000007', 7],
    ]);
    const [ctx, query] = (printing.loadCandidates as jest.Mock).mock.calls[0];
    expect(ctx.companyId).toBe(COMPANY_ID);
    expect(query.dto.seriesId).toBe(SERIES_ID);
    expect(query.postingDate.gte).toEqual(new Date('2026-12-01T00:00:00.000Z'));

    prisma.numberingSeries.count.mockResolvedValue(0);
    await expect(
      service.search(user, { documentType: 'goods_receipt', seriesId: SERIES_ID }, 'inventory'),
    ).rejects.toThrow('does not belong to Goods Receipt');
  });

  it('rejects BP filters on a partner-less type and account filters on every inventory type', async () => {
    const { service } = makeService();
    await expect(
      service.search(user, { documentType: 'goods_receipt', bpCodeFrom: 'C1' }, 'inventory'),
    ).rejects.toThrow('carries no business partner');
    await expect(
      service.search(
        user,
        { documentType: 'goods_receipt', properties: [1], propertiesMode: 'and' },
        'inventory',
      ),
    ).rejects.toThrow('carries no business partner');
    await expect(
      service.search(user, { documentType: 'goods_receipt', accountFrom: '1000' }, 'inventory'),
    ).rejects.toThrow('cannot be filtered by G/L account');
  });

  it('documents are laid out with the inventory columns and a document total', async () => {
    const { service } = makeService();
    const docs = await service.documents(user, 'goods_receipt', ['g1'], 'inventory');
    expect(docs[0].columns).toEqual([
      'Item No.', 'Description', 'Quantity', 'UoM', 'Warehouse', 'Price', 'Total',
    ]);
    expect(docs[0].lines[0]).toEqual(['A001', 'Widget', '2', 'EA', '01', '5.00', '10.00']);
    expect(docs[0].totals).toEqual([{ label: 'Document Total', value: '10.00' }]);
    expect(docs[0].title).toBe('Goods Receipt');
  });

  it('transfers print From and To warehouses', () => {
    const doc = buildInventoryPrintable('inventory_transfer', source('t1', 'IT-1'));
    expect(doc.columns).toEqual([
      'Item No.', 'Description', 'Quantity', 'UoM', 'From Warehouse', 'To Warehouse', 'Price', 'Total',
    ]);
    expect(doc.lines[0]).toEqual(['A001', 'Widget', '2', 'EA', '01', '02', '5.00', '10.00']);
  });

  it('mark records the output and audits it under the inventory module', async () => {
    const { service, prisma, audit } = makeService();
    const res = await service.mark(user, 'goods_receipt', ['g1'], 'print', 'inventory');
    expect(res.marked).toBe(1);
    expect(prisma.documentOutputStatus.upsert).toHaveBeenCalledTimes(1);
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ module: 'inventory', refType: 'goods_receipt' }),
    );
  });

  it('a registered inventory type is still refused on the financials route', async () => {
    const { service } = makeService();
    await expect(
      service.search(user, { documentType: 'goods_receipt' }, 'financials'),
    ).rejects.toThrow('is not a financials document');
  });
});
