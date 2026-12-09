import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  DocumentPrintingService,
  internalNumberOf,
  propertySet,
} from './document-printing.service';

/**
 * Document Printing finds posted documents by the Selection Criteria window's
 * filters and keeps SAP's Printed / E-Mailed flags. These prove the filters
 * that run in memory (internal number, printed, e-mailed, BP properties), the
 * per-type permission check, and that confirming a print bumps the flag and
 * is audited. Prisma, AuditService and ConfigService are mocked.
 */

const D = (v: number | string) => new Prisma.Decimal(v);
const COMPANY_ID = 'company-1';
const day = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

const user = (
  permissions: string[] = ['financials.journal.view', 'financials.ar.view'],
) => ({
  sub: 'user-1',
  email: 'u@example.com',
  companyId: COMPANY_ID,
  isSuperAdmin: false,
  roleType: 'USER',
  departmentId: null,
  branchId: null,
  permissions,
  enabledModuleSlugs: ['financials'],
});

const entry = (
  id: string,
  number: string,
  date: string,
  status = 'POSTED',
) => ({
  id,
  number,
  date: day(date),
  totalDebit: D(100),
  currency: 'USD',
  status,
  lines: [],
});

function makeService(
  opts: {
    entries?: ReturnType<typeof entry>[];
    invoices?: unknown[];
    partners?: { id: string; properties: unknown }[];
    statuses?: { documentId: string; printCount: number; emailCount: number }[];
    layouts?: Record<string, unknown>[];
    formats?: Record<string, unknown>[];
    myLayout?: string;
    companyMail?: boolean;
  } = {},
) {
  const prisma = {
    journalEntry: { findMany: jest.fn().mockResolvedValue(opts.entries ?? []) },
    aRInvoice: { findMany: jest.fn().mockResolvedValue(opts.invoices ?? []) },
    businessPartner: {
      findMany: jest.fn().mockResolvedValue(opts.partners ?? []),
    },
    documentOutputStatus: {
      findMany: jest.fn().mockResolvedValue(
        (opts.statuses ?? []).map((s) => ({
          ...s,
          lastPrintedAt: null,
          lastEmailedAt: null,
        })),
      ),
      upsert: jest.fn((args: unknown) => args),
    },
    $transaction: jest.fn((ops: unknown[]) => Promise.resolve(ops)),
    company: { findUnique: jest.fn().mockResolvedValue({ name: 'Acme Ltd' }) },
    printLayout: {
      findMany: jest.fn(({ where }: { where: { documentType: string } }) =>
        Promise.resolve(
          (opts.layouts ?? []).filter(
            (l) => l.documentType === where.documentType,
          ),
        ),
      ),
      findFirst: jest.fn(({ where }: { where: { id: string } }) =>
        Promise.resolve(
          (opts.layouts ?? []).find((l) => l.id === where.id) ?? null,
        ),
      ),
    },
    exportFormat: {
      findMany: jest.fn().mockResolvedValue(opts.formats ?? []),
      findFirst: jest.fn(({ where }: { where: { id: string } }) =>
        Promise.resolve(
          (opts.formats ?? []).find((f) => f.id === where.id) ?? null,
        ),
      ),
    },
    userPreference: {
      findFirst: jest
        .fn()
        .mockResolvedValue(opts.myLayout ? { value: opts.myLayout } : null),
    },
  };
  const audit = { record: jest.fn().mockResolvedValue(undefined) };
  const config = { get: jest.fn() };
  const sendMail = jest.fn().mockResolvedValue({});
  const serverPrint = {
    get: jest
      .fn()
      .mockResolvedValue({ enabled: false, host: '', fromAddress: '' }),
    transportFor: jest
      .fn()
      .mockResolvedValue(
        opts.companyMail
          ? { transporter: { sendMail }, from: 'office@acme.test' }
          : null,
      ),
  };
  const service = new DocumentPrintingService(
    prisma as never,
    audit as never,
    config as never,
    serverPrint as never,
  );
  return { service, prisma, audit, sendMail };
}

