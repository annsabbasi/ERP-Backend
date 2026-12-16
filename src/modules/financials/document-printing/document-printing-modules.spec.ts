import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DocumentPrintingService } from './document-printing.service';
import {
  DOCUMENT_TYPE_DEFS,
  INVENTORY_DOCUMENT_TYPES,
} from './document-type-registry';
import { PRINTABLE_DOCUMENT_TYPES } from './document-printing.dto';

const COMPANY_ID = 'company-1';

const user = (permissions: string[]) => ({
  sub: 'user-1',
  email: 'u@example.com',
  companyId: COMPANY_ID,
  isSuperAdmin: false,
  roleType: 'USER',
  departmentId: null,
  branchId: null,
  permissions,
  enabledModuleSlugs: ['financials', 'inventory'],
});

const ALL = user([
  'financials.journal.view',
  'financials.ar.view',
  'financials.ap.view',
  'financials.budget.view',
  'inventory.view',
]);

function makeService() {
  const prisma = {
    company: { findUnique: jest.fn().mockResolvedValue({ name: 'Acme' }) },
    numberingSeries: {
      findMany: jest.fn().mockResolvedValue([
        { id: 's-1', name: 'Primary', isDefault: true, documentType: 'journal_entry' },
      ]),
      count: jest.fn().mockResolvedValue(0),
    },
    businessPartnerGroup: { findMany: jest.fn().mockResolvedValue([]) },
    companySetting: { findMany: jest.fn().mockResolvedValue([]) },
    journalEntry: { findMany: jest.fn().mockResolvedValue([]) },
    aRInvoice: { findMany: jest.fn().mockResolvedValue([]) },
    businessPartner: { findMany: jest.fn().mockResolvedValue([]) },
    documentOutputStatus: {
      findMany: jest.fn().mockResolvedValue([]),
      upsert: jest.fn(),
    },
    $transaction: jest.fn((ops: unknown[]) => Promise.resolve(ops)),
  };
  const audit = { record: jest.fn() };
  const config = { get: jest.fn() };
  const service = new DocumentPrintingService(
    prisma as never,
    audit as never,
    config as never,
  );
  return { service, prisma, audit };
}

describe('Document type registry', () => {
  it('lists every DTO type once, with a module and the new flags', () => {
    expect(Object.keys(DOCUMENT_TYPE_DEFS).sort()).toEqual(
      [...PRINTABLE_DOCUMENT_TYPES].sort(),
    );
    for (const def of Object.values(DOCUMENT_TYPE_DEFS)) {
      expect(['financials', 'inventory']).toContain(def.module);
      expect(['CUSTOMER', 'VENDOR', 'ANY', 'NONE']).toContain(def.partner);
      expect(typeof def.available).toBe('boolean');
      expect(typeof def.hasAccount).toBe('boolean');
    }
  });

  it('adds the nine inventory types, unavailable, on inventory.view', () => {
    expect(INVENTORY_DOCUMENT_TYPES).toHaveLength(9);
    for (const t of INVENTORY_DOCUMENT_TYPES) {
      const def = DOCUMENT_TYPE_DEFS[t];
      expect(def.module).toBe('inventory');
      expect(def.available).toBe(false);
      expect(def.permission).toBe('inventory.view');
      expect(def.hasAccount).toBe(false);
      const expected = ['inventory_transfer', 'inventory_transfer_request'].includes(t)
        ? 'ANY'
        : 'NONE';
      expect(def.partner).toBe(expected);
    }
  });
});

