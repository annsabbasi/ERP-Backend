import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ChecklistScope, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  TenantCrudOptions,
  TenantCrudService,
} from '../../../common/crud/tenant-crud.service';
import { writeAuditEvent } from '../../audit/audit-writer';
import { DOCUMENT_TYPE_DEFS } from '../../financials/document-printing/document-printing.service';
import type { PrintableDocumentType } from '../../financials/document-printing/document-printing.dto';
import {
  renderLayout,
  SAMPLE_DOCUMENT,
  validateExportDefinition,
  validateLayoutDefinition,
} from './print-layout.format';
import {
  AssignUiTemplateDto,
  CreateChecklistTemplateDto,
  PREFERENCE_KEY_PATTERN,
  REFERENCE_SOURCES,
  UpdateChecklistTemplateDto,
} from './setup.dto';

interface Viewer {
  sub: string;
  isSuperAdmin?: boolean;
  permissions?: string[];
  enabledModuleSlugs?: string[];
}

function holds(user: Viewer, key: string): boolean {
  if (user.isSuperAdmin) return true;
  return (user.permissions ?? []).some((p) => {
    const k = p.split(':')[0];
    return k === key || k === '*';
  });
}

// ─── FREIGHT ─────────────────────────────────────────────────────────────────
@Injectable()
export class FreightChargesService extends TenantCrudService {
  protected readonly modelName = 'freightCharge';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Freight charge',
    orderBy: { code: 'asc' },
    searchFields: ['code', 'name'],
    filterableFields: ['isActive'],
    uniqueBy: ['code'],
    ownedReferences: { taxCodeId: 'taxCode' },
    include: {
      revenueAccount: { select: { id: true, code: true, name: true } },
      expenseAccount: { select: { id: true, code: true, name: true } },
      taxCode: { select: { id: true, code: true, name: true } },
    },
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async create(
    companyId: string,
    dto: Record<string, unknown>,
  ): Promise<unknown> {
    await this.assertAccounts(this.requireCompany(companyId), dto);
    return super.create(companyId, dto);
  }

  async update(
    companyId: string,
    id: string,
    dto: Record<string, unknown>,
  ): Promise<unknown> {
    await this.assertAccounts(this.requireCompany(companyId), dto);
    return super.update(companyId, id, dto);
  }

  /** Freight posts to these accounts, so they must be postable: active and not a title. */
  private async assertAccounts(
    companyId: string,
    dto: Record<string, unknown>,
  ) {
    for (const field of ['revenueAccountId', 'expenseAccountId'] as const) {
      const id = dto[field];
      if (typeof id !== 'string' || id === '') continue;
      const account = await this.prisma.account.findFirst({
        where: { id, companyId },
        select: { isTitle: true, isActive: true, code: true },
      });
      if (!account)
        throw new BadRequestException(
          `The ${field === 'revenueAccountId' ? 'revenue' : 'expense'} account is not in this company.`,
        );
      if (account.isTitle || !account.isActive) {
        throw new BadRequestException(
          `Account ${account.code} is a title or inactive account and cannot be posted to.`,
        );
      }
    }
  }
}

// ─── REFERENCE FIELD LINKS ───────────────────────────────────────────────────
@Injectable()
export class ReferenceFieldLinksService extends TenantCrudService {
  protected readonly modelName = 'referenceFieldLink';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Reference field link',
    orderBy: [{ documentType: 'asc' }, { referenceField: 'asc' }],
    filterableFields: ['documentType', 'isActive'],
    uniqueBy: ['documentType', 'referenceField'],
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected beforeWrite(dto: Record<string, unknown>) {
    const out = super.beforeWrite(dto);
    if (out.documentType !== undefined || out.referenceField !== undefined) {
      const fields =
        typeof out.documentType === 'string'
          ? REFERENCE_SOURCES[out.documentType]
          : undefined;
      if (
        out.referenceField !== undefined &&
        (!fields ||
          typeof out.referenceField !== 'string' ||
          !fields.includes(out.referenceField))
      ) {
        throw new BadRequestException(
          `Reference field must be one of: ${(fields ?? []).join(', ') || 'none for this document type'}.`,
        );
      }
    }
    return out;
  }

