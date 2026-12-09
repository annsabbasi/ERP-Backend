import { BadRequestException } from '@nestjs/common';

/**
 * The print layout format (Report and Layout Manager).
 *
 * A layout is data, never markup: a page setup and an ordered list of blocks,
 * each naming document fields from a fixed list. Rendering escapes every
 * value, builds its CSS only from the enums and bounded numbers below, and
 * stamps a Content-Security-Policy that allows no script and no remote
 * resource, so neither a layout nor a document value can put either into the
 * output.
 *
 * Version 1:
 *
 *   {
 *     "version": 1,
 *     "page":  { "size": "A4" | "Letter", "orientation": "portrait" | "landscape", "marginMm": 5..40 },
 *     "font":  { "family": "sans" | "serif" | "mono", "sizePt": 7..16 },
 *     "watermarkDrafts": true,
 *     "blocks": [
 *       { "type": "heading", "text"?: string, "field"?: Field, "align"?: Align },
 *       { "type": "fields", "columns"?: 1 | 2, "items": [{ "label": string, "field": Field }] },
 *       { "type": "lines", "columns"?: number[], "showHeader"?: boolean },
 *       { "type": "totals" },
 *       { "type": "text", "text": string, "align"?: Align },
 *       { "type": "spacer", "heightMm": 1..100 },
 *       { "type": "divider" }
 *     ]
 *   }
 *
 * `lines.columns` picks document columns by position (0-based); omitted means
 * all of them. Text is at most 500 characters, labels 80, blocks 100.
 */

export const LAYOUT_FIELDS = [
  'company.name',
  'title',
  'number',
  'postingDate',
  'dueDate',
  'reference',
  'remarks',
  'currency',
  'status',
  'partner.code',
  'partner.name',
  'partner.email',
  'partner.phone',
  'partner.taxId',
  'partner.address',
] as const;
export type LayoutField = (typeof LAYOUT_FIELDS)[number];

type Align = 'left' | 'center' | 'right';
const ALIGNS: Align[] = ['left', 'center', 'right'];

export type LayoutBlock =
  | { type: 'heading'; text?: string; field?: LayoutField; align?: Align }
  | {
      type: 'fields';
      columns?: 1 | 2;
      items: { label: string; field: LayoutField }[];
    }
  | { type: 'lines'; columns?: number[]; showHeader?: boolean }
  | { type: 'totals' }
  | { type: 'text'; text: string; align?: Align }
  | { type: 'spacer'; heightMm: number }
  | { type: 'divider' };

export interface PrintLayoutDefinition {
  version: 1;
  page: {
    size: 'A4' | 'Letter';
    orientation: 'portrait' | 'landscape';
    marginMm: number;
  };
  font: { family: 'sans' | 'serif' | 'mono'; sizePt: number };
  watermarkDrafts?: boolean;
  blocks: LayoutBlock[];
}

/** What a layout is filled from: the document-printing shape plus the company name. */
export interface LayoutDocument {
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
  partner: {
    code: string;
    name: string;
    email: string | null;
    phone: string | null;
    taxId: string | null;
    address: string | null;
  } | null;
  columns: string[];
  lines: string[][];
  totals: { label: string; value: string }[];
}

export const DEFAULT_LAYOUT: PrintLayoutDefinition = {
  version: 1,
  page: { size: 'A4', orientation: 'portrait', marginMm: 15 },
  font: { family: 'sans', sizePt: 10 },
  watermarkDrafts: true,
  blocks: [
    { type: 'heading', field: 'company.name', align: 'left' },
    { type: 'heading', field: 'title', align: 'right' },
    {
      type: 'fields',
      columns: 2,
      items: [
        { label: 'Number', field: 'number' },
        { label: 'Date', field: 'postingDate' },
        { label: 'Due date', field: 'dueDate' },
        { label: 'Reference', field: 'reference' },
        { label: 'Partner', field: 'partner.name' },
        { label: 'Partner code', field: 'partner.code' },
        { label: 'Address', field: 'partner.address' },
        { label: 'Tax ID', field: 'partner.taxId' },
      ],
    },
    { type: 'divider' },
    { type: 'lines', showHeader: true },
    { type: 'totals' },
    { type: 'spacer', heightMm: 6 },
    {
      type: 'fields',
      columns: 1,
      items: [{ label: 'Remarks', field: 'remarks' }],
    },
  ],
};