describe('DocumentPrintingService — module scoping', () => {
  it('inventory lookups return only inventory types, all unavailable', async () => {
    const { service, prisma } = makeService();
    const res = await service.lookups(ALL, 'inventory');
    expect(res.module).toBe('inventory');
    expect(res.documentTypes.map((t) => t.key)).toEqual([
      ...INVENTORY_DOCUMENT_TYPES,
    ]);
    expect(res.documentTypes.every((t) => t.available === false)).toBe(true);
    expect(res.documentTypes.every((t) => t.allowed)).toBe(true);
    expect(res.seriesByType).toEqual({});
    expect(prisma.numberingSeries.findMany).not.toHaveBeenCalled();
  });

  it('inventory lookups mark types the user may not view', async () => {
    const { service } = makeService();
    const res = await service.lookups(user(['financials.journal.view']), 'inventory');
    expect(res.documentTypes.every((t) => t.allowed === false)).toBe(true);
  });

  it('financial lookups keep the six financial types and group series by type', async () => {
    const { service, prisma } = makeService();
    const res = await service.lookups(ALL, 'financials');
    expect(res.documentTypes.map((t) => t.key)).toEqual([
      'journal_entry',
      'ar_invoice',
      'incoming_payment',
      'ap_invoice',
      'outgoing_payment',
      'budget_scenario',
    ]);
    expect(res.documentTypes.every((t) => t.available)).toBe(true);
    expect(res.seriesByType).toEqual({
      journal_entry: [{ id: 's-1', name: 'Primary', isDefault: true }],
    });
    expect(
      prisma.numberingSeries.findMany.mock.calls[0][0].where.documentType,
    ).toEqual({ in: ['journal_entry'] });
  });

  it('the inventory route rejects a financial type on every method', async () => {
    const { service, prisma } = makeService();
    await expect(
      service.search(ALL, { documentType: 'journal_entry' }, 'inventory'),
    ).rejects.toThrow('is not a inventory document');
    await expect(
      service.documents(ALL, 'ar_invoice', ['a'], 'inventory'),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.mark(ALL, 'journal_entry', ['a'], 'print', 'inventory'),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.email(
        ALL,
        { documentType: 'journal_entry', documents: [{ id: 'a', html: 'x' }] },
        'inventory',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.journalEntry.findMany).not.toHaveBeenCalled();
  });

  it('the financials route rejects an inventory type on every method', async () => {
    const { service } = makeService();
    await expect(
      service.search(ALL, { documentType: 'goods_receipt' }, 'financials'),
    ).rejects.toThrow('is not a financials document');
    await expect(
      service.search(ALL, { documentType: 'goods_receipt' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.documents(ALL, 'goods_issue', ['a']),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.mark(ALL, 'pick_list', ['a'], 'print'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('an unavailable inventory type returns 400 "not available yet"', async () => {
    const { service } = makeService();
    for (const t of INVENTORY_DOCUMENT_TYPES) {
      await expect(
        service.search(ALL, { documentType: t }, 'inventory'),
      ).rejects.toThrow(`${DOCUMENT_TYPE_DEFS[t].label} is not available yet`);
    }
    await expect(
      service.documents(ALL, 'goods_receipt', ['a'], 'inventory'),
    ).rejects.toThrow('not available yet');
    await expect(
      service.mark(ALL, 'goods_receipt', ['a'], 'email', 'inventory'),
    ).rejects.toThrow('not available yet');
  });

  it('checks the module before the permission', async () => {
    const { service } = makeService();
    await expect(
      service.search(user([]), { documentType: 'goods_receipt' }, 'inventory'),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.search(user([]), { documentType: 'journal_entry' }, 'financials'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('refuses a series on a type without a numbering series', async () => {
    const { service } = makeService();
    await expect(
      service.search(ALL, {
        documentType: 'ar_invoice',
        seriesId: '0b8a4f3e-2b1c-4d5e-8f9a-0b1c2d3e4f5a',
      }),
    ).rejects.toThrow('Series cannot be chosen for A/R Invoice');
  });

  it('checks a journal series belongs to the company and the type', async () => {
    const { service, prisma } = makeService();
    const seriesId = '0b8a4f3e-2b1c-4d5e-8f9a-0b1c2d3e4f5a';
    await expect(
      service.search(ALL, { documentType: 'journal_entry', seriesId }),
    ).rejects.toThrow('does not belong to Journal Entry');
    expect(prisma.numberingSeries.count).toHaveBeenCalledWith({
      where: { id: seriesId, companyId: COMPANY_ID, documentType: 'journal_entry' },
    });

    prisma.numberingSeries.count.mockResolvedValue(1);
    await service.search(ALL, { documentType: 'journal_entry', seriesId });
    expect(prisma.journalEntry.findMany.mock.calls[0][0].where.seriesId).toBe(
      seriesId,
    );
  });

  it('keeps a financial A/R search unchanged when no series is given', async () => {
    const { service, prisma } = makeService();
    prisma.aRInvoice.findMany.mockResolvedValue([
      {
        id: 'i1',
        number: 'INV-1',
        issueDate: new Date('2026-09-01T00:00:00Z'),
        total: new Prisma.Decimal(10),
        currency: 'USD',
        status: 'POSTED',
        bp: { cardCode: 'C1', cardName: 'One' },
      },
    ]);
    const res = await service.search(ALL, {
      documentType: 'ar_invoice',
      accountFrom: '1000',
    });
    expect(prisma.numberingSeries.count).not.toHaveBeenCalled();
    expect(res.rows.map((r) => r.number)).toEqual(['INV-1']);
    expect(
      prisma.aRInvoice.findMany.mock.calls[0][0].where.journalEntry,
    ).toEqual({ lines: { some: { account: { code: { gte: '1000' } } } } });
  });
});