  async update(
    companyId: string,
    id: string,
    dto: Record<string, unknown>,
  ): Promise<unknown> {
    const current = (await this.findOne(companyId, id)) as unknown as {
      documentType: string;
      referenceField: string;
    };
    // Validate the pair as it will be stored, not just the half that changed.
    return super.update(companyId, id, {
      documentType: current.documentType,
      referenceField: current.referenceField,
      ...dto,
    });
  }

  /**
   * The documents a reference value points at, for the "open linked document"
   * arrow on the Ref fields. Only documents the user may view are returned.
   */
  async resolve(
    companyId: string,
    user: Viewer,
    documentType: string,
    referenceField: string,
    value: string,
  ) {
    const link = await this.prisma.referenceFieldLink.findFirst({
      where: { companyId, documentType, referenceField, isActive: true },
    });
    if (!link || !value.trim()) return { link: null, matches: [] };
    const target = link.targetDocumentType as PrintableDocumentType;
    if (!holds(user, DOCUMENT_TYPE_DEFS[target].permission)) {
      throw new ForbiddenException('You cannot view the linked document type.');
    }
    const where = { companyId, number: value.trim() };
    const select = { id: true, number: true, postingDate: true } as const;
    let rows: { id: string; number: string; postingDate: Date }[] = [];
    if (target === 'journal_entry')
      rows = await this.prisma.journalEntry.findMany({
        where,
        select,
        take: 10,
      });
    if (target === 'ar_invoice')
      rows = await this.prisma.aRInvoice.findMany({ where, select, take: 10 });
    if (target === 'ap_invoice')
      rows = await this.prisma.aPBill.findMany({ where, select, take: 10 });
    return {
      link: { targetDocumentType: target },
      matches: rows.map((r) => ({ documentType: target, ...r })),
    };
  }
}

// ─── PRINT LAYOUTS ───────────────────────────────────────────────────────────
interface LayoutRow {
  id: string;
  documentType: string;
}

@Injectable()
export class PrintLayoutsService extends TenantCrudService {
  protected readonly modelName = 'printLayout';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Print layout',
    orderBy: [{ documentType: 'asc' }, { name: 'asc' }],
    searchFields: ['name'],
    filterableFields: ['documentType', 'isDefault'],
    uniqueBy: ['documentType', 'name'],
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected beforeWrite(dto: Record<string, unknown>) {
    const out = super.beforeWrite(dto);
    if (out.definition !== undefined)
      out.definition = validateLayoutDefinition(out.definition);
    return out;
  }

  async create(companyId: string, dto: Record<string, unknown>) {
    const cid = this.requireCompany(companyId);
    await this.assertAuthorization(cid, dto.requiredAuthorization);
    const created = (await super.create(cid, dto)) as LayoutRow;
    if (dto.isDefault === true)
      await this.makeOnlyDefault(cid, created.id, created.documentType);
    return this.findOne(cid, created.id);
  }

  async update(companyId: string, id: string, dto: Record<string, unknown>) {
    const cid = this.requireCompany(companyId);
    await this.assertAuthorization(cid, dto.requiredAuthorization);
    const updated = (await super.update(cid, id, dto)) as LayoutRow;
    if (dto.isDefault === true)
      await this.makeOnlyDefault(cid, id, updated.documentType);
    return this.findOne(cid, id);
  }

  async duplicate(
    companyId: string,
    id: string,
    name: string,
    documentType?: string,
  ) {
    const source = (await this.findOne(companyId, id)) as unknown as {
      documentType: string;
      definition: Record<string, unknown>;
      requiredAuthorization: string | null;
    };
    return this.create(companyId, {
      documentType: documentType ?? source.documentType,
      name,
      isDefault: false,
      definition: source.definition,
      requiredAuthorization: source.requiredAuthorization,
    });
  }