/** What the layout editor previews against: every field filled, two lines, a draft. */
export const SAMPLE_DOCUMENT: LayoutDocument = {
  title: 'Sample Document',
  number: 'SAMPLE-0001',
  postingDate: new Date(Date.UTC(2026, 0, 15)),
  dueDate: new Date(Date.UTC(2026, 1, 14)),
  reference: 'REF-123',
  remarks: 'Remarks entered on the document appear here.',
  currency: 'USD',
  status: 'OPEN',
  isDraft: true,
  isCancelled: false,
  partner: {
    code: 'C0001',
    name: 'Sample Customer Ltd.',
    email: 'accounts@example.com',
    phone: '+1 555 0100',
    taxId: 'TAX-000123',
    address: '1 Sample Street, Sample City',
  },
  columns: ['Account', 'Description', 'Debit', 'Credit'],
  lines: [
    ['1100', 'First line', '250.00', ''],
    ['4000', 'Second line', '', '250.00'],
  ],
  totals: [{ label: 'Total', value: '250.00' }],
};

const MAX_BLOCKS = 100;
const MAX_TEXT = 500;
const MAX_LABEL = 80;
const MAX_FIELD_ITEMS = 40;
const MAX_LINE_COLUMNS = 30;

// ── Validation ───────────────────────────────────────────────────────────────

/** Returns the definition as a clean object, or throws listing every problem. */
export function validateLayoutDefinition(raw: unknown): PrintLayoutDefinition {
  const problems: string[] = [];
  const obj = asObject(raw, 'definition', problems);
  if (!obj) throw invalid(problems);
  onlyKeys(
    obj,
    ['version', 'page', 'font', 'watermarkDrafts', 'blocks'],
    'definition',
    problems,
  );

  if (obj.version !== 1) problems.push('definition.version must be 1');

  const page = asObject(obj.page, 'page', problems);
  if (page)
    onlyKeys(page, ['size', 'orientation', 'marginMm'], 'page', problems);
  const size = oneOf(
    page?.size,
    ['A4', 'Letter'] as const,
    'page.size',
    problems,
  );
  const orientation = oneOf(
    page?.orientation,
    ['portrait', 'landscape'] as const,
    'page.orientation',
    problems,
  );
  const marginMm = boundedInt(page?.marginMm, 5, 40, 'page.marginMm', problems);

  const font = asObject(obj.font, 'font', problems);
  if (font) onlyKeys(font, ['family', 'sizePt'], 'font', problems);
  const family = oneOf(
    font?.family,
    ['sans', 'serif', 'mono'] as const,
    'font.family',
    problems,
  );
  const sizePt = boundedInt(font?.sizePt, 7, 16, 'font.sizePt', problems);

  if (
    obj.watermarkDrafts !== undefined &&
    typeof obj.watermarkDrafts !== 'boolean'
  ) {
    problems.push('watermarkDrafts must be true or false');
  }

  const blocks: LayoutBlock[] = [];
  if (!Array.isArray(obj.blocks)) {
    problems.push('blocks must be a list');
  } else if (obj.blocks.length > MAX_BLOCKS) {
    problems.push(`blocks may have at most ${MAX_BLOCKS} entries`);
  } else {
    obj.blocks.forEach((b, i) => {
      const block = validateBlock(b, `blocks[${i}]`, problems);
      if (block) blocks.push(block);
    });
  }

  if (problems.length) throw invalid(problems);
  return {
    version: 1,
    page: { size: size!, orientation: orientation!, marginMm: marginMm! },
    font: { family: family!, sizePt: sizePt! },
    ...(obj.watermarkDrafts !== undefined
      ? { watermarkDrafts: obj.watermarkDrafts as boolean }
      : {}),
    blocks,
  };
}