const postedEntry = (id: string, number: string) => ({
  id,
  number,
  date: day('2026-09-02'),
  dueDate: null,
  ref1: null,
  ref2: null,
  reference: null,
  description: '<script>alert(1)</script>',
  currency: 'USD',
  status: 'POSTED',
  totalDebit: D(100),
  totalCredit: D(100),
  lines: [
    {
      account: { code: '1000', name: 'Cash' },
      bp: null,
      description: '=HYPERLINK("http://x")',
      debit: D(100),
      credit: D(0),
    },
  ],
});

const openInvoice = (id: string) => ({
  id,
  number: 'INV-1',
  issueDate: day('2026-09-02'),
  dueDate: null,
  notes: null,
  currency: 'USD',
  status: 'OPEN',
  subtotal: D(100),
  tax: D(0),
  total: D(100),
  paid: D(0),
  bp: {
    cardCode: 'C1',
    cardName: 'Buyer <b>Co</b>',
    email: 'ap@buyer.test',
    phone1: null,
    federalTaxId: null,
    addresses: [],
  },
  lines: [
    {
      description: 'Widget',
      quantity: D(1),
      unitPrice: D(100),
      taxPercent: null,
      tax: D(0),
      lineTotal: D(100),
    },
  ],
});

const layout = (
  id: string,
  heading: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  documentType: 'journal_entry',
  name: id,
  isDefault: false,
  requiredAuthorization: null,
  definition: {
    version: 1,
    page: { size: 'A4', orientation: 'portrait', marginMm: 10 },
    font: { family: 'sans', sizePt: 10 },
    blocks: [
      { type: 'text', text: heading },
      { type: 'lines' },
      { type: 'fields', items: [{ label: 'Remarks', field: 'remarks' }] },
    ],
  },
  ...extra,
});

describe('internalNumberOf', () => {
  it.each([
    ['JE-000123', 123],
    ['INV-2026-0042', 42],
    ['42', 42],
    ['BILL-7A', 7],
    ['NO-DIGITS', null],
  ])('%s → %s', (number, expected) => {
    expect(internalNumberOf(number)).toBe(expected);
  });
});

describe('propertySet', () => {
  it('reads the object and array shapes and ignores unset properties', () => {
    expect([...propertySet({ '1': true, '2': false, '5': 'Y' })]).toEqual([
      1, 5,
    ]);
    expect([...propertySet([3, '4'])]).toEqual([3, 4]);
    expect(propertySet(null).size).toBe(0);
  });
});