  /** A layout, saved or not, rendered against a sample document. */
  async preview(companyId: string, definition: unknown) {
    const def = validateLayoutDefinition(definition);
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { name: true },
    });
    return { html: renderLayout(def, SAMPLE_DOCUMENT, company?.name ?? '') };
  }

  /** The signed-in user's own default for a document type, kept with their preferences. */
  async setMyDefault(companyId: string, userId: string, id: string) {
    const layout = (await this.findOne(companyId, id)) as unknown as {
      documentType: string;
    };
    await upsertPreference(
      this.prisma,
      userId,
      companyId,
      `printLayout.${layout.documentType}`,
      id,
    );
    return { documentType: layout.documentType, layoutId: id };
  }

  private async makeOnlyDefault(
    companyId: string,
    id: string,
    documentType: string,
  ) {
    await this.prisma.printLayout.updateMany({
      where: { companyId, documentType, id: { not: id }, isDefault: true },
      data: { isDefault: false },
    });
  }

  private async assertAuthorization(companyId: string, code: unknown) {
    if (code === undefined || code === null || code === '') return;
    if (typeof code !== 'string')
      throw new BadRequestException('requiredAuthorization must be a code.');
    const found = await this.prisma.customAuthorization.findFirst({
      where: { companyId, code, isActive: true },
    });
    if (!found)
      throw new BadRequestException(
        `No active additional authorization with code "${code}".`,
      );
  }
}

// ─── EXPORT FORMATS ──────────────────────────────────────────────────────────
@Injectable()
export class ExportFormatsService extends TenantCrudService {
  protected readonly modelName = 'exportFormat';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Export format',
    orderBy: { code: 'asc' },
    searchFields: ['code', 'name'],
    filterableFields: ['documentType', 'fileType', 'isActive'],
    uniqueBy: ['code'],
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected beforeWrite(dto: Record<string, unknown>) {
    const out = super.beforeWrite(dto);
    if (out.definition !== undefined)
      out.definition = validateExportDefinition(out.definition);
    return out;
  }
}

// ─── UI CONFIGURATION TEMPLATES ──────────────────────────────────────────────
/**
 * Windows that apply a UI Configuration Template. The template editor offers
 * these only; a template naming any other window is refused.
 */
export const UI_TEMPLATE_WINDOWS = [
  'administration.user_groups',
  'administration.predefined_text',
  'administration.sales_employees',
  'administration.freight',
  'administration.reference_field_links',
  'administration.export_formats',
  'administration.checklist_templates',
  'administration.print_layouts',
] as const;

const UI_ID = /^[A-Za-z0-9_.-]{1,100}$/;

export function validateUiConfig(raw: unknown): Record<string, unknown> {
  const problems: string[] = [];
  const obj = (raw ?? {}) as Record<string, unknown>;
  const windows = (obj.windows ?? {}) as Record<string, unknown>;
  if (Object.keys(obj).some((k) => k !== 'windows'))
    problems.push('config may only contain "windows"');
  if (typeof windows !== 'object' || Array.isArray(windows))
    problems.push('config.windows must be an object');
  const out: Record<
    string,
    { hiddenFields: string[]; hiddenTabs: string[]; hiddenColumns: string[] }
  > = {};
  for (const [windowId, value] of Object.entries(windows)) {
    if (!(UI_TEMPLATE_WINDOWS as readonly string[]).includes(windowId)) {
      problems.push(
        `window "${windowId}" does not apply UI Configuration Templates`,
      );
      continue;
    }
    const w = (value ?? {}) as Record<string, unknown>;
    const lists = {
      hiddenFields: [] as string[],
      hiddenTabs: [] as string[],
      hiddenColumns: [] as string[],
    };
    for (const key of Object.keys(w)) {
      if (!(key in lists)) {
        problems.push(`${windowId}.${key} is not a template setting`);
        continue;
      }
      const list = w[key];
      if (
        !Array.isArray(list) ||
        list.length > 200 ||
        !list.every((x) => typeof x === 'string' && UI_ID.test(x))
      ) {
        problems.push(`${windowId}.${key} must be a list of element ids`);
        continue;
      }
      lists[key as keyof typeof lists] = list as string[];
    }
    out[windowId] = lists;
  }
  if (problems.length)
    throw new BadRequestException({
      message: 'The template is not valid.',
      problems,
    });
  return { windows: out };
}