function validateBlock(
  raw: unknown,
  path: string,
  problems: string[],
): LayoutBlock | null {
  const b = asObject(raw, path, problems);
  if (!b) return null;
  switch (b.type) {
    case 'heading': {
      onlyKeys(b, ['type', 'text', 'field', 'align'], path, problems);
      const text =
        b.text === undefined
          ? undefined
          : boundedText(b.text, MAX_TEXT, `${path}.text`, problems);
      const field =
        b.field === undefined
          ? undefined
          : oneOf(b.field, LAYOUT_FIELDS, `${path}.field`, problems);
      if (text === undefined && field === undefined)
        problems.push(`${path} needs text or a field`);
      const align =
        b.align === undefined
          ? undefined
          : oneOf(b.align, ALIGNS, `${path}.align`, problems);
      return {
        type: 'heading',
        ...(text !== undefined ? { text } : {}),
        ...(field ? { field } : {}),
        ...(align ? { align } : {}),
      };
    }
    case 'fields': {
      onlyKeys(b, ['type', 'columns', 'items'], path, problems);
      const columns =
        b.columns === undefined
          ? undefined
          : oneOf(b.columns, [1, 2] as const, `${path}.columns`, problems);
      const items: { label: string; field: LayoutField }[] = [];
      if (
        !Array.isArray(b.items) ||
        b.items.length === 0 ||
        b.items.length > MAX_FIELD_ITEMS
      ) {
        problems.push(`${path}.items must list 1 to ${MAX_FIELD_ITEMS} fields`);
      } else {
        b.items.forEach((it, j) => {
          const item = asObject(it, `${path}.items[${j}]`, problems);
          if (!item) return;
          onlyKeys(item, ['label', 'field'], `${path}.items[${j}]`, problems);
          const label = boundedText(
            item.label,
            MAX_LABEL,
            `${path}.items[${j}].label`,
            problems,
          );
          const field = oneOf(
            item.field,
            LAYOUT_FIELDS,
            `${path}.items[${j}].field`,
            problems,
          );
          if (label !== undefined && field) items.push({ label, field });
        });
      }
      return { type: 'fields', ...(columns ? { columns } : {}), items };
    }
    case 'lines': {
      onlyKeys(b, ['type', 'columns', 'showHeader'], path, problems);
      let columns: number[] | undefined;
      if (b.columns !== undefined) {
        if (
          !Array.isArray(b.columns) ||
          b.columns.length > MAX_LINE_COLUMNS ||
          !b.columns.every(
            (c) =>
              Number.isInteger(c) &&
              (c as number) >= 0 &&
              (c as number) < MAX_LINE_COLUMNS,
          )
        ) {
          problems.push(
            `${path}.columns must be column positions from 0 to ${MAX_LINE_COLUMNS - 1}`,
          );
        } else {
          columns = b.columns as number[];
        }
      }
      if (b.showHeader !== undefined && typeof b.showHeader !== 'boolean') {
        problems.push(`${path}.showHeader must be true or false`);
      }
      return {
        type: 'lines',
        ...(columns ? { columns } : {}),
        ...(typeof b.showHeader === 'boolean'
          ? { showHeader: b.showHeader }
          : {}),
      };
    }
    case 'totals':
      onlyKeys(b, ['type'], path, problems);
      return { type: 'totals' };
    case 'text': {
      onlyKeys(b, ['type', 'text', 'align'], path, problems);
      const text = boundedText(b.text, MAX_TEXT, `${path}.text`, problems);
      const align =
        b.align === undefined
          ? undefined
          : oneOf(b.align, ALIGNS, `${path}.align`, problems);
      return text === undefined
        ? null
        : { type: 'text', text, ...(align ? { align } : {}) };
    }
    case 'spacer': {
      onlyKeys(b, ['type', 'heightMm'], path, problems);
      const heightMm = boundedInt(
        b.heightMm,
        1,
        100,
        `${path}.heightMm`,
        problems,
      );
      return heightMm === undefined ? null : { type: 'spacer', heightMm };
    }
    case 'divider':
      onlyKeys(b, ['type'], path, problems);
      return { type: 'divider' };
    default:
      problems.push(
        `${path}.type must be one of heading, fields, lines, totals, text, spacer, divider`,
      );
      return null;
  }
}

function asObject(
  v: unknown,
  path: string,
  problems: string[],
): Record<string, unknown> | null {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) {
    problems.push(`${path} must be an object`);
    return null;
  }
  return v as Record<string, unknown>;
}

function onlyKeys(
  obj: Record<string, unknown>,
  allowed: string[],
  path: string,
  problems: string[],
) {
  for (const k of Object.keys(obj)) {
    if (!allowed.includes(k))
      problems.push(`${path}.${k} is not part of the layout format`);
  }
}

