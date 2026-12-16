import { Prisma } from '@prisma/client';
import type { PrismaService } from '../../prisma/prisma.service';
import type {
  DocumentPrintingSearchDto,
  PrintableDocumentType,
} from './document-printing.dto';

export type PrintingModule = 'financials' | 'inventory';
export const PRINTING_MODULES: readonly PrintingModule[] = [
  'financials',
  'inventory',
];

export type PartnerKind = 'CUSTOMER' | 'VENDOR' | 'ANY' | 'NONE';

export interface TypeDef {
  label: string;
  module: PrintingModule;
  available: boolean;
  permission: string;
  partner: PartnerKind;
  hasAccount: boolean;
  seriesDocType: string | null;
}

export const INVENTORY_DOCUMENT_TYPES = [
  'goods_receipt',
  'goods_issue',
  'inventory_transfer_request',
  'inventory_transfer',
  'inventory_counting',
  'inventory_posting',
  'inventory_opening_balance',
  'inventory_revaluation',
  'pick_list',
] as const satisfies readonly PrintableDocumentType[];
export type InventoryDocumentType = (typeof INVENTORY_DOCUMENT_TYPES)[number];

export const TRANSFER_DOCUMENT_TYPES: readonly InventoryDocumentType[] = [
  'inventory_transfer_request',
  'inventory_transfer',
];

const inventoryType = (label: string, partner: PartnerKind): TypeDef => ({
  label,
  module: 'inventory',
  available: false,
  permission: 'inventory.view',
  partner,
  hasAccount: false,
  seriesDocType: null,
});

export const DOCUMENT_TYPE_DEFS: Record<PrintableDocumentType, TypeDef> = {
  journal_entry: {
    label: 'Journal Entry',
    module: 'financials',
    available: true,
    permission: 'financials.journal.view',
    partner: 'ANY',
    hasAccount: true,
    seriesDocType: 'journal_entry',
  },
  ar_invoice: {
    label: 'A/R Invoice',
    module: 'financials',
    available: true,
    permission: 'financials.ar.view',
    partner: 'CUSTOMER',
    hasAccount: true,
    seriesDocType: null,
  },
  incoming_payment: {
    label: 'Incoming Payment',
    module: 'financials',
    available: true,
    permission: 'financials.ar.view',
    partner: 'CUSTOMER',
    hasAccount: true,
    seriesDocType: null,
  },
  ap_invoice: {
    label: 'A/P Invoice',
    module: 'financials',
    available: true,
    permission: 'financials.ap.view',
    partner: 'VENDOR',
    hasAccount: true,
    seriesDocType: null,
  },
  outgoing_payment: {
    label: 'Outgoing Payment',
    module: 'financials',
    available: true,
    permission: 'financials.ap.view',
    partner: 'VENDOR',
    hasAccount: true,
    seriesDocType: null,
  },
  budget_scenario: {
    label: 'Budget Scenario',
    module: 'financials',
    available: true,
    permission: 'financials.budget.view',
    partner: 'ANY',
    hasAccount: true,
    seriesDocType: null,
  },
  goods_receipt: inventoryType('Goods Receipt', 'NONE'),
  goods_issue: inventoryType('Goods Issue', 'NONE'),
  inventory_transfer_request: inventoryType('Inventory Transfer Request', 'ANY'),
  inventory_transfer: inventoryType('Inventory Transfer', 'ANY'),
  inventory_counting: inventoryType('Inventory Counting', 'NONE'),
  inventory_posting: inventoryType('Inventory Posting', 'NONE'),
  inventory_opening_balance: inventoryType('Inventory Opening Balance', 'NONE'),
  inventory_revaluation: inventoryType('Inventory Revaluation', 'NONE'),
  pick_list: inventoryType('Pick List', 'NONE'),
};

export const isInventoryDocumentType = (
  type: string,
): type is InventoryDocumentType =>
  (INVENTORY_DOCUMENT_TYPES as readonly string[]).includes(type);

export interface PrintCandidate {
  id: string;
  number: string;
  postingDate: Date;
  bpCode: string | null;
  bpName: string | null;
  total: Prisma.Decimal;
  currency: string;
  status: string;
  isCancelled: boolean;
}

export interface PrintPartner {
  code: string;
  name: string;
  email: string | null;
  phone: string | null;
  taxId: string | null;
  address: string | null;
}

export interface PrintableDocument {
  id: string;
  documentType: PrintableDocumentType;
  title: string;
  number: string;
  postingDate: Date;
  dueDate: Date | null;
  reference: string | null;
  remarks: string | null;
  currency: string;
  status: string;
  isDraft: boolean;
  isCancelled: boolean;
  printCount: number;
  partner: PrintPartner | null;
  columns: string[];
  lines: string[][];
  totals: { label: string; value: string }[];
}

export interface PrintLoaderContext {
  prisma: PrismaService;
  companyId: string;
}

export interface CandidateQuery {
  dto: DocumentPrintingSearchDto;
  bpIds: string[] | null;
  postingDate?: Prisma.DateTimeFilter;
  take: number;
}