@Injectable()
export class UiTemplatesService extends TenantCrudService {
  protected readonly modelName = 'uiConfigurationTemplate';
  protected readonly options: TenantCrudOptions = {
    entityName: 'UI configuration template',
    orderBy: { name: 'asc' },
    searchFields: ['name'],
    uniqueBy: ['name'],
    include: {
      users: { select: { id: true, name: true, email: true } },
      userGroups: { select: { id: true, code: true, name: true } },
    },
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected beforeWrite(dto: Record<string, unknown>) {
    const out = super.beforeWrite(dto);
    if (out.config !== undefined) out.config = validateUiConfig(out.config);
    return out;
  }

  /** The users and groups this template applies to, replacing the previous list. */
  async assign(companyId: string, id: string, dto: AssignUiTemplateDto) {
    const cid = this.requireCompany(companyId);
    await this.findOne(cid, id);
    const [users, groups] = await Promise.all([
      this.prisma.user.count({
        where: { id: { in: dto.userIds }, companyId: cid },
      }),
      this.prisma.userGroup.count({
        where: { id: { in: dto.groupIds }, companyId: cid },
      }),
    ]);
    if (
      users !== new Set(dto.userIds).size ||
      groups !== new Set(dto.groupIds).size
    ) {
      throw new BadRequestException(
        'Every user and group must belong to this company.',
      );
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.user.updateMany({
        where: {
          companyId: cid,
          uiConfigurationTemplateId: id,
          id: { notIn: dto.userIds },
        },
        data: { uiConfigurationTemplateId: null },
      });
      await tx.user.updateMany({
        where: { companyId: cid, id: { in: dto.userIds } },
        data: { uiConfigurationTemplateId: id },
      });
      await tx.userGroup.updateMany({
        where: {
          companyId: cid,
          uiConfigurationTemplateId: id,
          id: { notIn: dto.groupIds },
        },
        data: { uiConfigurationTemplateId: null },
      });
      await tx.userGroup.updateMany({
        where: { companyId: cid, id: { in: dto.groupIds } },
        data: { uiConfigurationTemplateId: id },
      });
      await this.audit(tx, cid, 'assign', id, null, dto);
    });
    return this.findOne(cid, id);
  }

  /** The signed-in user's template: their own, else their first active group's by name. */
  async forUser(companyId: string, userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, companyId },
      select: {
        uiConfigurationTemplate: {
          select: { id: true, name: true, config: true },
        },
        userGroupMemberships: {
          where: {
            group: { isActive: true, uiConfigurationTemplateId: { not: null } },
          },
          select: {
            group: {
              select: {
                name: true,
                uiConfigurationTemplate: {
                  select: { id: true, name: true, config: true },
                },
              },
            },
          },
        },
      },
    });
    if (!user) return { template: null, windows: UI_TEMPLATE_WINDOWS };
    const fromGroup = user.userGroupMemberships
      .map((m) => m.group)
      .sort((a, b) => a.name.localeCompare(b.name))[0]?.uiConfigurationTemplate;
    return {
      template: user.uiConfigurationTemplate ?? fromGroup ?? null,
      windows: UI_TEMPLATE_WINDOWS,
    };
  }
}