function oneOf<T extends string | number>(
  v: unknown,
  allowed: readonly T[],
  path: string,
  problems: string[],
): T | undefined {
  if (allowed.includes(v as T)) return v as T;
  problems.push(`${path} must be one of ${allowed.join(', ')}`);
  return undefined;
}

function boundedInt(
  v: unknown,
  min: number,
  max: number,
  path: string,
  problems: string[],
): number | undefined {
  if (typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max)
    return v;
  problems.push(`${path} must be a whole number from ${min} to ${max}`);
  return undefined;
}

function boundedText(
  v: unknown,
  max: number,
  path: string,
  problems: string[],
): string | undefined {
  if (typeof v === 'string' && v.length <= max) return v;
  problems.push(`${path} must be text of at most ${max} characters`);
  return undefined;
}

function invalid(problems: string[]) {
  return new BadRequestException({
    message: 'The layout is not valid.',
    problems,
  });
}

// ── Rendering ────────────────────────────────────────────────────────────────

const FONT_STACKS: Record<PrintLayoutDefinition['font']['family'], string> = {
  sans: 'Arial, Helvetica, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: 'Consolas, "Courier New", monospace',
};

/** Escapes text for HTML element content and attribute values. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fieldValue(
  doc: LayoutDocument,
  companyName: string,
  field: LayoutField,
): string {
  switch (field) {
    case 'company.name':
      return companyName;
    case 'postingDate':
      return isoDate(doc.postingDate);
    case 'dueDate':
      return doc.dueDate ? isoDate(doc.dueDate) : '';
    case 'title':
    case 'number':
    case 'currency':
    case 'status':
      return doc[field] ?? '';
    case 'reference':
    case 'remarks':
      return doc[field] ?? '';
    default: {
      const key = field.slice('partner.'.length) as keyof NonNullable<
        LayoutDocument['partner']
      >;
      return doc.partner?.[key] ?? '';
    }
  }
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** One complete HTML document for one printed document. */
export function renderLayout(
  def: PrintLayoutDefinition,
  doc: LayoutDocument,
  companyName: string,
): string {
  return renderLayoutPages(
    def,
    [doc],
    companyName,
    `${doc.title} ${doc.number}`,
  );
}

/**
 * One HTML document holding several printed documents, each starting on a
 * new page and carrying its own watermark, so a print job is a single file.
 */
export function renderLayoutPages(
  def: PrintLayoutDefinition,
  docs: LayoutDocument[],
  companyName: string,
  title: string,
): string {
  const css = [
    `@page{size:${def.page.size} ${def.page.orientation};margin:${def.page.marginMm}mm}`,
    `body{font-family:${FONT_STACKS[def.font.family]};font-size:${def.font.sizePt}pt;color:#000;margin:0}`,
    'h2{margin:0 0 2mm}',
    '.a-left{text-align:left}.a-center{text-align:center}.a-right{text-align:right}',
    '.fields{display:grid;gap:1mm 6mm;margin:2mm 0}.fields.c1{grid-template-columns:1fr}.fields.c2{grid-template-columns:1fr 1fr}',
    '.f .l{font-weight:bold}',
    'table{border-collapse:collapse;width:100%;margin:2mm 0}',
    '.lines th,.lines td{border:1px solid #999;padding:1mm 2mm;text-align:left}',
    '.totals{width:auto;margin-left:auto}.totals th{text-align:right;padding:1mm 3mm}.totals td{text-align:right;padding:1mm 2mm}',
    '.doc{position:relative;break-after:page}.doc:last-child{break-after:auto}',
    '.wm{position:absolute;top:60mm;left:0;right:0;text-align:center;font-size:60pt;color:rgba(0,0,0,.08);transform:rotate(-30deg);pointer-events:none}',
  ].join('');

  return [
    '<!DOCTYPE html><html><head><meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">`,
    `<title>${escapeHtml(title)}</title>`,
    `<style>${css}</style></head><body>`,
    docs
      .map(
        (doc) =>
          `<section class="doc">${layoutBody(def, doc, companyName)}</section>`,
      )
      .join(''),
    '</body></html>',
  ].join('');
}

