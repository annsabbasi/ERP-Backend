import { serialBatchDocumentHooks } from '../../financials/document-printing/document-type-registry';

export const SERIAL_BATCH_DOCUMENT_TABS = [
  'Purchasing - A/P',
  'Sales - A/R',
  'Inventory Posting',
] as const;
export type SerialBatchDocumentTab = (typeof SERIAL_BATCH_DOCUMENT_TABS)[number];

export interface SerialBatchDocumentType {
  key: string;
  label: string;
  tab: SerialBatchDocumentTab;
}

export const SERIAL_BATCH_DOCUMENT_TYPES: readonly SerialBatchDocumentType[] = [
  { key: 'goods_receipt_po', label: 'Goods Receipt PO', tab: 'Purchasing - A/P' },
  { key: 'goods_return_request', label: 'Goods Return Request', tab: 'Purchasing - A/P' },
  { key: 'goods_return', label: 'Goods Return', tab: 'Purchasing - A/P' },
  { key: 'ap_invoice', label: 'A/P Invoices', tab: 'Purchasing - A/P' },
  { key: 'ap_credit_memo', label: 'A/P Credit Memos', tab: 'Purchasing - A/P' },
  { key: 'delivery', label: 'Delivery', tab: 'Sales - A/R' },
  { key: 'return_request', label: 'Return Request', tab: 'Sales - A/R' },
  { key: 'return', label: 'Return', tab: 'Sales - A/R' },
  { key: 'ar_invoice', label: 'A/R Invoices', tab: 'Sales - A/R' },
  { key: 'ar_credit_memo', label: 'A/R Credit Memos', tab: 'Sales - A/R' },
  { key: 'goods_receipt', label: 'Goods Receipt', tab: 'Inventory Posting' },
  { key: 'goods_issue', label: 'Goods Issue', tab: 'Inventory Posting' },
  { key: 'inventory_transfer', label: 'Inventory Transfer', tab: 'Inventory Posting' },
  { key: 'inventory_posting', label: 'Inventory Posting', tab: 'Inventory Posting' },
];

export function serialBatchDocumentTypeList() {
  return SERIAL_BATCH_DOCUMENT_TYPES.map((t) => ({
    ...t,
    available: !!serialBatchDocumentHooks(t.key),
  }));
}