describe('DocumentPrintingService.search', () => {
  it('drops drafts in the query and filters by internal number in memory', async () => {
    const { service, prisma } = makeService({
      entries: [
        entry('a', 'JE-000010', '2026-09-02'),
        entry('b', 'JE-000020', '2026-09-03'),
        entry('c', 'JE-000030', '2026-09-04'),
      ],
    });

    const res = await service.search(user(), {
      documentType: 'journal_entry',
      postingDateFrom: '2026-09-01',
      postingDateTo: '2026-09-25',
      internalNumberFrom: 15,
      internalNumberTo: 30,
    });

    expect(res.rows.map((r) => r.number)).toEqual(['JE-000020', 'JE-000030']);
    const where = prisma.journalEntry.findMany.mock.calls[0][0].where;
    expect(where.status).toEqual({ not: 'DRAFT' });
    expect(where.date.gte).toEqual(day('2026-09-01'));
    expect(where.date.lte).toEqual(new Date('2026-09-25T23:59:59.999Z'));
  });

  it('"Only Documents Still to Be Printed" hides printed ones and flags the rest', async () => {
    const { service } = makeService({
      entries: [
        entry('a', 'JE-1', '2026-09-02'),
        entry('b', 'JE-2', '2026-09-03'),
      ],
      statuses: [{ documentId: 'a', printCount: 2, emailCount: 0 }],
    });

    const all = await service.search(user(), { documentType: 'journal_entry' });
    expect(all.rows.map((r) => [r.id, r.printed, r.printCount])).toEqual([
      ['a', true, 2],
      ['b', false, 0],
    ]);

    const pending = await service.search(user(), {
      documentType: 'journal_entry',
      onlyNotPrinted: true,
    });
    expect(pending.rows.map((r) => r.id)).toEqual(['b']);
  });

  it('BP properties with "and" need every property; "or" needs one', async () => {
    const partners = [
      { id: 'bp-1', properties: { '1': true, '2': true } },
      { id: 'bp-2', properties: { '1': true } },
    ];
    const and = makeService({ partners });
    await and.service.search(user(), {
      documentType: 'ar_invoice',
      properties: [1, 2],
      propertiesMode: 'and',
    });
    expect(and.prisma.aRInvoice.findMany.mock.calls[0][0].where.bpId).toEqual({
      in: ['bp-1'],
    });

    const or = makeService({ partners });
    await or.service.search(user(), {
      documentType: 'ar_invoice',
      properties: [1, 2],
      propertiesMode: 'or',
    });
    expect(or.prisma.aRInvoice.findMany.mock.calls[0][0].where.bpId).toEqual({
      in: ['bp-1', 'bp-2'],
    });
  });

  it('returns nothing without querying documents when no partner matches', async () => {
    const { service, prisma } = makeService({ partners: [] });
    const res = await service.search(user(), {
      documentType: 'ar_invoice',
      bpCodeFrom: 'C9',
      bpCodeTo: 'C9',
    });
    expect(res.rows).toEqual([]);
    expect(prisma.aRInvoice.findMany).not.toHaveBeenCalled();
  });

  it('refuses a "From" after its "To"', async () => {
    const { service } = makeService();
    await expect(
      service.search(user(), {
        documentType: 'journal_entry',
        accountFrom: '5000',
        accountTo: '1000',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('needs the view right of the document type', async () => {
    const { service } = makeService();
    await expect(
      service.search(user(['financials.journal.view']), {
        documentType: 'ap_invoice',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('DocumentPrintingService.mark', () => {
  it('bumps the print count of every document and writes one audit event', async () => {
    const { service, prisma, audit } = makeService({
      entries: [
        entry('a', 'JE-1', '2026-09-02'),
        entry('b', 'JE-2', '2026-09-03'),
      ],
    });

    const res = await service.mark(
      user(),
      'journal_entry',
      ['a', 'b', 'a'],
      'print',
    );

    expect(res.marked).toBe(2);
    expect(prisma.documentOutputStatus.upsert).toHaveBeenCalledTimes(2);
    const first = prisma.documentOutputStatus.upsert.mock.calls[0][0] as {
      create: { printCount: number };
      update: { printCount: unknown };
    };
    expect(first.create.printCount).toBe(1);
    expect(first.update.printCount).toEqual({ increment: 1 });
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'document.printed',
        refType: 'journal_entry',
      }),
    );
  });

  it('refuses ids that are not (or no longer) printable', async () => {
    const { service, prisma } = makeService({
      entries: [entry('a', 'JE-1', '2026-09-02')],
    });
    await expect(
      service.mark(user(), 'journal_entry', ['a', 'gone'], 'print'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.documentOutputStatus.upsert).not.toHaveBeenCalled();
  });
});

describe('DocumentPrintingService output with layouts', () => {
  it("uses the user's own default over the company default and escapes every value", async () => {
    const { service } = makeService({
      entries: [postedEntry('a', 'JE-1')] as never,
      layouts: [
        layout('company', 'COMPANY LAYOUT', { isDefault: true }),
        layout('mine', 'MY LAYOUT'),
      ],
      myLayout: 'mine',
    });
    const res = await service.render(user(), 'journal_entry', ['a']);
    expect(res.layoutId).toBe('mine');
    const html = res.documents[0].html;
    expect(html).toContain('MY LAYOUT');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain("default-src 'none'");
  });

  it('passes over a default behind an authorization the user lacks, and refuses it when asked for', async () => {
    const guarded = layout('guarded', 'GUARDED', {
      isDefault: true,
      requiredAuthorization: 'CHEQUES',
    });
    const { service } = makeService({
      entries: [postedEntry('a', 'JE-1')] as never,
      layouts: [guarded],
    });
    const res = await service.render(user(), 'journal_entry', ['a']);
    expect(res.layoutId).toBeNull();
    expect(res.documents[0].html).not.toContain('GUARDED');
    await expect(
      service.render(user(), 'journal_entry', ['a'], 'guarded'),
    ).rejects.toBeInstanceOf(ForbiddenException);

    const allowed = await service.render(
      user(['financials.journal.view', 'custom.CHEQUES.view']),
      'journal_entry',
      ['a'],
      'guarded',
    );
    expect(allowed.layoutId).toBe('guarded');
  });

  it('e-mails what the server renders, through the company mail server, ignoring client HTML', async () => {
    const { service, sendMail } = makeService({
      invoices: [openInvoice('inv-1')],
      companyMail: true,
    });
    const res = await service.email(user(), {
      documentType: 'ar_invoice',
      documents: [{ id: 'inv-1', html: '<script>steal()</script>' }],
    });
    expect(res.sent).toBe(1);
    const mail = sendMail.mock.calls[0][0] as {
      from: string;
      to: string;
      html: string;
    };
    expect(mail.from).toBe('office@acme.test');
    expect(mail.to).toBe('ap@buyer.test');
    expect(mail.html).not.toContain('steal()');
    expect(mail.html).toContain('Buyer &lt;b&gt;Co&lt;/b&gt;');
  });

  it('refuses to e-mail when neither the company nor the server has a mail server', async () => {
    const { service } = makeService({ invoices: [openInvoice('inv-1')] });
    await expect(
      service.email(user(), {
        documentType: 'ar_invoice',
        documents: [{ id: 'inv-1' }],
      }),
    ).rejects.toThrow('E-mail is not configured');
  });

  it('exports CSV with formula-looking cells neutralised and is audited', async () => {
    const { service, audit } = makeService({
      entries: [postedEntry('a', 'JE-1')] as never,
      formats: [
        {
          id: 'fmt',
          code: 'JE_CSV',
          documentType: 'journal_entry',
          fileType: 'CSV',
          isActive: true,
          definition: {
            delimiter: ',',
            includeHeader: true,
            fields: [
              { source: 'number', header: 'Number' },
              { source: 'line.2', header: 'Remarks' },
              { source: 'line.3', header: 'Debit' },
            ],
          },
        },
      ],
    });
    const file = await service.exportDocuments(user(), {
      documentType: 'journal_entry',
      ids: ['a'],
      formatId: 'fmt',
    });
    expect(file.mimeType).toBe('text/csv');
    expect(file.content).toBe(
      'Number,Remarks,Debit\r\nJE-1,"\'=HYPERLINK(""http://x"")",100.00\r\n',
    );
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'document.exported' }),
    );
  });

  it('refuses an export format made for another document type', async () => {
    const { service } = makeService({
      entries: [postedEntry('a', 'JE-1')] as never,
      formats: [
        {
          id: 'fmt',
          code: 'AR',
          documentType: 'ar_invoice',
          fileType: 'CSV',
          isActive: true,
          definition: { fields: [{ source: 'number', header: 'N' }] },
        },
      ],
    });
    await expect(
      service.exportDocuments(user(), {
        documentType: 'journal_entry',
        ids: ['a'],
        formatId: 'fmt',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