function layoutBody(
  def: PrintLayoutDefinition,
  doc: LayoutDocument,
  companyName: string,
): string {
  const e = (s: string) => escapeHtml(s);
  const parts: string[] = [];

  for (const block of def.blocks) {
    switch (block.type) {
      case 'heading': {
        const text = block.field
          ? fieldValue(doc, companyName, block.field)
          : (block.text ?? '');
        parts.push(`<h2 class="a-${block.align ?? 'left'}">${e(text)}</h2>`);
        break;
      }
      case 'fields': {
        const cells = block.items
          .map(
            (it) =>
              `<div class="f"><span class="l">${e(it.label)}</span> <span class="v">${e(fieldValue(doc, companyName, it.field))}</span></div>`,
          )
          .join('');
        parts.push(`<div class="fields c${block.columns ?? 1}">${cells}</div>`);
        break;
      }
      case 'lines': {
        const picks = (block.columns ?? doc.columns.map((_, i) => i)).filter(
          (i) => i < doc.columns.length,
        );
        const head =
          block.showHeader === false
            ? ''
            : `<thead><tr>${picks.map((i) => `<th>${e(doc.columns[i])}</th>`).join('')}</tr></thead>`;
        const body = doc.lines
          .map(
            (row) =>
              `<tr>${picks.map((i) => `<td>${e(row[i] ?? '')}</td>`).join('')}</tr>`,
          )
          .join('');
        parts.push(
          `<table class="lines">${head}<tbody>${body}</tbody></table>`,
        );
        break;
      }
      case 'totals':
        parts.push(
          `<table class="totals"><tbody>${doc.totals
            .map((t) => `<tr><th>${e(t.label)}</th><td>${e(t.value)}</td></tr>`)
            .join('')}</tbody></table>`,
        );
        break;
      case 'text':
        parts.push(
          `<p class="a-${block.align ?? 'left'}">${e(block.text)}</p>`,
        );
        break;
      case 'spacer':
        parts.push(`<div style="height:${block.heightMm}mm"></div>`);
        break;
      case 'divider':
        parts.push('<hr>');
        break;
    }
  }

  const watermark = doc.isCancelled
    ? 'CANCELLED'
    : def.watermarkDrafts !== false && doc.isDraft
      ? 'DRAFT'
      : '';
  return (
    (watermark ? `<div class="wm">${watermark}</div>` : '') + parts.join('')
  );
}

// ── Export formats (Electronic File Manager) ────────────────────────────────

export const EXPORT_LINE_SOURCE = /^line\.(\d{1,2})$/;
const XML_NAME = /^[A-Za-z_][A-Za-z0-9_.-]{0,63}$/;
export type ExportFileKind = 'CSV' | 'XML' | 'JSON';

export interface ExportDefinition {
  delimiter: ',' | ';' | '\t' | '|';
  includeHeader: boolean;
  rootElement: string;
  rowElement: string;
  fields: { source: string; header: string }[];
}

/**
 * An export format maps document fields (the layout field list) and line
 * columns (`line.0`, `line.1`, …) to output columns. One output row per
 * document line, with the document's fields repeated; a document without
 * lines gives one row.
 */
export function validateExportDefinition(raw: unknown): ExportDefinition {
  const problems: string[] = [];
  const obj = (raw ?? {}) as Record<string, unknown>;
  for (const k of Object.keys(obj)) {
    if (
      ![
        'delimiter',
        'includeHeader',
        'rootElement',
        'rowElement',
        'fields',
      ].includes(k)
    ) {
      problems.push(`${k} is not part of the export format`);
    }
  }
  const delimiter = (obj.delimiter ?? ',') as ExportDefinition['delimiter'];
  if (![',', ';', '\t', '|'].includes(delimiter))
    problems.push('delimiter must be a comma, semicolon, tab or bar');
  const includeHeader = obj.includeHeader ?? true;
  if (typeof includeHeader !== 'boolean')
    problems.push('includeHeader must be true or false');
  const rootElement = textOr(obj.rootElement, 'Documents');
  const rowElement = textOr(obj.rowElement, 'Row');
  if (!XML_NAME.test(rootElement) || !XML_NAME.test(rowElement))
    problems.push('rootElement and rowElement must be valid XML names');
  const fields: ExportDefinition['fields'] = [];
  if (
    !Array.isArray(obj.fields) ||
    obj.fields.length === 0 ||
    obj.fields.length > 60
  ) {
    problems.push('fields must list 1 to 60 columns');
  } else {
    obj.fields.forEach((f, i) => {
      const item = (f ?? {}) as Record<string, unknown>;
      const source = textOr(item.source, '');
      const header = textOr(item.header, '');
      if (
        !(LAYOUT_FIELDS as readonly string[]).includes(source) &&
        !EXPORT_LINE_SOURCE.test(source)
      ) {
        problems.push(
          `fields[${i}].source must be a document field or line.<column>`,
        );
      }
      if (!XML_NAME.test(header))
        problems.push(
          `fields[${i}].header must be a name of letters, digits, _ . - (it is also the XML element)`,
        );
      fields.push({ source, header });
    });
  }
  if (problems.length)
    throw new BadRequestException({
      message: 'The export format is not valid.',
      problems,
    });
  return {
    delimiter,
    includeHeader: includeHeader as boolean,
    rootElement,
    rowElement,
    fields,
  };
}