export interface InventoryPrintLine {
  itemCode: string;
  description: string;
  quantity: Prisma.Decimal;
  uom: string | null;
  warehouse?: string | null;
  fromWarehouse?: string | null;
  toWarehouse?: string | null;
  price: Prisma.Decimal;
  total: Prisma.Decimal;
}

export interface InventoryPrintSource {
  id: string;
  number: string;
  postingDate: Date;
  dueDate?: Date | null;
  reference?: string | null;
  remarks?: string | null;
  currency: string;
  status: string;
  isCancelled: boolean;
  partner?: PrintPartner | null;
  lines: InventoryPrintLine[];
  documentTotal: Prisma.Decimal;
}

export interface InventoryDocumentPrinting {
  loadCandidates(
    ctx: PrintLoaderContext,
    query: CandidateQuery,
  ): Promise<PrintCandidate[]>;
  loadPrintable(
    ctx: PrintLoaderContext,
    ids: string[],
  ): Promise<InventoryPrintSource[]>;
  existingIds(ctx: PrintLoaderContext, ids: string[]): Promise<string[]>;
}

export interface SerialBatchLineQuery {
  itemIds: string[];
  dateFrom?: Date;
  dateTo?: Date;
}

export interface SerialBatchDocumentLine {
  documentId: string;
  documentLineId: string;
  documentNumber: string;
  postingDate: Date;
  itemId: string;
  warehouseId: string;
  quantity: Prisma.Decimal;
}

export interface SerialBatchDocumentHooks {
  lines(
    ctx: PrintLoaderContext,
    query: SerialBatchLineQuery,
  ): Promise<SerialBatchDocumentLine[]>;
}

export interface InventoryDocumentRegistration {
  seriesDocType: string;
  printing: InventoryDocumentPrinting;
  serialBatch?: SerialBatchDocumentHooks;
}

const printingRegistry = new Map<
  InventoryDocumentType,
  InventoryDocumentPrinting
>();
const serialBatchRegistry = new Map<string, SerialBatchDocumentHooks>();

export function registerInventoryDocument(
  type: InventoryDocumentType,
  registration: InventoryDocumentRegistration,
): void {
  if (!isInventoryDocumentType(type)) {
    throw new Error(`${String(type)} is not an inventory document type`);
  }
  if (!registration.seriesDocType?.trim()) {
    throw new Error(`${type} must name its numbering-series document type`);
  }
  const p = registration.printing;
  if (
    typeof p?.loadCandidates !== 'function' ||
    typeof p.loadPrintable !== 'function' ||
    typeof p.existingIds !== 'function'
  ) {
    throw new Error(
      `${type} must register loadCandidates, loadPrintable and existingIds`,
    );
  }
  printingRegistry.set(type, p);
  if (registration.serialBatch)
    registerSerialBatchDocument(type, registration.serialBatch);
  DOCUMENT_TYPE_DEFS[type].seriesDocType = registration.seriesDocType.trim();
  DOCUMENT_TYPE_DEFS[type].available = true;
}

export function registerSerialBatchDocument(
  documentType: string,
  hooks: SerialBatchDocumentHooks,
): void {
  if (typeof hooks?.lines !== 'function') {
    throw new Error(`${documentType} must register its serial/batch lines`);
  }
  serialBatchRegistry.set(documentType, hooks);
}

export function inventoryDocumentPrinting(
  type: InventoryDocumentType,
): InventoryDocumentPrinting | undefined {
  return printingRegistry.get(type);
}

export function serialBatchDocumentHooks(
  documentType: string,
): SerialBatchDocumentHooks | undefined {
  return serialBatchRegistry.get(documentType);
}

const money = (d: Prisma.Decimal) => d.toFixed(2);
const qty = (d: Prisma.Decimal) => d.toDecimalPlaces(4).toString();

export function buildInventoryPrintable(
  type: InventoryDocumentType,
  src: InventoryPrintSource,
): PrintableDocument {
  const transfer = TRANSFER_DOCUMENT_TYPES.includes(type);
  const columns = transfer
    ? [
        'Item No.',
        'Description',
        'Quantity',
        'UoM',
        'From Warehouse',
        'To Warehouse',
        'Price',
        'Total',
      ]
    : ['Item No.', 'Description', 'Quantity', 'UoM', 'Warehouse', 'Price', 'Total'];
  const lines = src.lines.map((l) => {
    const head = [l.itemCode, l.description, qty(l.quantity), l.uom ?? ''];
    const whs = transfer
      ? [l.fromWarehouse ?? '', l.toWarehouse ?? '']
      : [l.warehouse ?? ''];
    return [...head, ...whs, money(l.price), money(l.total)];
  });
  return {
    id: src.id,
    documentType: type,
    title: DOCUMENT_TYPE_DEFS[type].label,
    number: src.number,
    postingDate: src.postingDate,
    dueDate: src.dueDate ?? null,
    reference: src.reference ?? null,
    remarks: src.remarks ?? null,
    currency: src.currency,
    status: src.status,
    isDraft: false,
    isCancelled: src.isCancelled,
    printCount: 0,
    partner: src.partner ?? null,
    columns,
    lines,
    totals: [{ label: 'Document Total', value: money(src.documentTotal) }],
  };
}