// ─── PROCESS CHECKLIST TEMPLATES ─────────────────────────────────────────────
/**
 * General-purpose checklists, stored with the onboarding templates and told
 * apart by scope, so HR onboarding keeps working on its own templates.
 */
@Injectable()
export class ChecklistTemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  list(companyId: string) {
    return this.prisma.onboardingTemplate.findMany({
      where: { companyId, scope: ChecklistScope.GENERAL },
      orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
      include: { _count: { select: { items: true } } },
    });
  }

  async findOne(companyId: string, id: string) {
    const t = await this.prisma.onboardingTemplate.findFirst({
      where: { id, companyId, scope: ChecklistScope.GENERAL },
      include: { items: { orderBy: { ordering: 'asc' } } },
    });
    if (!t) throw new NotFoundException('Checklist template not found');
    return t;
  }

  async create(companyId: string, dto: CreateChecklistTemplateDto) {
    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const t = await tx.onboardingTemplate.create({
          data: {
            companyId,
            name: dto.name,
            description: dto.description,
            isActive: dto.isActive ?? true,
            scope: ChecklistScope.GENERAL,
          },
        });
        await this.writeItems(tx, t.id, dto.items);
        await writeAuditEvent(tx, {
          companyId,
          action: 'checklistTemplate.create',
          refType: 'checklistTemplate',
          refId: t.id,
          after: { name: t.name, items: dto.items.length },
        });
        return t;
      });
      return this.findOne(companyId, created.id);
    } catch (e) {
      throw duplicateName(e, dto.name);
    }
  }

  async update(companyId: string, id: string, dto: UpdateChecklistTemplateDto) {
    const before = await this.findOne(companyId, id);
    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.onboardingTemplate.update({
          where: { id },
          data: {
            name: dto.name ?? undefined,
            description: dto.description ?? undefined,
            isActive: dto.isActive ?? undefined,
          },
        });
        if (dto.items !== undefined) {
          await tx.onboardingTemplateItem.deleteMany({
            where: { templateId: id },
          });
          await this.writeItems(tx, id, dto.items);
        }
        await writeAuditEvent(tx, {
          companyId,
          action: 'checklistTemplate.update',
          refType: 'checklistTemplate',
          refId: id,
          before: { name: before.name, items: before.items.length },
          after: {
            name: dto.name ?? before.name,
            items: dto.items?.length ?? before.items.length,
          },
        });
      });
    } catch (e) {
      throw duplicateName(e, dto.name ?? before.name);
    }
    return this.findOne(companyId, id);
  }

  async remove(companyId: string, id: string) {
    const before = await this.findOne(companyId, id);
    await this.prisma.$transaction(async (tx) => {
      await tx.onboardingTemplate.delete({ where: { id } });
      await writeAuditEvent(tx, {
        companyId,
        action: 'checklistTemplate.delete',
        refType: 'checklistTemplate',
        refId: id,
        before: { name: before.name },
      });
    });
    return { id, message: 'Checklist template deleted' };
  }

  private async writeItems(
    tx: Prisma.TransactionClient,
    templateId: string,
    items: CreateChecklistTemplateDto['items'],
  ) {
    if (!items.length) return;
    await tx.onboardingTemplateItem.createMany({
      data: items.map((i, idx) => ({
        templateId,
        title: i.title,
        description: i.description,
        category: i.category,
        assigneeRole: i.assigneeRole,
        daysFromStart: i.daysFromStart,
        ordering: i.ordering ?? idx,
      })),
    });
  }
}

function duplicateName(e: unknown, name: string) {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
    return new ConflictException(`A template named "${name}" already exists.`);
  }
  return e;
}

// ─── USER PREFERENCES ────────────────────────────────────────────────────────
const MAX_PREFERENCE_BYTES = 64 * 1024;