/** The rows an export format produces, as plain strings. */
export function exportRows(
  def: ExportDefinition,
  docs: LayoutDocument[],
  companyName: string,
): string[][] {
  const rows: string[][] = [];
  for (const doc of docs) {
    const lines = doc.lines.length ? doc.lines : [[]];
    for (const line of lines) {
      rows.push(
        def.fields.map((f) => {
          const m = EXPORT_LINE_SOURCE.exec(f.source);
          return m
            ? (line[Number(m[1])] ?? '')
            : fieldValue(doc, companyName, f.source as LayoutField);
        }),
      );
    }
  }
  return rows;
}

/**
 * A cell a spreadsheet would read as a formula gets a leading apostrophe.
 * Plain numbers, negative ones included, are left alone.
 */
export function csvSafe(value: string): string {
  if (/^-?\d+(\.\d+)?$/.test(value)) return value;
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

function csvCell(value: string, delimiter: string): string {
  const v = csvSafe(value);
  return v.includes(delimiter) || /["\r\n]/.test(v)
    ? `"${v.replace(/"/g, '""')}"`
    : v;
}

/** A missing value takes the default; anything but text is left empty and so fails the name check. */
function textOr(value: unknown, fallback: string): string {
  if (value === undefined || value === null) return fallback;
  return typeof value === 'string' ? value : '';
}

/** Characters XML 1.0 cannot carry at all are dropped. */
function xmlText(value: string): string {
  let kept = '';
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0;
    const allowed =
      code === 0x09 ||
      code === 0x0a ||
      code === 0x0d ||
      (code >= 0x20 &&
        code !== 0xfffe &&
        code !== 0xffff &&
        !(code >= 0xd800 && code <= 0xdfff));
    if (allowed) kept += ch;
  }
  return escapeHtml(kept);
}
export function renderExport(
  def: ExportDefinition,
  kind: ExportFileKind,
  docs: LayoutDocument[],
  companyName: string,
): { content: string; mimeType: string; extension: string } {
  const rows = exportRows(def, docs, companyName);
  const headers = def.fields.map((f) => f.header);
  switch (kind) {
    case 'CSV': {
      const out = rows.map((r) =>
        r.map((c) => csvCell(c, def.delimiter)).join(def.delimiter),
      );
      if (def.includeHeader)
        out.unshift(
          headers.map((h) => csvCell(h, def.delimiter)).join(def.delimiter),
        );
      return {
        content: out.join('\r\n') + '\r\n',
        mimeType: 'text/csv',
        extension: 'csv',
      };
    }
    case 'XML': {
      const body = rows
        .map(
          (r) =>
            `  <${def.rowElement}>${r.map((c, i) => `<${headers[i]}>${xmlText(c)}</${headers[i]}>`).join('')}</${def.rowElement}>`,
        )
        .join('\n');
      return {
        content: `<?xml version="1.0" encoding="UTF-8"?>\n<${def.rootElement}>\n${body}${body ? '\n' : ''}</${def.rootElement}>\n`,
        mimeType: 'application/xml',
        extension: 'xml',
      };
    }
    case 'JSON':
      return {
        content: JSON.stringify(
          rows.map((r) => Object.fromEntries(r.map((c, i) => [headers[i], c]))),
          null,
          2,
        ),
        mimeType: 'application/json',
        extension: 'json',
      };
  }
}