/** One row per (user, company, key); the unique index is on COALESCE(companyId, ''). */
export async function upsertPreference(
  db: PrismaService | Prisma.TransactionClient,
  userId: string,
  companyId: string | null,
  key: string,
  value: unknown,
) {
  const json = JSON.stringify(value ?? null);
  if (Buffer.byteLength(json, 'utf8') > MAX_PREFERENCE_BYTES) {
    throw new BadRequestException(
      'That preference is too large (64 KB at most).',
    );
  }
  await db.$executeRaw`
    INSERT INTO user_preferences (id, "userId", "companyId", "key", "value", "updatedAt")
    VALUES (gen_random_uuid()::text, ${userId}, ${companyId}, ${key}, ${json}::jsonb, now())
    ON CONFLICT ("userId", (COALESCE("companyId", '')), "key")
    DO UPDATE SET "value" = EXCLUDED."value", "updatedAt" = now()
  `;
}

@Injectable()
export class UserPreferencesService {
  constructor(private readonly prisma: PrismaService) {}

  async get(userId: string, companyId: string | null, key: string) {
    this.assertKey(key);
    const row = await this.prisma.userPreference.findFirst({
      where: { userId, companyId, key },
    });
    return { key, value: row?.value ?? null };
  }

  async save(
    userId: string,
    companyId: string | null,
    key: string,
    value: unknown,
  ) {
    this.assertKey(key);
    await upsertPreference(this.prisma, userId, companyId, key, value);
    return this.get(userId, companyId, key);
  }

  async remove(userId: string, companyId: string | null, key: string) {
    this.assertKey(key);
    await this.prisma.userPreference.deleteMany({
      where: { userId, companyId, key },
    });
    return { key, value: null };
  }

  private assertKey(key: string) {
    if (!PREFERENCE_KEY_PATTERN.test(key))
      throw new BadRequestException(`"${key}" is not a preference.`);
  }
}

// ─── DASHBOARDS ──────────────────────────────────────────────────────────────
/**
 * Predefined dashboards, each built on an existing report endpoint. The list a
 * user gets is limited to the ones whose module and permission they hold.
 */
export const PREDEFINED_DASHBOARDS = [
  {
    id: 'profit_and_loss',
    name: 'Profit and Loss',
    module: 'financials',
    permission: 'financials.report.view',
    endpoint: '/financials/reports/profit-and-loss',
    parameters: ['from', 'to'],
  },
  {
    id: 'balance_sheet',
    name: 'Balance Sheet',
    module: 'financials',
    permission: 'financials.report.view',
    endpoint: '/financials/reports/balance-sheet',
    parameters: ['asOf'],
  },
  {
    id: 'trial_balance',
    name: 'Trial Balance',
    module: 'financials',
    permission: 'financials.report.view',
    endpoint: '/financials/reports/trial-balance',
    parameters: ['from', 'to'],
  },
  {
    id: 'aging_receivables',
    name: 'Customer Receivables Aging',
    module: 'financials',
    permission: 'financials.report.view',
    endpoint: '/financials/reports/aging/receivables',
    parameters: ['asOf'],
  },
  {
    id: 'aging_payables',
    name: 'Vendor Liabilities Aging',
    module: 'financials',
    permission: 'financials.report.view',
    endpoint: '/financials/reports/aging/payables',
    parameters: ['asOf'],
  },
] as const;

@Injectable()
export class DashboardsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(companyId: string, user: Viewer) {
    const settings = await this.prisma.companySetting.findMany({
      where: { companyId, group: 'cockpit' },
      select: { key: true, value: true },
    });
    const parameters = Object.fromEntries(
      settings.map((s) => [s.key, s.value]),
    );
    const modules = new Set(user.enabledModuleSlugs ?? []);
    return {
      parameters,
      dashboards: PREDEFINED_DASHBOARDS.filter(
        (d) =>
          (user.isSuperAdmin || modules.has(d.module)) &&
          holds(user, d.permission),
      ),
    };
  }
}
