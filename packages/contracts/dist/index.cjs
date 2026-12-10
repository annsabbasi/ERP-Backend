"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all2) => {
  for (var name in all2)
    __defProp(target, name, { get: all2[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ACCESS_VERSION_HEADER: () => ACCESS_VERSION_HEADER,
  ADDRESS_KINDS: () => ADDRESS_KINDS,
  ADJUSTMENT_REASONS: () => ADJUSTMENT_REASONS,
  ANNUAL_STATUSES: () => ANNUAL_STATUSES,
  APPROVAL_ACTIONS: () => APPROVAL_ACTIONS,
  AUDIENCES: () => AUDIENCES,
  AcceptedSchema: () => AcceptedSchema,
  AdjustmentInputSchema: () => AdjustmentInputSchema,
  AdjustmentReportQuerySchema: () => AdjustmentReportQuerySchema,
  AdjustmentReportSchema: () => AdjustmentReportSchema,
  AlternativeItemsInputSchema: () => AlternativeItemsInputSchema,
  AlternativeItemsSchema: () => AlternativeItemsSchema,
  AnnualBudgetCreateSchema: () => AnnualBudgetCreateSchema,
  AnnualBudgetSchema: () => AnnualBudgetSchema,
  AnnualBudgetSummarySchema: () => AnnualBudgetSummarySchema,
  AnnualBudgetsSchema: () => AnnualBudgetsSchema,
  ApprovalDecisionSchema: () => ApprovalDecisionSchema,
  ApprovalRejectSchema: () => ApprovalRejectSchema,
  ApprovalSchema: () => ApprovalSchema,
  ApprovalsSchema: () => ApprovalsSchema,
  ArchiveRequestSchema: () => ArchiveRequestSchema,
  AuditEntrySchema: () => AuditEntrySchema,
  AuditPageSchema: () => AuditPageSchema,
  AuditQuerySchema: () => AuditQuerySchema,
  BUDGET_HEAD_KINDS: () => BUDGET_HEAD_KINDS,
  BarcodeLookupSchema: () => BarcodeLookupSchema,
  BudgetHeadInputSchema: () => BudgetHeadInputSchema,
  BudgetHeadSchema: () => BudgetHeadSchema,
  BudgetHeadsSchema: () => BudgetHeadsSchema,
  BudgetProposalInputSchema: () => BudgetProposalInputSchema,
  BudgetProposalLineInputSchema: () => BudgetProposalLineInputSchema,
  BudgetProposalListQuerySchema: () => BudgetProposalListQuerySchema,
  BudgetProposalSchema: () => BudgetProposalSchema,
  BudgetProposalSummarySchema: () => BudgetProposalSummarySchema,
  BudgetProposalsSchema: () => BudgetProposalsSchema,
  BudgetScenarioCopySchema: () => BudgetScenarioCopySchema,
  BudgetScenarioInputSchema: () => BudgetScenarioInputSchema,
  BudgetScenarioLineInputSchema: () => BudgetScenarioLineInputSchema,
  BudgetScenarioLineSchema: () => BudgetScenarioLineSchema,
  BudgetScenarioLinesInputSchema: () => BudgetScenarioLinesInputSchema,
  BudgetScenarioListQuerySchema: () => BudgetScenarioListQuerySchema,
  BudgetScenarioSchema: () => BudgetScenarioSchema,
  BudgetScenarioSummarySchema: () => BudgetScenarioSummarySchema,
  BudgetScenariosSchema: () => BudgetScenariosSchema,
  CATALOGUE: () => CATALOGUE,
  CONSOLE_MENU: () => CONSOLE_MENU,
  COUNT_SCOPES: () => COUNT_SCOPES,
  CROCKFORD_ALPHABET: () => CROCKFORD_ALPHABET,
  CatalogNumberQuerySchema: () => CatalogNumberQuerySchema,
  CatalogNumberSchema: () => CatalogNumberSchema,
  CatalogNumbersSchema: () => CatalogNumbersSchema,
  CatalogueFeatureViewSchema: () => CatalogueFeatureViewSchema,
  CatalogueModuleViewSchema: () => CatalogueModuleViewSchema,
  CatalogueModulesSchema: () => CatalogueModulesSchema,
  ChangePasswordRequestSchema: () => ChangePasswordRequestSchema,
  ChangeResultSchema: () => ChangeResultSchema,
  CodeSchema: () => CodeSchema,
  ConsoleSearchSchema: () => ConsoleSearchSchema,
  CostCentreInputSchema: () => CostCentreInputSchema,
  CostCentreSchema: () => CostCentreSchema,
  CostCentresSchema: () => CostCentresSchema,
  CountEntriesSchema: () => CountEntriesSchema,
  CountInputSchema: () => CountInputSchema,
  CountVarianceReportQuerySchema: () => CountVarianceReportQuerySchema,
  CountVarianceReportSchema: () => CountVarianceReportSchema,
  CountryPackDataSchema: () => CountryPackDataSchema,
  CountryPackDetailSchema: () => CountryPackDetailSchema,
  CountryPackDraftCreateSchema: () => CountryPackDraftCreateSchema,
  CountryPackDraftUpdateSchema: () => CountryPackDraftUpdateSchema,
  CountryPackSummarySchema: () => CountryPackSummarySchema,
  CountryPacksSchema: () => CountryPacksSchema,
  CustomerProfileInputSchema: () => CustomerProfileInputSchema,
  CustomerProfileSchema: () => CustomerProfileSchema,
  DUPLICATE_REASONS: () => DUPLICATE_REASONS,
  DecisionRequestSchema: () => DecisionRequestSchema,
  DepartmentInputSchema: () => DepartmentInputSchema,
  DepartmentSchema: () => DepartmentSchema,
  DepartmentsSchema: () => DepartmentsSchema,
  DistributionMethodInputSchema: () => DistributionMethodInputSchema,
  DistributionMethodSchema: () => DistributionMethodSchema,
  DistributionMethodsSchema: () => DistributionMethodsSchema,
  DoneSchema: () => DoneSchema,
  EMAIL_QUEUE: () => EMAIL_QUEUE,
  EMAIL_TEMPLATES: () => EMAIL_TEMPLATES,
  EmailChangeRequestSchema: () => EmailChangeRequestSchema,
  EmailJobSchema: () => EmailJobSchema,
  EmailSchema: () => EmailSchema,
  FEATURES: () => FEATURES,
  FEATURE_STATES: () => FEATURE_STATES,
  FISCAL_MONTHS: () => FISCAL_MONTHS,
  FeatureDisplayPatchSchema: () => FeatureDisplayPatchSchema,
  FeatureFlagsResponseSchema: () => FeatureFlagsResponseSchema,
  FieldErrorSchema: () => FieldErrorSchema,
  FiscalYearSchema: () => FiscalYearSchema,
  ForgotPasswordRequestSchema: () => ForgotPasswordRequestSchema,
  GENERAL_BUSINESS: () => GENERAL_BUSINESS,
  GrantSchema: () => GrantSchema,
  HealthResponseSchema: () => HealthResponseSchema,
  ITEM_STATUSES: () => ITEM_STATUSES,
  ITEM_TYPES: () => ITEM_TYPES,
  InTransitReportSchema: () => InTransitReportSchema,
  InviteStaffRequestSchema: () => InviteStaffRequestSchema,
  ItemCategoriesSchema: () => ItemCategoriesSchema,
  ItemCategoryInputSchema: () => ItemCategoryInputSchema,
  ItemCategorySchema: () => ItemCategorySchema,
  ItemDetailSchema: () => ItemDetailSchema,
  ItemInputSchema: () => ItemInputSchema,
  ItemListQuerySchema: () => ItemListQuerySchema,
  ItemPageSchema: () => ItemPageSchema,
  ItemSchema: () => ItemSchema,
  JwksSchema: () => JwksSchema,
  LIMIT_KEYS: () => LIMIT_KEYS,
  LIMIT_POLICIES: () => LIMIT_POLICIES,
  LOSS_REASONS: () => LOSS_REASONS,
  LedgerReportQuerySchema: () => LedgerReportQuerySchema,
  LedgerReportSchema: () => LedgerReportSchema,
  LimitUsageSchema: () => LimitUsageSchema,
  LinkTokenRequestSchema: () => LinkTokenRequestSchema,
  LoadAnnualBudgetSchema: () => LoadAnnualBudgetSchema,
  LoginRequestSchema: () => LoginRequestSchema,
  LoginResponseSchema: () => LoginResponseSchema,
  MAX_PLATFORM_OWNERS: () => MAX_PLATFORM_OWNERS,
  MODULES: () => MODULES,
  MODULE_CATEGORIES: () => MODULE_CATEGORIES,
  MOVEMENT_CLASSES: () => MOVEMENT_CLASSES,
  MasterArchiveSchema: () => MasterArchiveSchema,
  MasterListQuerySchema: () => MasterListQuerySchema,
  MeAccessSchema: () => MeAccessSchema,
  MeSchema: () => MeSchema,
  MemberChoicesSchema: () => MemberChoicesSchema,
  MembershipSummarySchema: () => MembershipSummarySchema,
  MembershipsSchema: () => MembershipsSchema,
  MenuEntrySchema: () => MenuEntrySchema,
  MfaEnrolConfirmRequestSchema: () => MfaEnrolConfirmRequestSchema,
  MfaEnrolmentRequiredSchema: () => MfaEnrolmentRequiredSchema,
  MfaRequiredSchema: () => MfaRequiredSchema,
  MfaVerifyRequestSchema: () => MfaVerifyRequestSchema,
  ModuleDisplayPatchSchema: () => ModuleDisplayPatchSchema,
  MovementReportQuerySchema: () => MovementReportQuerySchema,
  MovementReportSchema: () => MovementReportSchema,
  PAKISTAN_1_0: () => PAKISTAN_1_0,
  PARTY_KINDS: () => PARTY_KINDS,
  PARTY_ROLES: () => PARTY_ROLES,
  PARTY_STATUSES: () => PARTY_STATUSES,
  PASSWORD_POLICY: () => PASSWORD_POLICY,
  PERMISSION_KEYS: () => PERMISSION_KEYS,
  PRICE_ROUNDINGS: () => PRICE_ROUNDINGS,
  PRICE_SOURCES: () => PRICE_SOURCES,
  PROBLEM_CODES: () => PROBLEM_CODES,
  PROPOSAL_STATUSES: () => PROPOSAL_STATUSES,
  PageQuerySchema: () => PageQuerySchema,
  PartyActivitySchema: () => PartyActivitySchema,
  PartyAddressInputSchema: () => PartyAddressInputSchema,
  PartyAddressSchema: () => PartyAddressSchema,
  PartyArchiveRequestSchema: () => PartyArchiveRequestSchema,
  PartyContactInputSchema: () => PartyContactInputSchema,
  PartyContactSchema: () => PartyContactSchema,
  PartyDetailSchema: () => PartyDetailSchema,
  PartyDuplicateQuerySchema: () => PartyDuplicateQuerySchema,
  PartyDuplicatesSchema: () => PartyDuplicatesSchema,
  PartyInputSchema: () => PartyInputSchema,
  PartyListQuerySchema: () => PartyListQuerySchema,
  PartyMembersSchema: () => PartyMembersSchema,
  PartyPageSchema: () => PartyPageSchema,
  PartySummarySchema: () => PartySummarySchema,
  PlanPricesRequestSchema: () => PlanPricesRequestSchema,
  PlanSchema: () => PlanSchema,
  PlanUpsertSchema: () => PlanUpsertSchema,
  PlansSchema: () => PlansSchema,
  PriceLineSchema: () => PriceLineSchema,
  PriceListInputSchema: () => PriceListInputSchema,
  PriceListItemsInputSchema: () => PriceListItemsInputSchema,
  PriceListItemsSchema: () => PriceListItemsSchema,
  PriceListSchema: () => PriceListSchema,
  PriceListsSchema: () => PriceListsSchema,
  PriceQuoteQuerySchema: () => PriceQuoteQuerySchema,
  PriceQuoteSchema: () => PriceQuoteSchema,
  PriceUpdateResultSchema: () => PriceUpdateResultSchema,
  PriceUpdateSchema: () => PriceUpdateSchema,
  PricesSchema: () => PricesSchema,
  ProblemDetailsSchema: () => ProblemDetailsSchema,
  PublishRequestSchema: () => PublishRequestSchema,
  READ_ONLY_ACTIONS: () => READ_ONLY_ACTIONS,
  RELEASES: () => RELEASES,
  RESERVED_SLUGS: () => RESERVED_SLUGS,
  RESTAURANT_CAFE: () => RESTAURANT_CAFE,
  ReadinessResponseSchema: () => ReadinessResponseSchema,
  RecoveryCodesSchema: () => RecoveryCodesSchema,
  RefreshRequestSchema: () => RefreshRequestSchema,
  ReorderQuerySchema: () => ReorderQuerySchema,
  ReorderSuggestionSchema: () => ReorderSuggestionSchema,
  ReorderSuggestionsSchema: () => ReorderSuggestionsSchema,
  ResetPasswordRequestSchema: () => ResetPasswordRequestSchema,
  RoleTemplateSchema: () => RoleTemplateSchema,
  SCHOOL_K12: () => SCHOOL_K12,
  SCOPE_TYPES: () => SCOPE_TYPES,
  SEMVER: () => SEMVER,
  SENSITIVE_GROUPS: () => SENSITIVE_GROUPS,
  SHIPPED_TEMPLATES: () => SHIPPED_TEMPLATES,
  SLUG_PATTERN: () => SLUG_PATTERN,
  STAFF_MATRIX: () => STAFF_MATRIX,
  STAFF_PERMISSIONS: () => STAFF_PERMISSIONS,
  STAFF_ROLES: () => STAFF_ROLES,
  STANDARD_ACTIONS: () => STANDARD_ACTIONS,
  STATUSES: () => STATUSES,
  STOCK_DOCUMENT_KINDS: () => STOCK_DOCUMENT_KINDS,
  STOCK_DOCUMENT_PREFIX: () => STOCK_DOCUMENT_PREFIX,
  STOCK_DOCUMENT_STATUSES: () => STOCK_DOCUMENT_STATUSES,
  STOCK_MOVE_KINDS: () => STOCK_MOVE_KINDS,
  SensitiveValueSchema: () => SensitiveValueSchema,
  SessionSummarySchema: () => SessionSummarySchema,
  SessionsSchema: () => SessionsSchema,
  SignedInSchema: () => SignedInSchema,
  SlugSchema: () => SlugSchema,
  SpecialPriceQuerySchema: () => SpecialPriceQuerySchema,
  SpecialPriceSchema: () => SpecialPriceSchema,
  SpecialPricesInputSchema: () => SpecialPricesInputSchema,
  SpecialPricesSchema: () => SpecialPricesSchema,
  StaffAccessSchema: () => StaffAccessSchema,
  StaffDeactivateRequestSchema: () => StaffDeactivateRequestSchema,
  StaffEnrolledSchema: () => StaffEnrolledSchema,
  StaffListSchema: () => StaffListSchema,
  StaffMeSchema: () => StaffMeSchema,
  StaffMemberSchema: () => StaffMemberSchema,
  StaffRolesRequestSchema: () => StaffRolesRequestSchema,
  StaffSetupInfoSchema: () => StaffSetupInfoSchema,
  StaffSetupRequestSchema: () => StaffSetupRequestSchema,
  StepUpRequestSchema: () => StepUpRequestSchema,
  StockBalanceSchema: () => StockBalanceSchema,
  StockBalancesSchema: () => StockBalancesSchema,
  StockDecisionSchema: () => StockDecisionSchema,
  StockDocumentLineSchema: () => StockDocumentLineSchema,
  StockDocumentQuerySchema: () => StockDocumentQuerySchema,
  StockDocumentSchema: () => StockDocumentSchema,
  StockDocumentSummarySchema: () => StockDocumentSummarySchema,
  StockDocumentsSchema: () => StockDocumentsSchema,
  StockIssueSchema: () => StockIssueSchema,
  StockMoveSchema: () => StockMoveSchema,
  StockMovesSchema: () => StockMovesSchema,
  StockPostedSchema: () => StockPostedSchema,
  StockQuerySchema: () => StockQuerySchema,
  StockReceiptSchema: () => StockReceiptSchema,
  SupplierCatalogInputSchema: () => SupplierCatalogInputSchema,
  SupplierProfileInputSchema: () => SupplierProfileInputSchema,
  SupplierProfileSchema: () => SupplierProfileSchema,
  SwitchRequestSchema: () => SwitchRequestSchema,
  TEMPLATE_STATUSES: () => TEMPLATE_STATUSES,
  TENANT_CODE_PATTERN: () => TENANT_CODE_PATTERN,
  TENANT_STATUSES: () => TENANT_STATUSES,
  TERM_CONCEPTS: () => TERM_CONCEPTS,
  TemplateDefinitionSchema: () => TemplateDefinitionSchema,
  TemplateDetailSchema: () => TemplateDetailSchema,
  TemplateDiffSchema: () => TemplateDiffSchema,
  TemplateDraftCreateSchema: () => TemplateDraftCreateSchema,
  TemplateDraftUpdateSchema: () => TemplateDraftUpdateSchema,
  TemplateSummarySchema: () => TemplateSummarySchema,
  TemplatesSchema: () => TemplatesSchema,
  TenantCodeSchema: () => TenantCodeSchema,
  TotpConfirmRequestSchema: () => TotpConfirmRequestSchema,
  TotpEnrolmentSchema: () => TotpEnrolmentSchema,
  TransferInputSchema: () => TransferInputSchema,
  TransferReceiptSchema: () => TransferReceiptSchema,
  UUID_V7_PATTERN: () => UUID_V7_PATTERN,
  UnitInputSchema: () => UnitInputSchema,
  UnitSchema: () => UnitSchema,
  UnitsSchema: () => UnitsSchema,
  UuidSchema: () => UuidSchema,
  VALUATION_GROUPS: () => VALUATION_GROUPS,
  ValuationReportQuerySchema: () => ValuationReportQuerySchema,
  ValuationReportSchema: () => ValuationReportSchema,
  WAREHOUSE_TYPES: () => WAREHOUSE_TYPES,
  WIZARD_STEPS: () => WIZARD_STEPS,
  WarehouseInputSchema: () => WarehouseInputSchema,
  WarehouseSchema: () => WarehouseSchema,
  WarehousesSchema: () => WarehousesSchema,
  actions: () => actions,
  allowedByFeatureState: () => allowedByFeatureState,
  allowedByTenantStatus: () => allowedByTenantStatus,
  buildCatalogue: () => buildCatalogue,
  buildTemplate: () => buildTemplate,
  canAccess: () => canAccess,
  canEnterTenant: () => canEnterTenant,
  checkPassword: () => checkPassword,
  consoleMenuOf: () => consoleMenuOf,
  countryPackProblems: () => countryPackProblems,
  defineModule: () => defineModule,
  effectiveFeatures: () => effectiveFeatures,
  feature: () => feature,
  featuresOfPermission: () => featuresOfPermission,
  fiscalYearLabel: () => fiscalYearLabel,
  generateTenantCode: () => generateTenantCode,
  getFeature: () => getFeature,
  getModule: () => getModule,
  grantCovers: () => grantCovers,
  maskSensitive: () => maskSensitive,
  normalizePassword: () => normalizePassword,
  pageSchema: () => pageSchema,
  passwordLength: () => passwordLength,
  percentOf: () => percentOf,
  randomTenantCode: () => randomTenantCode,
  role: () => role,
  slugProblem: () => slugProblem,
  spreadOverMonths: () => spreadOverMonths,
  staffPermissionsOf: () => staffPermissionsOf,
  sumDecimals: () => sumDecimals,
  templateDiff: () => templateDiff,
  templateFeatures: () => templateFeatures,
  templateProblems: () => templateProblems,
  uuidv7: () => uuidv7
});
module.exports = __toCommonJS(index_exports);

// src/health.ts
var import_zod = require("zod");
var HealthResponseSchema = import_zod.z.object({
  status: import_zod.z.literal("ok")
});
var CheckResult = import_zod.z.enum(["ok", "error"]);
var ReadinessResponseSchema = import_zod.z.object({
  status: CheckResult,
  db: CheckResult,
  redis: CheckResult
});

// src/ids.ts
var import_zod2 = require("zod");
function randomBytes(length) {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}
function uuidv7(now = Date.now()) {
  const bytes = randomBytes(16);
  let time = now;
  for (let i = 5; i >= 0; i--) {
    bytes[i] = time % 256;
    time = Math.floor(time / 256);
  }
  bytes[6] = 112 | (bytes[6] ?? 0) & 15;
  bytes[8] = 128 | (bytes[8] ?? 0) & 63;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
var UUID_V7_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
var CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var TENANT_CODE_PATTERN = /^T-[0-9A-HJKMNP-TV-Z]{6}$/;
function randomTenantCode() {
  const bytes = randomBytes(6);
  return `T-${Array.from(bytes, (b) => CROCKFORD_ALPHABET[b % 32]).join("")}`;
}
async function generateTenantCode(isTaken, attempts = 10) {
  for (let i = 0; i < attempts; i++) {
    const code = randomTenantCode();
    if (!await isTaken(code)) return code;
  }
  throw new Error(`No free tenant code after ${attempts} attempts`);
}
var RESERVED_SLUGS = /* @__PURE__ */ new Set([
  "www",
  "api",
  "console",
  "admin",
  "app",
  "mail",
  "status",
  "help"
]);
var SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/;
function slugProblem(slug) {
  if (!SLUG_PATTERN.test(slug)) return "format";
  if (RESERVED_SLUGS.has(slug)) return "reserved";
  return void 0;
}
var SlugSchema = import_zod2.z.string().regex(SLUG_PATTERN, "3\u201340 characters: lowercase letters, digits and hyphens, not at either end").refine((slug) => !RESERVED_SLUGS.has(slug), "This web address is reserved");
var TenantCodeSchema = import_zod2.z.string().regex(TENANT_CODE_PATTERN);
var UuidSchema = import_zod2.z.uuid();

// src/registry/define.ts
var STANDARD_ACTIONS = [
  "view",
  "create",
  "update",
  "delete",
  "submit",
  "approve",
  "reject",
  "post",
  "reverse",
  "cancel",
  "export",
  "import",
  "print",
  "send",
  "assign",
  "configure",
  "view_sensitive"
];
var SCOPE_TYPES = [
  "own",
  "assigned",
  "team",
  "department",
  "branch",
  "legal_entity",
  "company"
];
var MODULE_CATEGORIES = ["core", "business", "industry", "addon", "localization"];
var STATUSES = ["ga", "beta", "preview", "deprecated"];
var RELEASES = ["R1", "R2", "R3", "later"];
var LIMIT_KEYS = [
  "users.max",
  "branches.max",
  "devices.max",
  "devices.kiosks.max",
  "pos.terminals.max",
  "kds.screens.max",
  "restaurant.waiter_devices.max",
  "school.students.max",
  "payroll.employees.max",
  "storage.gb",
  "messaging.sms.monthly",
  "messaging.whatsapp.monthly",
  "api.calls.daily"
];
var ALL_SCOPES = SCOPE_TYPES;
function actions(standard, options = {}) {
  return { actions: standard, special: options.special };
}
function feature(input) {
  return input;
}
function defineModule(input) {
  const moduleStatus = input.status ?? "preview";
  const features = Object.entries(input.features).map(([name, f]) => {
    const permissions = [];
    for (const [resource, r] of Object.entries(f.resources ?? {})) {
      for (const action of [...r.actions, ...r.special ?? []]) {
        permissions.push(`${input.key}.${resource}.${action}`);
      }
    }
    return {
      key: `${input.key}.${name}`,
      module: input.key,
      name: f.name,
      release: f.release,
      status: f.status ?? moduleStatus,
      alwaysOn: f.alwaysOn ?? input.category === "core",
      requires: [.../* @__PURE__ */ new Set([...input.requires ?? [], ...f.requires ?? []])],
      requiresAnyOf: f.requiresAnyOf ?? [],
      recommends: [.../* @__PURE__ */ new Set([...input.recommends ?? [], ...f.recommends ?? []])],
      conflicts: f.conflicts ?? [],
      limits: f.limits ?? [],
      scopes: f.scopes ?? ALL_SCOPES,
      permissions,
      menu: f.menu ?? []
    };
  });
  return {
    key: input.key,
    name: input.name,
    category: input.category,
    group: input.group,
    status: moduleStatus,
    features
  };
}

// src/registry/modules/addons-localization.ts
var addon = defineModule({
  key: "addon",
  name: "Add-ons",
  category: "addon",
  group: "Add-ons",
  features: {
    sms_credits: feature({ name: "SMS credits", release: "R1" }),
    whatsapp_credits: feature({ name: "WhatsApp credits", release: "R1" }),
    extra_storage: feature({ name: "Extra storage", release: "R1" }),
    api_access: feature({ name: "API access", release: "R2" }),
    sso: feature({ name: "Single sign-on", release: "later" }),
    dedicated_database: feature({ name: "Dedicated database", release: "later" }),
    multi_entity: feature({ name: "Multiple legal entities", release: "later" }),
    white_label: feature({ name: "White label", release: "later" })
  }
});
var localization = defineModule({
  key: "localization",
  name: "Localization",
  category: "localization",
  group: "Localization",
  features: {
    "pk.tax": feature({ name: "Pakistan taxes", release: "R1" }),
    "pk.fbr": feature({
      name: "FBR fiscalization",
      release: "R1",
      requires: ["pos.fiscalization"]
    }),
    "pk.pra": feature({
      name: "PRA fiscalization",
      release: "R1",
      requires: ["pos.fiscalization"]
    }),
    "pk.srb": feature({
      name: "SRB fiscalization",
      release: "later",
      requires: ["pos.fiscalization"]
    }),
    "pk.kpra": feature({
      name: "KPRA fiscalization",
      release: "later",
      requires: ["pos.fiscalization"]
    }),
    "pk.bra": feature({
      name: "BRA fiscalization",
      release: "later",
      requires: ["pos.fiscalization"]
    }),
    "pk.onebill": feature({ name: "1BILL collection", release: "R1", requires: ["finance.core"] }),
    "pk.payroll": feature({
      name: "Pakistan payroll statutory rules",
      release: "R1",
      requires: ["payroll.statutory"]
    })
  }
});

// src/registry/modules/collaboration.ts
var meetings = defineModule({
  key: "meetings",
  name: "Meetings",
  category: "business",
  group: "Collaboration",
  features: {
    core: feature({
      name: "Meetings",
      release: "R1",
      resources: {
        meetings: actions(["view", "create", "update", "cancel"], {
          special: ["publish_minutes", "view_confidential"]
        })
      }
    }),
    agenda: feature({ name: "Agenda & Pre-reads", release: "R1", requires: ["meetings.core"] }),
    minutes: feature({
      name: "Minutes, Decisions & Actions",
      release: "R1",
      requires: ["meetings.core"]
    }),
    rooms: feature({ name: "Rooms & Resources", release: "R1", requires: ["meetings.core"] }),
    booking: feature({ name: "Booking Slots", release: "R2", requires: ["meetings.core"] }),
    calendar_sync: feature({ name: "Calendar Sync", release: "R2", requires: ["meetings.core"] }),
    governance: feature({
      name: "Board Governance",
      release: "later",
      requires: ["meetings.minutes"]
    })
  }
});
var projects = defineModule({
  key: "projects",
  name: "Projects & Tasks",
  category: "business",
  group: "Collaboration",
  features: {
    tasks: feature({ name: "Tasks", release: "R1" }),
    projects: feature({ name: "Projects", release: "R1" }),
    time: feature({ name: "Time Tracking", release: "R1", requires: ["projects.projects"] }),
    costing: feature({ name: "Project Costing", release: "R2", requires: ["projects.projects"] }),
    billing: feature({
      name: "Project Billing",
      release: "R2",
      requires: ["projects.projects", "sales.invoicing"]
    }),
    portal: feature({ name: "Client Portal", release: "later", requires: ["projects.projects"] })
  }
});
var helpdesk = defineModule({
  key: "helpdesk",
  name: "Helpdesk & Service",
  category: "business",
  group: "Collaboration",
  features: {
    tickets: feature({ name: "Tickets", release: "R1" }),
    sla: feature({ name: "SLAs", release: "R1", requires: ["helpdesk.tickets"] }),
    kb: feature({ name: "Knowledge Base", release: "R2" }),
    contracts: feature({
      name: "Service Contracts & Warranty",
      release: "R2",
      requires: ["helpdesk.tickets"]
    }),
    field: feature({ name: "Field Service", release: "later", requires: ["helpdesk.tickets"] })
  }
});
var documents = defineModule({
  key: "documents",
  name: "Documents",
  category: "business",
  group: "Collaboration",
  features: {
    library: feature({ name: "Document Library", release: "R2" }),
    acknowledge: feature({
      name: "Acknowledgements",
      release: "R2",
      requires: ["documents.library"]
    }),
    expiry: feature({ name: "Expiry Tracking", release: "R2" }),
    esign: feature({ name: "E-signature", release: "later" })
  }
});
var fleet = defineModule({
  key: "fleet",
  name: "Fleet & Transport",
  category: "business",
  group: "Collaboration",
  features: {
    vehicles: feature({ name: "Vehicles & Drivers", release: "R2" }),
    fuel: feature({ name: "Fuel & Trips", release: "R2", requires: ["fleet.vehicles"] }),
    maintenance: feature({
      name: "Vehicle Maintenance",
      release: "later",
      requires: ["fleet.vehicles"]
    })
  }
});
var announcements = defineModule({
  key: "announcements",
  name: "Announcements",
  category: "business",
  group: "Collaboration",
  features: {
    board: feature({ name: "Notice Board", release: "R1" }),
    polls: feature({ name: "Polls & Surveys", release: "later" })
  }
});

// src/registry/modules/core.ts
var core = defineModule({
  key: "core",
  name: "Core services",
  category: "core",
  group: "Core",
  features: {
    org: feature({
      name: "Organization & Settings",
      release: "R1",
      limits: ["branches.max"],
      resources: {
        company: actions(["view", "configure"]),
        legal_entities: actions(["view", "create", "update", "delete"]),
        branches: actions(["view", "create", "update", "delete"]),
        departments: actions(["view", "create", "update", "delete"]),
        teams: actions(["view", "create", "update", "delete"]),
        positions: actions(["view", "create", "update", "delete"]),
        cost_centres: actions(["view", "create", "update", "delete"]),
        settings: actions(["view", "configure"]),
        plan: actions(["view"], { special: ["request"] }),
        billing: actions(["view", "configure"])
      },
      menu: [
        {
          path: "/settings/overview",
          label: "nav.settings.overview",
          requires: "core.company.view"
        },
        { path: "/settings/company", label: "nav.settings.company", requires: "core.company.view" },
        {
          path: "/settings/organization",
          label: "nav.settings.organization",
          requires: "core.branches.view"
        },
        { path: "/settings/plan", label: "nav.settings.plan", requires: "core.plan.view" },
        { path: "/settings/billing", label: "nav.settings.billing", requires: "core.billing.view" }
      ]
    }),
    iam: feature({
      name: "Identity & Access",
      release: "R1",
      limits: ["users.max", "devices.max", "devices.kiosks.max"],
      resources: {
        members: actions(["view", "update", "export"], {
          special: [
            "invite",
            "suspend",
            "reactivate",
            "deactivate",
            "send_reset",
            "require_mfa",
            "sign_out_all",
            "transfer_ownership"
          ]
        }),
        join_links: actions(["view", "create", "update", "delete"]),
        join_requests: actions(["view", "approve", "reject"]),
        roles: actions(["view", "create", "update", "delete", "assign"]),
        security_policy: actions(["view", "configure"]),
        sessions: actions(["view"], { special: ["revoke"] }),
        devices: actions(["view", "create", "update"], { special: ["pair", "revoke"] }),
        support_grants: actions(["view", "create"], { special: ["revoke"] })
      },
      menu: [
        { path: "/settings/users", label: "nav.settings.users", requires: "core.members.view" },
        {
          path: "/settings/join-requests",
          label: "nav.settings.join_requests",
          requires: "core.join_requests.view"
        },
        { path: "/settings/roles", label: "nav.settings.roles", requires: "core.roles.view" },
        {
          path: "/settings/security",
          label: "nav.settings.security",
          requires: "core.security_policy.view"
        },
        { path: "/settings/devices", label: "nav.settings.devices", requires: "core.devices.view" },
        {
          path: "/settings/support",
          label: "nav.settings.support",
          requires: "core.support_grants.view"
        }
      ]
    }),
    parties: feature({
      name: "Parties",
      release: "R1",
      resources: {
        parties: actions(["view", "create", "update", "export"], { special: ["merge"] }),
        // Sensitive: national ID and passport numbers (Part 04 §4.9.4).
        identity_numbers: actions(["view"])
      },
      // Replaces the old build's Business Partners (Part 06 §6.2.1).
      menu: [{ path: "/parties", label: "nav.parties", requires: "core.parties.view" }]
    }),
    files: feature({
      name: "Files & Attachments",
      release: "R1",
      limits: ["storage.gb"],
      resources: { files: actions(["view", "create", "delete"]) }
    }),
    activity: feature({
      name: "Activity & Comments",
      release: "R1",
      resources: {
        comments: actions(["view", "create", "update", "delete"]),
        tasks: actions(["view", "create", "update", "assign"])
      },
      menu: [{ path: "/tasks", label: "nav.tasks", requires: "core.tasks.view" }]
    }),
    notify: feature({
      name: "Notifications",
      release: "R1",
      limits: ["messaging.sms.monthly", "messaging.whatsapp.monthly"],
      resources: {
        notifications: actions(["view"]),
        notification_rules: actions(["view", "configure"])
      },
      menu: [
        { path: "/notifications", label: "nav.notifications", requires: "core.notifications.view" },
        {
          path: "/settings/notifications",
          label: "nav.settings.notifications",
          requires: "core.notification_rules.view"
        }
      ]
    }),
    workflow: feature({
      name: "Workflow & Approvals",
      release: "R1",
      resources: {
        workflows: actions(["view", "configure"]),
        approvals: actions(["view", "approve", "reject"], { special: ["delegate"] })
      },
      menu: [
        { path: "/approvals", label: "nav.approvals", requires: "core.approvals.view" },
        {
          path: "/settings/workflows",
          label: "nav.settings.workflows",
          requires: "core.workflows.view"
        }
      ]
    }),
    numbering: feature({
      name: "Numbering, document templates and printing",
      release: "R1",
      resources: {
        numbering_series: actions(["view", "configure"]),
        document_templates: actions(["view", "configure"])
      },
      menu: [
        {
          path: "/settings/numbering",
          label: "nav.settings.numbering",
          requires: "core.numbering_series.view"
        },
        {
          path: "/settings/templates",
          label: "nav.settings.templates",
          requires: "core.document_templates.view"
        }
      ]
    }),
    audit: feature({
      name: "Audit",
      release: "R1",
      resources: { audit: actions(["view", "export"]) },
      menu: [{ path: "/settings/audit", label: "nav.settings.audit", requires: "core.audit.view" }]
    }),
    reports: feature({
      name: "Reports engine",
      release: "R1",
      resources: {
        reports: actions(["view", "export"]),
        dashboards: actions(["view", "configure"])
      },
      menu: [
        { path: "/reports", label: "nav.reports", requires: "core.reports.view" },
        {
          path: "/settings/dashboards",
          label: "nav.settings.dashboards",
          requires: "core.dashboards.view"
        }
      ]
    }),
    data: feature({
      name: "Import / Export",
      release: "R1",
      resources: { data: actions(["import", "export"]) },
      menu: [{ path: "/settings/data", label: "nav.settings.data", requires: "core.data.import" }]
    }),
    integrations: feature({
      name: "Integrations, API keys and webhooks",
      release: "R1",
      limits: ["api.calls.daily"],
      resources: {
        integrations: actions(["view", "configure"]),
        api_keys: actions(["view", "create"], { special: ["revoke"] }),
        webhooks: actions(["view", "create", "update", "delete"])
      },
      menu: [
        {
          path: "/settings/integrations",
          label: "nav.settings.integrations",
          requires: "core.integrations.view"
        }
      ]
    }),
    search: feature({ name: "Search", release: "R1" }),
    custom_fields: feature({
      name: "Custom fields",
      release: "later",
      alwaysOn: false,
      resources: { custom_fields: actions(["view", "configure"]) }
    })
  }
});

// src/registry/modules/finance-operations.ts
var finance = defineModule({
  key: "finance",
  name: "Finance & Accounting",
  category: "business",
  group: "Finance",
  features: {
    core: feature({
      name: "General Ledger",
      release: "R1",
      alwaysOn: true,
      resources: {
        journal_entries: actions([
          "view",
          "create",
          "update",
          "submit",
          "approve",
          "post",
          "reverse",
          "export"
        ]),
        periods: actions(["view", "configure"], { special: ["close", "lock"] })
      }
    }),
    receivables: feature({ name: "Receivables", release: "R1" }),
    payables: feature({
      name: "Payables",
      release: "R1",
      resources: {
        payments: actions(["view", "create", "approve", "export"], { special: ["release"] })
      }
    }),
    banking: feature({
      name: "Banking",
      release: "R1",
      // Sensitive: bank account numbers and IBANs (Part 04 §4.9.4).
      resources: { bank_details: actions(["view"]) }
    }),
    cheques: feature({ name: "Cheques & PDC", release: "R1", requires: ["finance.banking"] }),
    cash: feature({ name: "Cash & Petty Cash", release: "R1" }),
    tax: feature({ name: "Taxes", release: "R1" }),
    multicurrency: feature({ name: "Multi-currency", release: "R2" }),
    dimensions: feature({ name: "Dimensions", release: "R1" }),
    budgets: feature({
      name: "Budgets",
      release: "R1",
      // Budget setup: budget heads, the departments' yearly proposals and the annual budget.
      resources: {
        budget_heads: actions(["view", "create", "update", "delete"]),
        budget_proposals: actions([
          "view",
          "create",
          "update",
          "delete",
          "submit",
          "approve",
          "reject",
          "export"
        ]),
        annual_budgets: actions(["view", "create", "submit", "approve", "reject"]),
        // Scenarios (versions of a year's budget) with their lines, and distribution methods.
        budget_scenarios: actions(["view", "create", "update", "delete"]),
        distribution_methods: actions(["view", "create", "update", "delete"])
      },
      menu: [{ path: "/budgets", label: "nav.budgets", requires: "finance.budget_proposals.view" }]
    }),
    assets: feature({ name: "Fixed Assets", release: "R2" }),
    close: feature({ name: "Period Close", release: "R1" }),
    consolidation: feature({
      name: "Consolidation",
      release: "later",
      requires: ["addon.multi_entity"]
    }),
    intercompany: feature({
      name: "Intercompany",
      release: "later",
      requires: ["addon.multi_entity"]
    })
  }
});
var sales = defineModule({
  key: "sales",
  name: "Sales & CRM",
  category: "business",
  group: "Sales",
  requires: ["finance.core"],
  features: {
    crm: feature({ name: "CRM", release: "R1" }),
    quotations: feature({ name: "Quotations", release: "R1" }),
    orders: feature({ name: "Sales Orders", release: "R1" }),
    deliveries: feature({
      name: "Deliveries",
      release: "R1",
      requires: ["sales.orders", "inventory.stock"]
    }),
    invoicing: feature({
      name: "Invoicing",
      release: "R1",
      resources: {
        invoices: actions([
          "view",
          "create",
          "update",
          "post",
          "cancel",
          "print",
          "send",
          "export"
        ])
      }
    }),
    pricing: feature({
      name: "Pricing & Promotions",
      release: "R1",
      // Price lists with period and volume prices, and customers' special prices.
      resources: {
        price_lists: actions(["view", "create", "update", "delete"]),
        special_prices: actions(["view", "update"])
      }
    }),
    returns: feature({ name: "Returns", release: "R1", requires: ["sales.invoicing"] }),
    commissions: feature({ name: "Commissions", release: "R2" }),
    territories: feature({ name: "Territories", release: "R1" }),
    portal: feature({ name: "Customer portal", release: "later" })
  }
});
var purchasing = defineModule({
  key: "purchasing",
  name: "Purchasing",
  category: "business",
  group: "Operations",
  requires: ["finance.core"],
  features: {
    requisitions: feature({ name: "Purchase Requisitions", release: "R1" }),
    rfq: feature({ name: "Quotations & Comparison", release: "R2" }),
    orders: feature({ name: "Purchase Orders", release: "R1" }),
    receipts: feature({ name: "Goods Receipts", release: "R1", requires: ["purchasing.orders"] }),
    bills: feature({ name: "Vendor Bills", release: "R1" }),
    matching: feature({
      name: "Three-way Match",
      release: "R2",
      requires: ["purchasing.orders", "purchasing.receipts", "purchasing.bills"]
    }),
    landed_costs: feature({ name: "Landed Costs", release: "R2", requires: ["inventory.stock"] }),
    returns: feature({ name: "Purchase Returns", release: "R1" }),
    suppliers: feature({ name: "Supplier Performance", release: "later" })
  }
});
var inventory = defineModule({
  key: "inventory",
  name: "Inventory & Warehousing",
  category: "business",
  group: "Operations",
  features: {
    stock: feature({
      name: "Stock",
      release: "R1",
      resources: {
        items: actions(["view", "create", "update"]),
        units: actions(["view", "create", "update"]),
        categories: actions(["view", "create", "update"]),
        warehouses: actions(["view", "create", "update"]),
        stock: actions(["view"], { special: ["receive", "issue"] }),
        // Item management: alternative items and the suppliers' catalog numbers.
        alternative_items: actions(["view", "update"]),
        catalog_numbers: actions(["view", "update"]),
        // Inventory reports (§6.6.3); values in them also need inventory.costs.view.
        reports: actions(["view", "export"])
      }
    }),
    transfers: feature({
      name: "Transfers",
      release: "R1",
      requires: ["inventory.stock"],
      resources: {
        transfers: actions(["view", "create", "update", "delete"], {
          special: ["dispatch", "receive"]
        })
      }
    }),
    adjustments: feature({
      name: "Adjustments",
      release: "R1",
      requires: ["inventory.stock"],
      resources: {
        adjustments: actions(["view", "create", "update", "delete", "approve", "post"])
      }
    }),
    counts: feature({
      name: "Stock Counts",
      release: "R1",
      requires: ["inventory.stock"],
      resources: { counts: actions(["view", "create", "update", "delete", "post"]) }
    }),
    valuation: feature({
      name: "Valuation",
      release: "R1",
      requires: ["inventory.stock"],
      // Sensitive: cost prices, margins and supplier prices (Part 04 §4.9.4).
      resources: { costs: actions(["view"]) }
    }),
    reorder: feature({
      name: "Reorder",
      release: "R1",
      requires: ["inventory.stock"],
      // Reorder suggestions from the stock levels set per item and warehouse.
      resources: { reorder: actions(["view"]) }
    }),
    batches: feature({ name: "Batches & Expiry", release: "R2", requires: ["inventory.stock"] }),
    serials: feature({ name: "Serial Numbers", release: "R2", requires: ["inventory.stock"] }),
    variants: feature({ name: "Variants", release: "R2", requires: ["inventory.stock"] }),
    bins: feature({ name: "Bin Locations", release: "later", requires: ["inventory.stock"] }),
    barcodes: feature({ name: "Barcodes & Labels", release: "R1", requires: ["inventory.stock"] }),
    kits: feature({ name: "Kits & Bundles", release: "R2", requires: ["inventory.stock"] })
  }
});
var pos = defineModule({
  key: "pos",
  name: "Point of Sale",
  category: "business",
  group: "Sales",
  features: {
    core: feature({
      name: "POS",
      release: "R1",
      requires: ["finance.core"],
      limits: ["pos.terminals.max"],
      resources: {
        shifts: actions(["view"], { special: ["open", "close", "reopen", "cash_movement"] })
      }
    }),
    // Needs the country pack's fiscal adapter (§2.9.6); hidden where none exists.
    fiscalization: feature({ name: "Fiscal Integration", release: "R1", requires: ["pos.core"] }),
    promotions: feature({ name: "Promotions", release: "R2", requires: ["pos.core"] }),
    loyalty: feature({ name: "Loyalty", release: "R2", requires: ["pos.core"] }),
    customer_display: feature({ name: "Customer Display", release: "R2", requires: ["pos.core"] }),
    gift_cards: feature({ name: "Gift Cards", release: "later", requires: ["pos.core"] })
  }
});
var manufacturing = defineModule({
  key: "manufacturing",
  name: "Manufacturing",
  category: "business",
  group: "Operations",
  requires: ["inventory.stock"],
  features: {
    bom: feature({ name: "Bills of Materials", release: "later" }),
    routing: feature({ name: "Work Centres & Routings", release: "later" }),
    orders: feature({
      name: "Production Orders",
      release: "later",
      requires: ["manufacturing.bom"]
    }),
    mrp: feature({ name: "Material Planning", release: "later", requires: ["manufacturing.bom"] }),
    quality: feature({ name: "Quality", release: "later" }),
    subcontracting: feature({ name: "Subcontracting", release: "later" })
  }
});
var maintenance = defineModule({
  key: "maintenance",
  name: "Assets & Maintenance",
  category: "business",
  group: "Operations",
  features: {
    equipment: feature({ name: "Equipment register", release: "later" }),
    preventive: feature({
      name: "Preventive maintenance",
      release: "later",
      requires: ["maintenance.equipment"]
    }),
    work_orders: feature({
      name: "Work orders",
      release: "later",
      requires: ["maintenance.equipment"]
    })
  }
});
var analytics = defineModule({
  key: "analytics",
  name: "Analytics & Reports",
  category: "business",
  group: "Reports",
  features: {
    scheduled: feature({ name: "Scheduled reports", release: "R1" }),
    builder: feature({ name: "Report builder", release: "R2" }),
    dashboards: feature({ name: "Dashboard builder", release: "R2" }),
    warehouse: feature({ name: "Data export to BI", release: "later" })
  }
});

// src/registry/modules/industry-other.ts
var realestate = defineModule({
  key: "realestate",
  name: "Real Estate & Housing",
  category: "industry",
  group: "Real Estate",
  requires: ["finance.core"],
  features: {
    inventory: feature({ name: "Projects & Inventory", release: "R1" }),
    sales: feature({
      name: "Bookings & Allotments",
      release: "R1",
      requires: ["realestate.inventory"]
    }),
    plans: feature({ name: "Payment Plans", release: "R1", requires: ["realestate.sales"] }),
    billing: feature({
      name: "Instalment Challans & Collection",
      release: "R1",
      requires: ["realestate.plans"]
    }),
    surcharge: feature({ name: "Surcharge", release: "R1", requires: ["realestate.billing"] }),
    transfers: feature({ name: "Transfers", release: "R2", requires: ["realestate.sales"] }),
    possession: feature({ name: "Possession", release: "R2", requires: ["realestate.sales"] }),
    maintenance: feature({
      name: "Society Maintenance Billing",
      release: "R2",
      requires: ["realestate.inventory"]
    }),
    dealers: feature({
      name: "Dealers & Commissions",
      release: "R2",
      requires: ["realestate.sales"]
    }),
    cancellations: feature({
      name: "Cancellations & Refunds",
      release: "R2",
      requires: ["realestate.sales"]
    })
  }
});
var retail = defineModule({
  key: "retail",
  name: "Retail",
  category: "industry",
  group: "Retail & Distribution",
  requires: ["pos.core", "inventory.stock"],
  features: {
    stores: feature({ name: "Multi-store Retail", release: "R1" }),
    fbr: feature({
      name: "FBR Tier-1 Integration",
      release: "R1",
      requires: ["pos.fiscalization"]
    }),
    loyalty: feature({ name: "Loyalty & Gift Cards", release: "R2", requires: ["pos.loyalty"] })
  }
});
var distribution = defineModule({
  key: "distribution",
  name: "Distribution",
  category: "industry",
  group: "Retail & Distribution",
  requires: ["sales.orders", "inventory.stock"],
  features: {
    routes: feature({ name: "Routes & Beats", release: "R2" }),
    order_booking: feature({
      name: "Order Booking App",
      release: "R2",
      requires: ["distribution.routes"]
    }),
    van_sales: feature({ name: "Van Sales & Delivery", release: "R2" }),
    schemes: feature({ name: "Trade Schemes", release: "R2" }),
    credit: feature({ name: "Credit Control", release: "R2" })
  }
});
var clinic = defineModule({
  key: "clinic",
  name: "Clinic & Diagnostics",
  category: "industry",
  group: "Clinic",
  requires: ["finance.core"],
  features: {
    patients: feature({ name: "Patients", release: "later" }),
    appointments: feature({
      name: "Appointments & Queues",
      release: "later",
      requires: ["clinic.patients"]
    }),
    consultations: feature({
      name: "Consultations",
      release: "later",
      requires: ["clinic.patients"]
    }),
    laboratory: feature({ name: "Laboratory", release: "later", requires: ["clinic.patients"] }),
    pharmacy: feature({ name: "Pharmacy", release: "later", requires: ["inventory.stock"] }),
    billing: feature({
      name: "Billing & Insurance Panels",
      release: "later",
      requires: ["clinic.patients"]
    })
  }
});

// src/registry/modules/people.ts
var hr = defineModule({
  key: "hr",
  name: "HR Core",
  category: "business",
  group: "People",
  features: {
    core: feature({
      name: "Employee Records",
      release: "R1",
      resources: {
        employees: actions(["view", "create", "update", "export", "view_sensitive"]),
        // Sensitive: medical notes (Part 04 §4.9.4).
        medical: actions(["view"])
      }
    }),
    lifecycle: feature({ name: "Employee Lifecycle", release: "R1", requires: ["hr.core"] }),
    letters: feature({ name: "Letters", release: "R1", requires: ["hr.core"] }),
    discipline: feature({ name: "Discipline", release: "R2", requires: ["hr.core"] }),
    assets: feature({ name: "Assets Issued", release: "R2", requires: ["hr.core"] }),
    training: feature({ name: "Training", release: "later", requires: ["hr.core"] })
  }
});
var attendance = defineModule({
  key: "attendance",
  name: "Attendance & Time",
  category: "business",
  group: "People",
  requires: ["hr.core"],
  features: {
    shifts: feature({ name: "Shifts & Rosters", release: "R1" }),
    capture: feature({ name: "Attendance Capture", release: "R1" }),
    rules: feature({ name: "Rules", release: "R1" }),
    sheet: feature({ name: "Monthly Attendance Sheet", release: "R1" }),
    corrections: feature({ name: "Corrections", release: "R1" }),
    overtime: feature({ name: "Overtime", release: "R1" }),
    timesheets: feature({ name: "Timesheets", release: "R2" }),
    holidays: feature({ name: "Holiday Calendars", release: "R1" })
  }
});
var leave = defineModule({
  key: "leave",
  name: "Leave",
  category: "business",
  group: "People",
  requires: ["hr.core"],
  features: {
    types: feature({ name: "Leave Types & Policies", release: "R1" }),
    applications: feature({
      name: "Applications",
      release: "R1",
      requires: ["leave.types"],
      resources: { applications: actions(["view", "create", "approve", "cancel"]) }
    }),
    balances: feature({ name: "Balances", release: "R1", requires: ["leave.types"] }),
    calendar: feature({ name: "Team Calendar", release: "R1" }),
    encashment: feature({ name: "Encashment", release: "R2" }),
    compoff: feature({ name: "Compensatory Off", release: "R2" })
  }
});
var payroll = defineModule({
  key: "payroll",
  name: "Payroll",
  category: "business",
  group: "People",
  requires: ["hr.core", "finance.core"],
  recommends: ["attendance.sheet", "leave.applications"],
  features: {
    structures: feature({
      name: "Pay Structures",
      release: "R1",
      // Sensitive: salaries, pay components and others' payslips (Part 04 §4.9.4).
      resources: { compensation: actions(["view_sensitive"]) }
    }),
    periods: feature({ name: "Pay Periods", release: "R1" }),
    runs: feature({
      name: "Payroll Runs",
      release: "R1",
      requires: ["payroll.structures", "payroll.periods"],
      limits: ["payroll.employees.max"],
      resources: {
        runs: actions(["view", "create", "approve", "post"], {
          special: ["generate", "cancel", "bank_file"]
        })
      }
    }),
    adjustments: feature({ name: "Monthly Adjustments", release: "R1" }),
    loans: feature({ name: "Loans & Advances", release: "R1" }),
    tax: feature({ name: "Income Tax", release: "R1" }),
    statutory: feature({ name: "Statutory Contributions", release: "R1" }),
    payments: feature({ name: "Salary Payments", release: "R1" }),
    payslips: feature({ name: "Payslips", release: "R1" }),
    settlement: feature({ name: "Final Settlement", release: "R2" }),
    bonus: feature({ name: "Bonuses & Increments", release: "R2" }),
    costing: feature({ name: "Cost Allocation", release: "R2" })
  }
});
var recruitment = defineModule({
  key: "recruitment",
  name: "Recruitment",
  category: "business",
  group: "People",
  // Works alone; hired candidates become employees only once HR Core is on (§2.9.6).
  recommends: ["hr.core", "meetings.core"],
  features: {
    requisitions: feature({ name: "Job Requisitions", release: "R1" }),
    postings: feature({ name: "Job Postings & Careers Page", release: "R1" }),
    applications: feature({ name: "Applications", release: "R1" }),
    pipeline: feature({
      name: "Candidate Pipeline",
      release: "R1",
      resources: {
        candidates: actions(["view", "create", "update", "export"], { special: ["move_stage"] })
      }
    }),
    interviews: feature({ name: "Interviews & Scorecards", release: "R1" }),
    offers: feature({ name: "Offers", release: "R1" }),
    onboarding: feature({ name: "Hire & Onboard", release: "R1", requires: ["hr.core"] }),
    talent_pool: feature({ name: "Talent Pool", release: "R2" })
  }
});
var performance = defineModule({
  key: "performance",
  name: "Performance",
  category: "business",
  group: "People",
  requires: ["hr.core"],
  features: {
    goals: feature({ name: "Goals & KPIs", release: "R2" }),
    reviews: feature({ name: "Review Cycles", release: "R2" }),
    feedback: feature({ name: "Continuous Feedback", release: "later" }),
    outcomes: feature({ name: "Outcomes", release: "R2" })
  }
});
var expenses = defineModule({
  key: "expenses",
  name: "Expenses & Travel",
  category: "business",
  group: "People",
  recommends: ["hr.core", "finance.payables"],
  features: {
    claims: feature({ name: "Expense Claims", release: "R1" }),
    travel: feature({ name: "Travel & TA/DA", release: "R2" }),
    cards: feature({ name: "Company Cards", release: "later" })
  }
});
var ess = defineModule({
  key: "ess",
  name: "Employee Self-Service",
  category: "business",
  group: "People",
  requires: ["hr.core"],
  features: {
    portal: feature({ name: "Self-Service", release: "R1", scopes: ["own"] })
  }
});

// src/registry/modules/restaurant.ts
var shared = {
  settings: actions(["view", "configure"]),
  reports: actions(["view", "export"])
};
var restaurant = defineModule({
  key: "restaurant",
  name: "Restaurant",
  category: "industry",
  group: "Restaurant",
  requires: ["pos.core", "finance.core"],
  recommends: ["inventory.stock"],
  features: {
    floor: feature({
      name: "Floors & Tables",
      release: "R1",
      scopes: ["assigned", "branch", "company"],
      resources: {
        floors: actions(["view", "create", "update", "delete"]),
        sections: actions(["view", "create", "update", "delete", "assign"]),
        tables: actions(["view", "create", "update", "delete"], {
          special: ["seat", "transfer", "merge", "mark_clean"]
        }),
        settings: shared.settings
      },
      menu: [
        {
          path: "/restaurant/floor",
          label: "nav.restaurant.floor",
          requires: "restaurant.tables.view"
        }
      ]
    }),
    menu: feature({
      name: "Menu",
      release: "R1",
      scopes: ["branch", "company"],
      resources: {
        menu_categories: actions(["view", "create", "update", "delete"]),
        menu_items: actions(["view", "create", "update", "delete"], {
          special: ["mark_unavailable"]
        }),
        modifier_groups: actions(["view", "create", "update", "delete"]),
        combos: actions(["view", "create", "update", "delete"]),
        settings: shared.settings,
        reports: shared.reports
      },
      menu: [
        {
          path: "/restaurant/menu",
          label: "nav.restaurant.menu",
          requires: "restaurant.menu_items.view"
        },
        {
          path: "/restaurant/settings",
          label: "nav.restaurant.settings",
          requires: "restaurant.settings.view"
        }
      ]
    }),
    waiter_app: feature({
      name: "Waiter App",
      release: "R1",
      requires: ["restaurant.menu", "restaurant.floor"],
      limits: ["restaurant.waiter_devices.max"],
      scopes: ["assigned", "branch", "company"],
      resources: {
        orders: actions(["view", "create", "update"], { special: ["send_to_kitchen", "transfer"] }),
        voids: actions([], { special: ["request"] }),
        bills: actions([], { special: ["request"] })
      },
      menu: [
        {
          path: "/restaurant/waiter",
          label: "nav.restaurant.waiter",
          requires: "restaurant.orders.create"
        }
      ]
    }),
    kds: feature({
      name: "Kitchen Display",
      release: "R1",
      requires: ["restaurant.menu"],
      recommends: ["restaurant.floor"],
      limits: ["kds.screens.max"],
      scopes: ["assigned", "branch", "company"],
      resources: {
        stations: actions(["view", "create", "update", "delete"]),
        kds_tickets: actions(["view"], { special: ["start", "bump", "recall"] })
      },
      menu: [
        {
          path: "/restaurant/kitchen",
          label: "nav.restaurant.kitchen",
          requires: "restaurant.kds_tickets.view"
        }
      ]
    }),
    cashier: feature({
      name: "Cashier & Billing",
      release: "R1",
      scopes: ["own", "branch", "company"],
      resources: {
        orders: actions(["view", "create", "update"], {
          special: ["send_to_kitchen", "transfer", "complimentary"]
        }),
        bills: actions(["view", "create", "update"], {
          special: ["split", "merge", "discount", "reprint", "refund", "request", "complimentary"]
        }),
        payments: actions(["view", "create"]),
        voids: actions(["view", "approve"], { special: ["request"] }),
        discounts: actions(["view", "create", "approve"]),
        settings: shared.settings,
        reports: shared.reports
      },
      menu: [
        {
          path: "/restaurant/orders",
          label: "nav.restaurant.orders",
          requires: "restaurant.orders.view"
        }
      ]
    }),
    takeaway: feature({
      name: "Takeaway & Counter",
      release: "R1",
      requires: ["restaurant.cashier"],
      scopes: ["own", "branch", "company"],
      resources: {
        orders: actions(["view", "create", "update"], { special: ["send_to_kitchen"] })
      }
    }),
    delivery: feature({
      name: "Delivery",
      release: "R2",
      requires: ["restaurant.cashier"],
      scopes: ["assigned", "branch", "company"],
      resources: {
        orders: actions(["view", "create", "update"], { special: ["send_to_kitchen"] }),
        deliveries: actions(["view", "create", "update", "assign", "cancel"]),
        riders: actions(["view", "create", "update"], { special: ["settle"] }),
        delivery_zones: actions(["view", "create", "update", "delete"])
      },
      menu: [
        {
          path: "/restaurant/delivery",
          label: "nav.restaurant.delivery",
          requires: "restaurant.deliveries.view"
        }
      ]
    }),
    reservations: feature({
      name: "Reservations & Waitlist",
      release: "R2",
      requires: ["restaurant.floor"],
      scopes: ["branch", "company"],
      resources: {
        reservations: actions(["view", "create", "update", "cancel"]),
        waitlist: actions(["view", "create", "update"])
      },
      menu: [
        {
          path: "/restaurant/reservations",
          label: "nav.restaurant.reservations",
          requires: "restaurant.reservations.view"
        }
      ]
    }),
    recipes: feature({
      name: "Recipes & Food Cost",
      release: "R1",
      requires: ["inventory.stock"],
      recommends: ["purchasing.orders"],
      scopes: ["branch", "company"],
      resources: {
        recipes: actions(["view", "create", "update", "delete"]),
        wastage: actions(["view", "create"])
      },
      menu: [
        {
          path: "/restaurant/recipes",
          label: "nav.restaurant.recipes",
          requires: "restaurant.recipes.view"
        }
      ]
    }),
    qr_ordering: feature({
      name: "QR Menu & Table Ordering",
      release: "R3",
      requires: ["restaurant.menu"],
      resources: {
        qr_menus: actions(["view", "configure"]),
        qr_orders: actions(["view"], { special: ["confirm"] })
      }
    }),
    loyalty: feature({
      name: "Guests & Loyalty",
      release: "R2",
      requires: ["core.parties"],
      resources: {
        // contact_view is the sensitive guest contact group (Part 04 §4.9.4).
        guests: actions(["view", "create", "update", "export"], {
          special: ["merge", "contact_view"]
        }),
        loyalty: actions(["view"], { special: ["adjust"] })
      },
      menu: [
        {
          path: "/restaurant/guests",
          label: "nav.restaurant.guests",
          requires: "restaurant.guests.view"
        }
      ]
    }),
    hub: feature({
      name: "Outlet Hub (local-network mode)",
      release: "R2",
      requiresAnyOf: ["restaurant.waiter_app", "restaurant.kds"],
      resources: { hub: actions(["view", "configure"], { special: ["pair"] }) }
    })
  }
});

// src/registry/modules/school.ts
var shared2 = {
  settings: actions(["view", "configure"]),
  reports: actions(["view", "export"])
};
var school = defineModule({
  key: "school",
  name: "School",
  category: "industry",
  group: "School",
  features: {
    academics: feature({
      name: "Academic Structure",
      release: "R1",
      scopes: ["assigned", "branch", "company"],
      resources: {
        academic_years: actions(["view", "create", "update", "delete"]),
        terms: actions(["view", "create", "update", "delete"]),
        grade_levels: actions(["view", "create", "update", "delete"]),
        sections: actions(["view", "create", "update", "delete"]),
        subjects: actions(["view", "create", "update", "delete"]),
        teacher_assignments: actions(["view", "create", "update", "delete"]),
        settings: shared2.settings,
        reports: shared2.reports
      },
      menu: [
        {
          path: "/school/academics",
          label: "nav.school.academics",
          requires: "school.sections.view"
        },
        {
          path: "/school/settings",
          label: "nav.school.settings",
          requires: "school.settings.view"
        }
      ]
    }),
    sis: feature({
      name: "Students",
      release: "R1",
      requires: ["school.academics"],
      limits: ["school.students.max"],
      scopes: ["own", "assigned", "branch", "company"],
      resources: {
        students: actions(["view", "create", "update", "export", "import", "view_sensitive"]),
        // contact_view is the sensitive guardian contact group (Part 04 §4.9.4).
        guardians: actions(["view", "create", "update"], { special: ["contact_view"] }),
        families: actions(["view", "create", "update"]),
        medical: actions(["view"]),
        certificates: actions(["view"], { special: ["issue"] }),
        withdrawals: actions(["view", "create", "approve"]),
        promotions: actions(["view"], { special: ["run"] }),
        settings: shared2.settings,
        reports: shared2.reports
      },
      menu: [
        {
          path: "/school/students",
          label: "nav.school.students",
          requires: "school.students.view"
        }
      ]
    }),
    admissions: feature({
      name: "Admissions",
      release: "R1",
      requires: ["school.sis"],
      scopes: ["own", "assigned", "branch", "company"],
      resources: {
        enquiries: actions(["view", "create", "update", "assign"]),
        applications: actions(["view", "create", "update", "reject"], {
          special: ["offer", "enroll"]
        }),
        admission_tests: actions(["view", "create", "update"], { special: ["enter_marks"] }),
        merit_lists: actions(["view", "create"], { special: ["publish"] }),
        offers: actions(["view", "create", "cancel"])
      },
      menu: [
        {
          path: "/school/admissions",
          label: "nav.school.admissions",
          requires: "school.applications.view"
        }
      ]
    }),
    attendance: feature({
      name: "Student Attendance",
      release: "R1",
      requires: ["school.sis"],
      scopes: ["own", "assigned", "branch", "company"],
      resources: {
        attendance: actions(["view", "update"], { special: ["mark", "approve_leave"] }),
        leave_requests: actions(["view", "create", "approve"]),
        reports: shared2.reports
      },
      menu: [
        {
          path: "/school/attendance",
          label: "nav.school.attendance",
          requires: "school.attendance.view"
        }
      ]
    }),
    fees: feature({
      name: "Fees & Challans",
      release: "R1",
      requires: ["school.sis", "finance.core"],
      recommends: ["localization.pk.onebill"],
      scopes: ["own", "assigned", "branch", "company"],
      resources: {
        fee_heads: actions(["view", "create", "update", "delete"]),
        fee_structures: actions(["view", "create", "update", "delete"]),
        challans: actions(["view", "print", "send", "cancel"], { special: ["generate"] }),
        payments: actions(["view", "import"], { special: ["receive", "reconcile", "refund"] }),
        concessions: actions(["view", "create", "approve"]),
        fines: actions(["view"], { special: ["waive"] }),
        reports: shared2.reports
      },
      menu: [{ path: "/school/fees", label: "nav.school.fees", requires: "school.challans.view" }]
    }),
    exams: feature({
      name: "Exams & Report Cards",
      release: "R1",
      requires: ["school.academics", "school.sis"],
      recommends: ["school.attendance"],
      scopes: ["own", "assigned", "branch", "company"],
      resources: {
        exams: actions(["view", "create", "update"], { special: ["schedule"] }),
        marks: actions(["view", "update"], { special: ["enter", "lock"] }),
        results: actions(["view"], { special: ["publish"] }),
        report_cards: actions(["view", "print"], { special: ["publish"] }),
        grading_scales: actions(["view", "create", "update"]),
        reports: shared2.reports
      },
      menu: [{ path: "/school/exams", label: "nav.school.exams", requires: "school.exams.view" }]
    }),
    portal: feature({
      name: "Parent & Student Portal",
      release: "R1",
      requires: ["school.sis"],
      resources: { portal_access: actions(["view"], { special: ["invite", "revoke"] }) }
    }),
    comms: feature({
      name: "Guardian Communication",
      release: "R1",
      requires: ["school.sis"],
      resources: {
        messages: actions(["view", "send"], { special: ["broadcast"] }),
        message_templates: actions(["view", "create", "update"])
      },
      menu: [
        {
          path: "/school/communication",
          label: "nav.school.communication",
          requires: "school.messages.view"
        }
      ]
    }),
    timetable: feature({
      name: "Timetable",
      release: "R2",
      requires: ["school.academics"],
      resources: {
        timetables: actions(["view", "create", "update"], { special: ["publish"] }),
        substitutions: actions(["view", "create"])
      },
      menu: [
        {
          path: "/school/timetable",
          label: "nav.school.timetable",
          requires: "school.timetables.view"
        }
      ]
    }),
    lms: feature({
      name: "Homework & Diary",
      release: "R2",
      requires: ["school.academics"],
      resources: {
        diary: actions(["view", "create", "update"]),
        homework: actions(["view", "create", "update"], { special: ["review"] })
      },
      menu: [{ path: "/school/diary", label: "nav.school.diary", requires: "school.diary.view" }]
    }),
    transport: feature({
      name: "Transport",
      release: "R2",
      requires: ["school.sis", "fleet.vehicles"],
      resources: {
        routes: actions(["view", "create", "update", "delete"]),
        route_assignments: actions(["view", "assign"])
      },
      menu: [
        {
          path: "/school/transport",
          label: "nav.school.transport",
          requires: "school.routes.view"
        }
      ]
    }),
    library: feature({
      name: "Library",
      release: "R2",
      requires: ["school.sis"],
      resources: {
        library_items: actions(["view", "create", "update", "delete"]),
        loans: actions(["view"], { special: ["issue", "return", "renew"] })
      },
      menu: [
        {
          path: "/school/library",
          label: "nav.school.library",
          requires: "school.library_items.view"
        }
      ]
    }),
    hostel: feature({
      name: "Hostel",
      release: "R3",
      requires: ["school.sis"],
      resources: {
        hostel_rooms: actions(["view", "create", "update", "delete"]),
        hostel_allocations: actions(["view", "assign"])
      },
      menu: [
        {
          path: "/school/hostel",
          label: "nav.school.hostel",
          requires: "school.hostel_rooms.view"
        }
      ]
    })
  }
});

// src/registry/sensitive.ts
var SENSITIVE_GROUPS = [
  {
    key: "compensation",
    name: "Salaries, pay components and payslips of others",
    permissions: ["payroll.compensation.view_sensitive"],
    withoutPermission: "hidden"
  },
  {
    key: "identity_numbers",
    name: "National ID (CNIC) and passport numbers",
    permissions: ["core.identity_numbers.view"],
    withoutPermission: "masked"
  },
  {
    key: "bank_details",
    name: "Bank account numbers and IBANs",
    permissions: ["finance.bank_details.view"],
    withoutPermission: "masked"
  },
  {
    key: "medical",
    name: "Medical notes of students and employees",
    permissions: ["hr.medical.view", "school.medical.view"],
    withoutPermission: "hidden"
  },
  {
    key: "contacts",
    name: "Guardian and guest contact details",
    permissions: ["school.guardians.contact_view", "restaurant.guests.contact_view"],
    withoutPermission: "masked"
  },
  {
    key: "costs",
    name: "Cost prices, margins and supplier prices",
    permissions: ["inventory.costs.view"],
    withoutPermission: "hidden"
  }
];

// src/registry/catalogue.ts
var FEATURE_KEY = /^[a-z][a-z0-9_]*\.[a-z0-9_]+(\.[a-z0-9_]+)?$/;
var PERMISSION_KEY = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/;
function buildCatalogue(modules, sensitiveGroups = []) {
  const features = modules.flatMap((m) => m.features);
  const featuresByKey = new Map(features.map((f) => [f.key, f]));
  const owners = /* @__PURE__ */ new Map();
  for (const f of features) {
    for (const p of f.permissions) {
      const list = owners.get(p) ?? [];
      if (!list.includes(f.key)) list.push(f.key);
      owners.set(p, list);
    }
  }
  const effectiveFeatures2 = (given) => {
    const effective = /* @__PURE__ */ new Set();
    for (const key of given) if (featuresByKey.has(key)) effective.add(key);
    for (const f of features) if (f.alwaysOn) effective.add(f.key);
    let changed = true;
    while (changed) {
      changed = false;
      for (const key of [...effective]) {
        const f = featuresByKey.get(key);
        const missing = f.requires.some((r) => !effective.has(r));
        const noneOf = f.requiresAnyOf.length > 0 && !f.requiresAnyOf.some((r) => effective.has(r));
        if (missing || noneOf) {
          effective.delete(key);
          changed = true;
        }
      }
    }
    return effective;
  };
  const cycles = () => {
    const found = [];
    const state = /* @__PURE__ */ new Map();
    const stack = [];
    const visit = (key) => {
      if (state.get(key) === "done") return;
      if (state.get(key) === "visiting") {
        found.push([...stack.slice(stack.indexOf(key)), key]);
        return;
      }
      state.set(key, "visiting");
      stack.push(key);
      const f = featuresByKey.get(key);
      for (const next of [...f?.requires ?? [], ...f?.requiresAnyOf ?? []]) visit(next);
      stack.pop();
      state.set(key, "done");
    };
    for (const f of features) visit(f.key);
    return found;
  };
  const problems = () => {
    const list = [];
    const seenModules = /* @__PURE__ */ new Set();
    for (const m of modules) {
      if (seenModules.has(m.key)) list.push(`duplicate module key ${m.key}`);
      seenModules.add(m.key);
    }
    const seenFeatures = /* @__PURE__ */ new Set();
    for (const f of features) {
      if (seenFeatures.has(f.key)) list.push(`duplicate feature key ${f.key}`);
      seenFeatures.add(f.key);
      if (!FEATURE_KEY.test(f.key)) list.push(`malformed feature key ${f.key}`);
      for (const p of f.permissions) {
        if (!PERMISSION_KEY.test(p)) list.push(`malformed permission key ${p} in ${f.key}`);
      }
      if (new Set(f.permissions).size !== f.permissions.length) {
        list.push(`${f.key} declares a permission twice`);
      }
      for (const t of [...f.requires, ...f.requiresAnyOf, ...f.recommends, ...f.conflicts]) {
        if (!featuresByKey.has(t)) list.push(`${f.key} refers to unknown feature ${t}`);
        if (t === f.key) list.push(`${f.key} refers to itself`);
      }
      if (f.alwaysOn) {
        for (const r of [...f.requires, ...f.requiresAnyOf]) {
          if (featuresByKey.get(r)?.alwaysOn === false) {
            list.push(`always-on ${f.key} requires ${r}, which is not always on`);
          }
        }
      }
      for (const entry of f.menu) {
        if (!f.permissions.includes(entry.requires)) {
          list.push(
            `${f.key} menu ${entry.path} requires ${entry.requires}, not one of its permissions`
          );
        }
      }
    }
    const paths = features.flatMap((f) => f.menu.map((m) => m.path));
    for (const path of new Set(paths)) {
      if (paths.filter((p) => p === path).length > 1) list.push(`menu path ${path} used twice`);
    }
    for (const cycle of cycles()) list.push(`dependency cycle ${cycle.join(" \u2192 ")}`);
    for (const group of sensitiveGroups) {
      for (const p of group.permissions) {
        if (!owners.has(p)) list.push(`sensitive group ${group.key} uses unknown ${p}`);
      }
    }
    return list;
  };
  return {
    modules,
    features,
    permissionKeys: [...owners.keys()].sort(),
    getFeature: (key) => featuresByKey.get(key),
    getModule: (key) => modules.find((m) => m.key === key),
    featuresOfPermission: (permission) => owners.get(permission) ?? [],
    effectiveFeatures: effectiveFeatures2,
    problems
  };
}
var CATALOGUE = buildCatalogue(
  [
    core,
    finance,
    sales,
    purchasing,
    inventory,
    pos,
    manufacturing,
    maintenance,
    analytics,
    hr,
    attendance,
    leave,
    payroll,
    recruitment,
    performance,
    expenses,
    ess,
    meetings,
    projects,
    helpdesk,
    documents,
    fleet,
    announcements,
    restaurant,
    school,
    realestate,
    retail,
    distribution,
    clinic,
    addon,
    localization
  ],
  SENSITIVE_GROUPS
);
var MODULES = CATALOGUE.modules;
var FEATURES = CATALOGUE.features;
var PERMISSION_KEYS = CATALOGUE.permissionKeys;
var getFeature = CATALOGUE.getFeature;
var getModule = CATALOGUE.getModule;
var featuresOfPermission = CATALOGUE.featuresOfPermission;
var effectiveFeatures = CATALOGUE.effectiveFeatures;

// src/api.ts
var import_zod4 = require("zod");

// src/access.ts
var import_zod3 = require("zod");
var TENANT_STATUSES = [
  "provisioning",
  "trial",
  "trial_expired",
  "active",
  "past_due",
  "suspended_read_only",
  "suspended_locked",
  "pending_termination",
  "terminated"
];
var READ_ONLY_ACTIONS = ["view", "view_sensitive", "export"];
var BILLING_PERMISSIONS = /* @__PURE__ */ new Set([
  "core.billing.view",
  "core.billing.configure",
  "core.plan.view",
  "core.plan.request"
]);
var FULL_EXPORT = "core.data.export";
var actionOf = (key) => key.slice(key.lastIndexOf(".") + 1);
function canEnterTenant(status, isOwner) {
  switch (status) {
    case "trial":
    case "active":
    case "past_due":
    case "trial_expired":
    case "suspended_read_only":
      return true;
    case "suspended_locked":
    case "pending_termination":
      return isOwner;
    default:
      return false;
  }
}
function allowedByTenantStatus(status, isOwner, permission) {
  const action = actionOf(permission);
  switch (status) {
    case "trial":
    case "active":
    case "past_due":
      return true;
    case "trial_expired":
      return READ_ONLY_ACTIONS.includes(action) || isOwner && BILLING_PERMISSIONS.has(permission);
    case "suspended_read_only":
      return READ_ONLY_ACTIONS.includes(action);
    case "suspended_locked":
      return isOwner && (BILLING_PERMISSIONS.has(permission) || action === "export");
    case "pending_termination":
      return isOwner && (permission === FULL_EXPORT || action === "export");
    default:
      return false;
  }
}
function allowedByFeatureState(state, permission) {
  return state === "on" || READ_ONLY_ACTIONS.includes(actionOf(permission));
}
var FEATURE_STATES = ["on", "read_only"];
var GrantSchema = import_zod3.z.object({
  scope: import_zod3.z.enum(SCOPE_TYPES),
  /** branch_ids, department_ids, legal_entity_ids, member_ids (team), section_ids, class_ids… */
  values: import_zod3.z.record(import_zod3.z.string(), import_zod3.z.array(import_zod3.z.string())),
  /** For example { "max_discount_pct": 10 } (Part 04 §4.9.5). */
  thresholds: import_zod3.z.record(import_zod3.z.string(), import_zod3.z.unknown())
});
var MenuEntrySchema = import_zod3.z.object({
  path: import_zod3.z.string(),
  /** i18n key */
  label: import_zod3.z.string(),
  feature: import_zod3.z.string(),
  requires: import_zod3.z.string()
});
var MeAccessSchema = import_zod3.z.object({
  tenant: import_zod3.z.object({ id: import_zod3.z.string(), code: import_zod3.z.string(), status: import_zod3.z.enum(TENANT_STATUSES) }),
  membership_id: import_zod3.z.string(),
  is_owner: import_zod3.z.boolean(),
  /** The version this answer belongs to; a different X-Access-Version means ask again. */
  pv: import_zod3.z.number().int(),
  /** When this answer changes by itself (an entitlement, trial or exception ends). */
  valid_until: import_zod3.z.string().nullable(),
  features: import_zod3.z.array(import_zod3.z.object({ key: import_zod3.z.string(), state: import_zod3.z.enum(FEATURE_STATES) })),
  /** Permission key → its grants. A key that is absent is not allowed. */
  permissions: import_zod3.z.record(import_zod3.z.string(), import_zod3.z.array(GrantSchema)),
  /** Navigation: groups in registry order, each with the entries this member may open. */
  menu: import_zod3.z.array(import_zod3.z.object({ group: import_zod3.z.string(), entries: import_zod3.z.array(MenuEntrySchema) })),
  /** The role home page (Part 05 §5.6); "home" until role home pages exist. */
  home: import_zod3.z.string(),
  quick_create: import_zod3.z.array(MenuEntrySchema)
});
var ACCESS_VERSION_HEADER = "x-access-version";
var VALUE_KEYS = {
  branch: "branch_id",
  department: "department_id",
  legal_entity: "legal_entity_id"
};
var VALUE_LISTS = {
  branch: "branch_ids",
  department: "department_ids",
  legal_entity: "legal_entity_ids"
};
function grantCovers(grant, record, membershipId) {
  const owner = record.created_by ?? record.membership_id ?? null;
  switch (grant.scope) {
    case "company":
      return true;
    case "own":
      return record.created_by === membershipId || record.membership_id === membershipId;
    case "team":
      return owner !== null && (grant.values.member_ids ?? []).includes(owner);
    case "assigned":
      return Object.entries(record.assigned ?? {}).some(
        ([kind, id]) => !!id && (grant.values[kind] ?? []).includes(id)
      );
    default: {
      const id = record[VALUE_KEYS[grant.scope]];
      return !!id && (grant.values[VALUE_LISTS[grant.scope]] ?? []).includes(id);
    }
  }
}
function canAccess(access, permission, record) {
  const grants = access.permissions[permission];
  if (!grants || grants.length === 0) return false;
  if (!record) return true;
  return grants.some((g) => grantCovers(g, record, access.membership_id));
}
var LIMIT_POLICIES = {
  "school.students.max": { warnAt: 0.9, grace: 0.05 },
  "storage.gb": { warnAt: 0.8 }
};
var LimitUsageSchema = import_zod3.z.object({
  key: import_zod3.z.string(),
  used: import_zod3.z.number(),
  limit: import_zod3.z.number()
});

// src/api.ts
var PROBLEM_CODES = [
  "feature_not_entitled",
  "permission_denied",
  "not_found",
  "validation_failed",
  "conflict",
  "precondition_required",
  "precondition_failed",
  "limit_reached",
  "period_closed",
  "tenant_read_only",
  "approval_required",
  "rate_limited",
  "unauthenticated",
  "invalid_credentials",
  "mfa_invalid",
  "step_up_required",
  "link_invalid",
  "internal_error"
];
var FieldErrorSchema = import_zod4.z.object({
  /** Path of the field, for example "lines.2.amount". */
  field: import_zod4.z.string(),
  message: import_zod4.z.string(),
  /** Stable code of the broken rule when there is one, for example "length". */
  code: import_zod4.z.string().optional()
});
var ProblemDetailsSchema = import_zod4.z.object({
  type: import_zod4.z.string(),
  title: import_zod4.z.string(),
  status: import_zod4.z.number().int(),
  detail: import_zod4.z.string().optional(),
  instance: import_zod4.z.string().optional(),
  code: import_zod4.z.enum(PROBLEM_CODES),
  /** Quote this to support (Part 10 §10.15). */
  correlation_id: import_zod4.z.string().optional(),
  errors: import_zod4.z.array(FieldErrorSchema).optional(),
  /** With limit_reached: which limit, how much is used and the limit (Part 02 §2.11.1). */
  limit: LimitUsageSchema.optional()
});
var PageQuerySchema = import_zod4.z.object({
  limit: import_zod4.z.coerce.number().int().min(1).max(200).default(50),
  cursor: import_zod4.z.string().min(1).optional()
});
function pageSchema(item) {
  return import_zod4.z.object({
    data: import_zod4.z.array(item),
    next_cursor: import_zod4.z.string().nullable()
  });
}
var FeatureFlagsResponseSchema = import_zod4.z.object({
  flags: import_zod4.z.record(import_zod4.z.string(), import_zod4.z.boolean())
});

// src/auth.ts
var import_zod5 = require("zod");
var PASSWORD_POLICY = {
  /** A password used as the only factor. */
  minWithoutMfa: 15,
  /** A password used with MFA. A company may require more. */
  minWithMfa: 8,
  /** At least 64 must be accepted; the cap only bounds hashing work. */
  max: 256
};
function normalizePassword(password) {
  return password.normalize("NFKC");
}
function passwordLength(password) {
  return [...normalizePassword(password)].length;
}
function checkPassword(password, context) {
  const value = normalizePassword(password);
  const lower = value.toLowerCase();
  const length = [...value].length;
  const min = context.mfa ? PASSWORD_POLICY.minWithMfa : PASSWORD_POLICY.minWithoutMfa;
  const local = context.email?.split("@")[0]?.toLowerCase() ?? "";
  const company = context.companyName?.toLowerCase().replace(/\s+/g, "") ?? "";
  return [
    { key: "length", ok: length >= min, min },
    { key: "max_length", ok: length <= PASSWORD_POLICY.max, max: PASSWORD_POLICY.max },
    {
      key: "not_email",
      ok: !context.email || (local.length < 3 ? true : !lower.includes(local))
    },
    {
      key: "not_company",
      ok: company.length < 3 || !lower.replace(/\s+/g, "").includes(company)
    }
  ];
}
var EmailSchema = import_zod5.z.string().trim().max(254).pipe(import_zod5.z.email({ error: "Enter a valid e-mail address" }));
var PasswordInput = import_zod5.z.string().min(1).max(1024);
var TotpCode = import_zod5.z.string().regex(/^\d{6}$/, "Enter the 6-digit code");
var RecoveryCode = import_zod5.z.string().trim().min(8).max(32);
var Opaque = import_zod5.z.string().min(16).max(512);
var AUDIENCES = ["app", "console"];
var MembershipSummarySchema = import_zod5.z.object({
  membership_id: import_zod5.z.uuid(),
  tenant_id: import_zod5.z.uuid(),
  tenant_code: import_zod5.z.string(),
  tenant_slug: import_zod5.z.string(),
  tenant_name: import_zod5.z.string(),
  display_name: import_zod5.z.string(),
  kind: import_zod5.z.string()
});
var SignedInSchema = import_zod5.z.object({
  status: import_zod5.z.literal("signed_in"),
  access_token: import_zod5.z.string(),
  token_type: import_zod5.z.literal("Bearer"),
  /** Seconds until the access token expires. */
  expires_in: import_zod5.z.number().int(),
  /** Desktop only: the main process keeps it; the web app gets an httpOnly cookie instead. */
  refresh_token: import_zod5.z.string().optional(),
  /** The company the token is for, or null until one is chosen (/auth/switch). */
  membership: MembershipSummarySchema.nullable(),
  memberships: import_zod5.z.array(MembershipSummarySchema)
});
var MfaRequiredSchema = import_zod5.z.object({
  status: import_zod5.z.literal("mfa_required"),
  challenge: import_zod5.z.string(),
  methods: import_zod5.z.array(import_zod5.z.enum(["totp", "recovery_code"]))
});
var MfaEnrolmentRequiredSchema = import_zod5.z.object({
  status: import_zod5.z.literal("mfa_enrolment_required"),
  challenge: import_zod5.z.string(),
  secret: import_zod5.z.string(),
  otpauth_uri: import_zod5.z.string()
});
var LoginResponseSchema = import_zod5.z.discriminatedUnion("status", [
  SignedInSchema,
  MfaRequiredSchema,
  MfaEnrolmentRequiredSchema
]);
var LoginRequestSchema = import_zod5.z.object({
  email: EmailSchema,
  password: PasswordInput,
  /** A random id the browser or desktop keeps, to notice sign-ins from a new device. */
  device_id: import_zod5.z.string().min(16).max(128).optional()
});
var MfaVerifyRequestSchema = import_zod5.z.object({ challenge: Opaque, code: TotpCode.optional(), recovery_code: RecoveryCode.optional() }).refine((v) => Boolean(v.code) !== Boolean(v.recovery_code), {
  error: "Send either the code or a recovery code",
  path: ["code"]
});
var MfaEnrolConfirmRequestSchema = import_zod5.z.object({ challenge: Opaque, code: TotpCode });
var RefreshRequestSchema = import_zod5.z.object({ refresh_token: Opaque.optional() });
var SwitchRequestSchema = import_zod5.z.object({ membership_id: import_zod5.z.uuid() });
var ForgotPasswordRequestSchema = import_zod5.z.object({ email: EmailSchema });
var ResetPasswordRequestSchema = import_zod5.z.object({ token: Opaque, password: PasswordInput });
var ChangePasswordRequestSchema = import_zod5.z.object({
  current_password: PasswordInput,
  new_password: PasswordInput
});
var StepUpRequestSchema = import_zod5.z.object({ code: TotpCode.optional(), recovery_code: RecoveryCode.optional() }).refine((v) => Boolean(v.code) !== Boolean(v.recovery_code), {
  error: "Send either the code or a recovery code",
  path: ["code"]
});
var TotpConfirmRequestSchema = import_zod5.z.object({ code: TotpCode });
var EmailChangeRequestSchema = import_zod5.z.object({
  new_email: EmailSchema,
  password: PasswordInput
});
var LinkTokenRequestSchema = import_zod5.z.object({ token: Opaque });
var StaffSetupRequestSchema = import_zod5.z.object({ token: Opaque, password: PasswordInput });
var AcceptedSchema = import_zod5.z.object({ status: import_zod5.z.literal("accepted") });
var DoneSchema = import_zod5.z.object({ status: import_zod5.z.literal("done") });
var MeSchema = import_zod5.z.object({
  id: import_zod5.z.uuid(),
  email: import_zod5.z.string(),
  name: import_zod5.z.string(),
  locale: import_zod5.z.string(),
  mfa: import_zod5.z.object({
    enrolled: import_zod5.z.boolean(),
    /** A company or the Owner role requires MFA, so it cannot be turned off. */
    required: import_zod5.z.boolean()
  }),
  /** The password is long enough to be used without MFA (gap G16). */
  password_single_factor_ok: import_zod5.z.boolean(),
  membership_id: import_zod5.z.uuid().nullable()
});
var MembershipsSchema = import_zod5.z.object({ data: import_zod5.z.array(MembershipSummarySchema) });
var SessionSummarySchema = import_zod5.z.object({
  id: import_zod5.z.uuid(),
  client: import_zod5.z.enum(["web", "desktop"]),
  user_agent: import_zod5.z.string().nullable(),
  ip: import_zod5.z.string().nullable(),
  created_at: import_zod5.z.iso.datetime(),
  last_seen_at: import_zod5.z.iso.datetime(),
  current: import_zod5.z.boolean()
});
var SessionsSchema = import_zod5.z.object({ data: import_zod5.z.array(SessionSummarySchema) });
var TotpEnrolmentSchema = import_zod5.z.object({ secret: import_zod5.z.string(), otpauth_uri: import_zod5.z.string() });
var RecoveryCodesSchema = import_zod5.z.object({ recovery_codes: import_zod5.z.array(import_zod5.z.string()) });
var StaffEnrolledSchema = SignedInSchema.extend({ recovery_codes: import_zod5.z.array(import_zod5.z.string()) });
var StaffMeSchema = import_zod5.z.object({
  id: import_zod5.z.uuid(),
  email: import_zod5.z.string(),
  name: import_zod5.z.string(),
  roles: import_zod5.z.array(import_zod5.z.string())
});
var StaffSetupInfoSchema = import_zod5.z.object({ email: import_zod5.z.string(), name: import_zod5.z.string() });
var JwksSchema = import_zod5.z.object({ keys: import_zod5.z.array(import_zod5.z.record(import_zod5.z.string(), import_zod5.z.unknown())) });

// src/email.ts
var import_zod6 = require("zod");
var EMAIL_QUEUE = "email";
var EMAIL_TEMPLATES = {
  password_reset: ["name", "link", "expires_minutes"],
  password_changed: ["name"],
  new_sign_in: ["name", "when", "device"],
  mfa_changed: ["name", "change"],
  account_locked: ["name", "link", "minutes"],
  email_change_confirm: ["name", "link", "new_email"],
  email_change_notice: ["name", "new_email"],
  account_setup: ["name", "link", "expires_hours"],
  staff_setup: ["name", "link", "expires_hours"]
};
var EmailJobSchema = import_zod6.z.object({
  template: import_zod6.z.enum(Object.keys(EMAIL_TEMPLATES)),
  to: import_zod6.z.email(),
  data: import_zod6.z.record(import_zod6.z.string(), import_zod6.z.string())
}).superRefine((job, ctx) => {
  for (const key of EMAIL_TEMPLATES[job.template]) {
    if (!job.data[key])
      ctx.addIssue({ code: "custom", path: ["data", key], message: "required" });
  }
});

// src/staff.ts
var import_zod7 = require("zod");
var STAFF_ROLES = [
  "platform_owner",
  "platform_admin",
  "onboarding_specialist",
  "billing_manager",
  "support_agent",
  "operations",
  "auditor"
];
var MAX_PLATFORM_OWNERS = 2;
var STAFF_PERMISSIONS = [
  "dashboard.view",
  "tenants.view",
  "requests.view",
  "requests.manage",
  "requests.decide",
  "tenants.provision",
  "tenants.provision_enterprise",
  "tenants.update",
  "entitlements.manage",
  "entitlements.plan_change",
  "tenants.lifecycle",
  "tenants.terminate",
  "billing.view",
  "billing.manage",
  "billing.refund",
  "catalogue.view",
  "catalogue.edit",
  "catalogue.draft",
  "catalogue.publish",
  "catalogue.prices",
  "country_packs.view",
  "country_packs.edit",
  "country_packs.publish",
  "support.sessions",
  "break_glass",
  "communications.view",
  "communications.manage",
  "ops.view",
  "ops.manage",
  "staff.view",
  "staff.manage",
  "approvals.view",
  "audit.view",
  "audit.view_own",
  "audit.view_billing",
  "audit.view_ops",
  "audit.export"
];
var A = "allow";
var F = "four_eyes";
var all = (mode = A) => Object.fromEntries(STAFF_ROLES.map((r) => [r, mode]));
var STAFF_MATRIX = {
  "dashboard.view": all(),
  "tenants.view": all(),
  "requests.view": {
    platform_owner: A,
    platform_admin: A,
    onboarding_specialist: A,
    support_agent: A,
    auditor: A
  },
  "requests.manage": { platform_owner: A, platform_admin: A, onboarding_specialist: A },
  "requests.decide": { platform_owner: A, platform_admin: A, onboarding_specialist: A },
  "tenants.provision": { platform_owner: A, platform_admin: A, onboarding_specialist: A },
  "tenants.provision_enterprise": {
    platform_owner: A,
    platform_admin: F,
    onboarding_specialist: F
  },
  "tenants.update": { platform_owner: A, platform_admin: A, onboarding_specialist: A },
  "entitlements.manage": { platform_owner: A, platform_admin: A, onboarding_specialist: F },
  "entitlements.plan_change": { platform_owner: A, platform_admin: A, billing_manager: A },
  "tenants.lifecycle": { platform_owner: A, platform_admin: A, billing_manager: A },
  "tenants.terminate": { platform_owner: A, platform_admin: F, billing_manager: F },
  "billing.view": {
    platform_owner: A,
    platform_admin: A,
    onboarding_specialist: A,
    billing_manager: A,
    auditor: A
  },
  "billing.manage": { platform_owner: A, billing_manager: A },
  "billing.refund": { platform_owner: A, billing_manager: F },
  "catalogue.view": { platform_owner: A, platform_admin: A, onboarding_specialist: A, auditor: A },
  "catalogue.edit": { platform_owner: A, platform_admin: A },
  "catalogue.draft": { platform_owner: A, platform_admin: A, onboarding_specialist: A },
  "catalogue.publish": { platform_owner: F, platform_admin: F },
  "catalogue.prices": { platform_owner: A, platform_admin: A, billing_manager: F },
  "country_packs.view": { platform_owner: A, platform_admin: A, auditor: A },
  "country_packs.edit": { platform_owner: A, platform_admin: A },
  "country_packs.publish": { platform_owner: F, platform_admin: F },
  "support.sessions": {
    platform_owner: A,
    platform_admin: A,
    onboarding_specialist: A,
    support_agent: A
  },
  break_glass: { platform_owner: F },
  "communications.view": { platform_owner: A, platform_admin: A, auditor: A },
  "communications.manage": { platform_owner: A, platform_admin: A },
  "ops.view": { platform_owner: A, platform_admin: A, support_agent: A, operations: A, auditor: A },
  "ops.manage": { platform_owner: A, operations: A },
  "staff.view": { platform_owner: A, auditor: A },
  "staff.manage": { platform_owner: A },
  "approvals.view": { platform_owner: A, platform_admin: A, billing_manager: A, auditor: A },
  "audit.view": { platform_owner: A, platform_admin: A, auditor: A },
  "audit.view_own": { onboarding_specialist: A, support_agent: A },
  "audit.view_billing": { billing_manager: A },
  "audit.view_ops": { operations: A },
  "audit.export": { platform_owner: A, auditor: A }
};
function staffPermissionsOf(roles) {
  const out = {};
  for (const permission of STAFF_PERMISSIONS) {
    for (const role2 of roles) {
      const mode = STAFF_MATRIX[permission][role2];
      if (mode === A || mode === F && out[permission] !== A) out[permission] = mode;
    }
  }
  return out;
}
var CONSOLE_MENU = [
  { group: "main", entries: [{ path: "/", label: "console.nav.home", anyOf: ["dashboard.view"] }] },
  {
    group: "catalogue",
    entries: [
      { path: "/catalogue/modules", label: "console.nav.modules", anyOf: ["catalogue.view"] },
      {
        path: "/catalogue/templates",
        label: "console.nav.templates",
        anyOf: ["catalogue.view", "catalogue.draft"]
      },
      {
        path: "/catalogue/plans",
        label: "console.nav.plans",
        anyOf: ["catalogue.view", "catalogue.prices"]
      },
      {
        path: "/catalogue/country-packs",
        label: "console.nav.country_packs",
        anyOf: ["country_packs.view"]
      }
    ]
  },
  {
    group: "governance",
    entries: [
      { path: "/approvals", label: "console.nav.approvals", anyOf: ["approvals.view"] },
      {
        path: "/audit",
        label: "console.nav.audit",
        anyOf: ["audit.view", "audit.view_own", "audit.view_billing", "audit.view_ops"]
      },
      { path: "/staff", label: "console.nav.staff", anyOf: ["staff.view"] }
    ]
  }
];
var StaffAccessSchema = import_zod7.z.object({
  staff_id: import_zod7.z.string(),
  roles: import_zod7.z.array(import_zod7.z.enum(STAFF_ROLES)),
  permissions: import_zod7.z.partialRecord(import_zod7.z.enum(STAFF_PERMISSIONS), import_zod7.z.enum(["allow", "four_eyes"])),
  menu: import_zod7.z.array(
    import_zod7.z.object({
      group: import_zod7.z.string(),
      entries: import_zod7.z.array(import_zod7.z.object({ path: import_zod7.z.string(), label: import_zod7.z.string() }))
    })
  ),
  /** Items waiting for this person: approvals they may decide. */
  badges: import_zod7.z.record(import_zod7.z.string(), import_zod7.z.number().int()),
  /** When the last MFA check of this session happened (step-up), or null. */
  mfa_verified_at: import_zod7.z.string().nullable()
});
function consoleMenuOf(permissions) {
  return CONSOLE_MENU.map((g) => ({
    group: g.group,
    entries: g.entries.filter((e) => e.anyOf.some((p) => permissions[p])).map(({ path, label }) => ({ path, label }))
  })).filter((g) => g.entries.length > 0);
}

// src/templates/define.ts
var import_zod8 = require("zod");
var TERM_CONCEPTS = [
  "branch",
  "customer",
  "sales_invoice",
  "item",
  "employee",
  "department",
  "appointment"
];
var WIZARD_STEPS = [
  "welcome",
  "company_profile",
  "localization",
  "organization",
  "finance_basics",
  "industry_setup",
  "team",
  "review",
  "service_modes",
  "floors_tables",
  "menu",
  "kitchen_stations",
  "devices_printers",
  "taxes_fiscal",
  "payment_methods",
  "service_charge_tips",
  "academic_year",
  "grade_levels",
  "subjects",
  "fee_structure",
  "challan_settings",
  "admission_settings",
  "attendance_mode",
  "grading_scale",
  "parent_portal"
];
var TEMPLATE_STATUSES = ["draft", "in_review", "published", "deprecated"];
var Name = import_zod8.z.string().min(1);
var KEY = /^[a-z][a-z0-9_]*$/;
var SEMVER = /^\d+\.\d+\.\d+$/;
var RoleTemplateSchema = import_zod8.z.object({
  key: import_zod8.z.string().regex(KEY),
  name: Name,
  description: import_zod8.z.string(),
  /** The protected Owner role: holds everything the company is entitled to, no grants listed. */
  owner: import_zod8.z.boolean().optional(),
  grants: import_zod8.z.array(
    import_zod8.z.object({
      permission: import_zod8.z.string(),
      scope: import_zod8.z.enum(SCOPE_TYPES),
      thresholds: import_zod8.z.record(import_zod8.z.string(), import_zod8.z.number()).optional()
    })
  )
});
var TemplateDefinitionSchema = import_zod8.z.object({
  key: import_zod8.z.string().regex(KEY),
  version: import_zod8.z.string().regex(SEMVER),
  name: Name,
  industry: import_zod8.z.string().regex(KEY),
  description: import_zod8.z.string(),
  entitlements: import_zod8.z.array(import_zod8.z.string()),
  limits: import_zod8.z.partialRecord(import_zod8.z.enum(LIMIT_KEYS), import_zod8.z.number().int().min(0)),
  terminology: import_zod8.z.partialRecord(import_zod8.z.enum(TERM_CONCEPTS), Name),
  roles: import_zod8.z.array(RoleTemplateSchema),
  settings: import_zod8.z.record(import_zod8.z.string(), import_zod8.z.unknown()),
  wizard: import_zod8.z.array(import_zod8.z.enum(WIZARD_STEPS))
});
function templateFeatures(definition, catalogue = CATALOGUE) {
  return catalogue.effectiveFeatures(definition.entitlements);
}
function templateProblems(definition, catalogue = CATALOGUE) {
  const problems = [];
  const effective = templateFeatures(definition, catalogue);
  for (const key of definition.entitlements) {
    const feature2 = catalogue.getFeature(key);
    if (!feature2) problems.push(`entitlement ${key} is not in the registry`);
    else if (!effective.has(key)) {
      const missing = feature2.requires.filter((r) => !effective.has(r));
      problems.push(
        `entitlement ${key} needs ${missing.join(", ") || feature2.requiresAnyOf.join(" or ")}`
      );
    }
  }
  const keys = /* @__PURE__ */ new Set();
  const owners = definition.roles.filter((r) => r.owner);
  if (owners.length !== 1 || owners[0].key !== "owner") {
    problems.push('exactly one role must be the Owner, with the key "owner"');
  }
  for (const role2 of definition.roles) {
    if (keys.has(role2.key)) problems.push(`role ${role2.key} appears twice`);
    keys.add(role2.key);
    if (role2.owner && role2.grants.length) problems.push("the Owner role lists no grants");
    const seen = /* @__PURE__ */ new Set();
    for (const grant of role2.grants) {
      if (seen.has(grant.permission))
        problems.push(`role ${role2.key} grants ${grant.permission} twice`);
      seen.add(grant.permission);
      const owning = catalogue.featuresOfPermission(grant.permission);
      if (owning.length === 0) {
        problems.push(`role ${role2.key}: ${grant.permission} is not in the registry`);
        continue;
      }
      const entitled = owning.filter((f) => effective.has(f));
      if (entitled.length === 0) {
        problems.push(
          `role ${role2.key}: ${grant.permission} needs ${owning.join(" or ")}, which the template does not entitle`
        );
        continue;
      }
      const scopes = new Set(entitled.flatMap((f) => catalogue.getFeature(f).scopes));
      if (!scopes.has(grant.scope)) {
        problems.push(`role ${role2.key}: ${grant.permission} cannot have ${grant.scope} scope`);
      }
    }
  }
  return problems;
}
function role(key, name, description, specs) {
  return { key, name, description, specs };
}
function buildTemplate(input, catalogue = CATALOGUE) {
  const effective = templateFeatures(input, catalogue);
  const roles = input.roles.map(({ specs, ...rest }) => {
    const grants = /* @__PURE__ */ new Map();
    for (const [resource, actions2, scope, thresholds] of specs) {
      const [module2, name] = resource.split(".");
      for (const permission of catalogue.permissionKeys) {
        const [m, r, a] = permission.split(".");
        if (m !== module2 || name !== "*" && r !== name) continue;
        if (actions2 !== "*" && !actions2.includes(a)) continue;
        const entitled = catalogue.featuresOfPermission(permission).filter((f) => effective.has(f));
        if (!entitled.some((f) => catalogue.getFeature(f).scopes.includes(scope))) continue;
        grants.set(permission, { permission, scope, ...thresholds ? { thresholds } : {} });
      }
    }
    return {
      ...rest,
      grants: [...grants.values()].sort((x, y) => x.permission.localeCompare(y.permission))
    };
  });
  return { ...input, roles };
}
function templateDiff(before, after) {
  const diffSets = (a, b) => {
    const A2 = new Set(a);
    const B = new Set(b);
    return {
      added: [...B].filter((x) => !A2.has(x)).sort(),
      removed: [...A2].filter((x) => !B.has(x)).sort()
    };
  };
  const grantKey = (g) => `${g.permission} (${g.scope}${g.thresholds ? ` ${JSON.stringify(g.thresholds)}` : ""})`;
  const rolesBefore = new Map(before.roles.map((r) => [r.key, r]));
  const rolesAfter = new Map(after.roles.map((r) => [r.key, r]));
  const roleKeys = diffSets(rolesBefore.keys(), rolesAfter.keys());
  const changed = [...rolesAfter.keys()].filter((k) => rolesBefore.has(k)).map((k) => ({
    key: k,
    ...diffSets(
      rolesBefore.get(k).grants.map(grantKey),
      rolesAfter.get(k).grants.map(grantKey)
    )
  })).filter((c) => c.added.length || c.removed.length);
  const limitKeys = [
    .../* @__PURE__ */ new Set([...Object.keys(before.limits), ...Object.keys(after.limits)])
  ].sort();
  const limit = (d, k) => d.limits[k] ?? null;
  const changedKeys = (a, b) => [.../* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).sort();
  return {
    entitlements: diffSets(before.entitlements, after.entitlements),
    limits: limitKeys.map((key) => ({ key, before: limit(before, key), after: limit(after, key) })).filter((l) => l.before !== l.after),
    roles: { ...roleKeys, changed },
    terminology: changedKeys(before.terminology, after.terminology),
    settings: changedKeys(before.settings, after.settings),
    wizard: JSON.stringify(before.wizard) !== JSON.stringify(after.wizard)
  };
}

// src/templates/company-roles.ts
var OWNER = {
  key: "owner",
  name: "Owner",
  description: "The company\u2019s owner: everything the company is entitled to (Part 04 \xA74.1).",
  owner: true,
  specs: []
};
var ORG = ["legal_entities", "branches", "departments", "teams", "positions", "cost_centres"];
var ADMIN_TOOLS = [
  "join_links",
  "join_requests",
  "roles",
  "sessions",
  "devices",
  "parties",
  "files",
  "comments",
  "tasks",
  "notifications",
  "notification_rules",
  "workflows",
  "approvals",
  "numbering_series",
  "document_templates",
  "reports",
  "dashboards",
  "integrations",
  "api_keys",
  "webhooks"
];
var COMPANY_ADMIN = role(
  "company_admin",
  "Company Admin",
  "Users, roles, organization, workflows, settings, devices and integrations; not billing, ownership or closing the account (Part 04 \xA74.1).",
  [
    ["core.company", ["view", "configure"], "company"],
    ["core.settings", "*", "company"],
    ["core.plan", ["view", "request"], "company"],
    [
      "core.members",
      [
        "view",
        "update",
        "export",
        "invite",
        "suspend",
        "reactivate",
        "deactivate",
        "send_reset",
        "require_mfa",
        "sign_out_all"
      ],
      "company"
    ],
    ["core.security_policy", ["view"], "company"],
    ["core.support_grants", ["view"], "company"],
    ["core.audit", ["view"], "company"],
    ["core.data", ["import"], "company"],
    ...ORG.map((r) => [`core.${r}`, "*", "company"]),
    ...ADMIN_TOOLS.map((r) => [`core.${r}`, "*", "company"])
  ]
);
var FINANCE_MANAGER = role(
  "finance_manager",
  "Finance Manager",
  "Books, payments and period close; approves and posts payroll prepared by the Payroll Officer.",
  [
    ["finance.journal_entries", "*", "company"],
    ["finance.periods", "*", "company"],
    ["finance.payments", "*", "company"],
    ["finance.bank_details", ["view"], "company"],
    ["sales.invoices", ["view", "export"], "company"],
    ["inventory.costs", ["view"], "company"],
    ["payroll.runs", ["view", "approve", "post"], "company"],
    ["core.approvals", ["view", "approve", "reject"], "company"],
    ["core.reports", ["view", "export"], "company"],
    ["core.dashboards", ["view"], "company"],
    ["core.parties", ["view"], "company"]
  ]
);
var ACCOUNTANT = role(
  "accountant",
  "Accountant",
  "Day-to-day entries, receipts and payments; submits for approval, does not close periods.",
  [
    ["finance.journal_entries", ["view", "create", "update", "submit", "export"], "company"],
    ["finance.periods", ["view"], "company"],
    ["finance.payments", ["view", "create"], "company"],
    ["sales.invoices", ["view", "create", "update", "post", "print", "send", "export"], "company"],
    ["core.parties", ["view", "create", "update"], "company"],
    ["core.reports", ["view", "export"], "company"]
  ]
);
var HR_MANAGER = role(
  "hr_manager",
  "HR Manager",
  "Employees, leave and attendance of their own department(s); no salaries (Part 02 \xA72.12.3).",
  [
    ["hr.employees", ["view", "create", "update", "export"], "department"],
    ["leave.applications", ["view", "approve", "cancel"], "department"],
    ["core.approvals", ["view", "approve", "reject"], "department"],
    ["core.reports", ["view"], "department"]
  ]
);
var HR_OFFICER = role(
  "hr_officer",
  "HR Officer",
  "Adds and updates employee records and follows leave.",
  [
    ["hr.employees", ["view", "create", "update"], "company"],
    ["leave.applications", ["view"], "company"]
  ]
);
var PAYROLL_OFFICER = role(
  "payroll_officer",
  "Payroll Officer",
  "Prepares payroll runs and bank files; the Finance Manager approves and posts them.",
  [
    ["payroll.runs", ["view", "create", "generate", "bank_file"], "company"],
    ["payroll.compensation", ["view_sensitive"], "company"],
    ["hr.employees", ["view"], "company"]
  ]
);
var EMPLOYEE = role(
  "employee",
  "Employee (self-service)",
  "Their own leave, tasks, meetings and notifications.",
  [
    ["leave.applications", ["view", "create", "cancel"], "own"],
    ["meetings.meetings", ["view"], "own"],
    ["core.tasks", ["view", "update"], "own"],
    ["core.notifications", ["view"], "own"]
  ]
);
var AUDITOR = role(
  "auditor",
  "Auditor (read-only)",
  "Reads the books, reports and the audit log; changes nothing.",
  [
    ["finance.*", ["view", "export"], "company"],
    ["sales.*", ["view", "export"], "company"],
    ["core.audit", ["view", "export"], "company"],
    ["core.reports", ["view", "export"], "company"],
    ["core.parties", ["view"], "company"]
  ]
);
var COMPANY_ROLES = [
  OWNER,
  COMPANY_ADMIN,
  FINANCE_MANAGER,
  ACCOUNTANT,
  HR_MANAGER,
  HR_OFFICER,
  PAYROLL_OFFICER,
  EMPLOYEE,
  AUDITOR
];

// src/templates/general-business.ts
var COMMON_WIZARD = [
  "welcome",
  "company_profile",
  "localization",
  "organization",
  "finance_basics",
  "team",
  "review"
];
var GENERAL_BUSINESS = buildTemplate({
  key: "general_business",
  version: "1.0.0",
  name: "General Business",
  industry: "general",
  description: "Finance, sales, purchasing, inventory and people for trading and service companies.",
  entitlements: [
    "finance.receivables",
    "finance.payables",
    "finance.banking",
    "finance.cheques",
    "finance.cash",
    "finance.tax",
    "finance.dimensions",
    "finance.budgets",
    "finance.close",
    "sales.crm",
    "sales.quotations",
    "sales.orders",
    "sales.deliveries",
    "sales.invoicing",
    "sales.pricing",
    "sales.returns",
    "sales.territories",
    "purchasing.requisitions",
    "purchasing.orders",
    "purchasing.receipts",
    "purchasing.bills",
    "purchasing.returns",
    "inventory.stock",
    "inventory.transfers",
    "inventory.adjustments",
    "inventory.counts",
    "inventory.valuation",
    "inventory.reorder",
    "inventory.barcodes",
    "hr.core",
    "hr.lifecycle",
    "hr.letters",
    "attendance.shifts",
    "attendance.capture",
    "attendance.sheet",
    "leave.types",
    "leave.applications",
    "leave.balances",
    "payroll.structures",
    "payroll.periods",
    "payroll.runs",
    "payroll.payslips",
    "ess.portal",
    "expenses.claims",
    "meetings.core"
  ],
  limits: { "users.max": 10, "branches.max": 1, "storage.gb": 5 },
  terminology: {},
  roles: COMPANY_ROLES,
  settings: {
    "core.locale": "en",
    "core.fiscal_year_start_month": 7,
    "core.week_start": "monday",
    "core.security.mfa_required": false
  },
  wizard: [...COMMON_WIZARD]
});

// src/templates/restaurant-cafe.ts
var MENU_VIEW = [
  ["restaurant.menu_categories", ["view"], "branch"],
  ["restaurant.menu_items", ["view"], "branch"],
  ["restaurant.modifier_groups", ["view"], "branch"],
  ["restaurant.combos", ["view"], "branch"]
];
var OUTLET_MANAGER = role(
  "outlet_manager",
  "Outlet Manager",
  "Runs one outlet: floor, menu availability, orders, voids, bills, discounts up to 30%, shifts.",
  [
    ["restaurant.floors", ["view", "create", "update"], "branch"],
    ["restaurant.sections", ["view", "create", "update", "assign"], "branch"],
    [
      "restaurant.tables",
      ["view", "create", "update", "seat", "transfer", "merge", "mark_clean"],
      "branch"
    ],
    ["restaurant.menu_categories", ["view", "update"], "branch"],
    ["restaurant.menu_items", ["view", "update", "mark_unavailable"], "branch"],
    ["restaurant.modifier_groups", ["view", "update"], "branch"],
    ["restaurant.combos", ["view", "update"], "branch"],
    [
      "restaurant.orders",
      ["view", "create", "update", "send_to_kitchen", "transfer", "complimentary"],
      "branch"
    ],
    ["restaurant.voids", ["view", "approve"], "branch"],
    ["restaurant.kds_tickets", ["view"], "branch"],
    ["restaurant.stations", ["view"], "branch"],
    [
      "restaurant.bills",
      [
        "view",
        "create",
        "update",
        "split",
        "merge",
        "discount",
        "reprint",
        "refund",
        "request",
        "complimentary"
      ],
      "branch"
    ],
    ["restaurant.payments", ["view", "create"], "branch"],
    ["restaurant.discounts", ["view", "create", "approve"], "branch", { max_discount_pct: 30 }],
    ["pos.shifts", ["view", "reopen"], "branch"],
    ["restaurant.recipes", ["view"], "branch"],
    ["inventory.stock", ["view"], "branch"],
    ["restaurant.reports", ["view"], "branch"],
    ["restaurant.settings", ["view"], "branch"]
  ]
);
var CASHIER = role(
  "cashier",
  "Cashier",
  "Takes orders and payments at the POS; discounts up to 10%; opens and closes their own shift.",
  [
    ["restaurant.tables", ["view"], "branch"],
    ...MENU_VIEW,
    ["restaurant.orders", ["view", "create", "update", "send_to_kitchen"], "branch"],
    ["restaurant.voids", ["request"], "branch"],
    ["restaurant.bills", ["view", "create", "update", "split", "merge", "reprint"], "branch"],
    ["restaurant.payments", ["view", "create"], "branch"],
    ["restaurant.discounts", ["create"], "branch", { max_discount_pct: 10 }],
    ["pos.shifts", ["view", "open", "close", "cash_movement"], "own"],
    ["restaurant.reports", ["view"], "own"]
  ]
);
var WAITER = role(
  "waiter",
  "Waiter",
  "Their own sections\u2019 tables: takes orders, sends them to the kitchen, asks for the bill.",
  [
    ["restaurant.sections", ["view"], "assigned"],
    ["restaurant.tables", ["view", "update", "seat", "transfer"], "assigned"],
    ["restaurant.menu_items", ["view"], "branch"],
    ["restaurant.menu_categories", ["view"], "branch"],
    ["restaurant.modifier_groups", ["view"], "branch"],
    ["restaurant.orders", ["view", "create", "update", "send_to_kitchen"], "assigned"],
    ["restaurant.voids", ["request"], "assigned"],
    ["restaurant.bills", ["request"], "assigned"]
  ]
);
var HOST = role("host", "Host", "Seats guests and keeps the floor moving.", [
  ["restaurant.tables", ["view", "update", "seat"], "branch"],
  ["restaurant.sections", ["view"], "branch"],
  ...MENU_VIEW,
  ["restaurant.orders", ["view"], "branch"]
]);
var CHEF = role(
  "chef",
  "Chef / Kitchen Manager",
  "All stations\u2019 tickets, items sold out (86), recipes and wastage for the outlet.",
  [
    ["restaurant.menu_items", ["view", "mark_unavailable"], "branch"],
    ["restaurant.menu_categories", ["view"], "branch"],
    ["restaurant.orders", ["view"], "branch"],
    ["restaurant.voids", ["view"], "branch"],
    ["restaurant.kds_tickets", ["view", "start", "bump", "recall"], "branch"],
    ["restaurant.stations", ["view"], "branch"],
    ["restaurant.recipes", ["view", "create", "update"], "branch"],
    ["restaurant.wastage", ["view", "create"], "branch"]
  ]
);
var KITCHEN_STAFF = role(
  "kitchen_staff",
  "Kitchen Staff",
  "Their station\u2019s ticket board: start and bump; marks items sold out.",
  [
    ["restaurant.menu_items", ["view", "mark_unavailable"], "branch"],
    ["restaurant.kds_tickets", ["view", "start", "bump"], "assigned"],
    ["restaurant.recipes", ["view"], "branch"]
  ]
);
var STORE_KEEPER = role(
  "store_keeper",
  "Store Keeper",
  "Receives and issues stock for the outlet\u2019s kitchen store.",
  [
    ...MENU_VIEW,
    ["restaurant.recipes", ["view"], "branch"],
    ["inventory.items", ["view", "create", "update"], "branch"],
    ["inventory.stock", ["view", "receive", "issue"], "branch"]
  ]
);
var DELIVERY_DISPATCHER = role(
  "delivery_dispatcher",
  "Delivery Dispatcher",
  "Phone and takeaway orders for delivery; the Delivery feature (Release 2) adds riders and zones.",
  [
    ...MENU_VIEW,
    ["restaurant.orders", ["view", "create", "update"], "branch"],
    ["restaurant.voids", ["request"], "branch"],
    ["restaurant.bills", ["view", "create"], "branch"]
  ]
);
var RESTAURANT_CAFE = buildTemplate({
  key: "restaurant_cafe",
  version: "1.0.0",
  name: "Restaurant & Caf\xE9",
  industry: "restaurant",
  description: "Floor and tables, menu, waiter app, kitchen display, cashier and takeaway, recipes and stock, with people and payroll.",
  entitlements: [
    "pos.core",
    "restaurant.floor",
    "restaurant.menu",
    "restaurant.waiter_app",
    "restaurant.kds",
    "restaurant.cashier",
    "restaurant.takeaway",
    "inventory.stock",
    "restaurant.recipes",
    "hr.core",
    "attendance.shifts",
    "attendance.capture",
    "attendance.sheet",
    "payroll.structures",
    "payroll.periods",
    "payroll.runs",
    "payroll.payslips"
  ],
  limits: {
    "branches.max": 1,
    "pos.terminals.max": 2,
    "kds.screens.max": 2,
    "restaurant.waiter_devices.max": 5,
    "users.max": 15
  },
  terminology: {
    branch: "Outlet",
    customer: "Guest",
    sales_invoice: "Bill",
    item: "Menu item",
    employee: "Staff",
    appointment: "Reservation"
  },
  roles: [
    ...COMPANY_ROLES,
    OUTLET_MANAGER,
    CASHIER,
    WAITER,
    HOST,
    CHEF,
    KITCHEN_STAFF,
    STORE_KEEPER,
    DELIVERY_DISPATCHER
  ],
  settings: {
    "core.locale": "en",
    "core.fiscal_year_start_month": 7,
    "restaurant.service_modes": ["dine_in", "takeaway"],
    "restaurant.service_charge_pct": 0,
    "restaurant.tips_enabled": true,
    "restaurant.kitchen_routing": "by_category",
    "restaurant.kds_target_minutes": { green: 8, amber: 15 }
  },
  wizard: [
    "welcome",
    "company_profile",
    "localization",
    "organization",
    "floors_tables",
    "menu",
    "kitchen_stations",
    "devices_printers",
    "taxes_fiscal",
    "payment_methods",
    "service_charge_tips",
    "team",
    "review"
  ]
});

// src/templates/school-k12.ts
var ACADEMICS = [
  "academic_years",
  "terms",
  "grade_levels",
  "sections",
  "subjects",
  "teacher_assignments"
];
var academics = (actions2, scope) => ACADEMICS.map((r) => [`school.${r}`, actions2, scope]);
var PRINCIPAL = role(
  "principal",
  "Principal",
  "Runs the campus: structure, students, approves concessions and publishes results.",
  [
    ...academics(["view", "create", "update"], "branch"),
    ["school.enquiries", ["view"], "branch"],
    ["school.applications", ["view"], "branch"],
    ["school.merit_lists", ["view", "publish"], "branch"],
    ["school.students", ["view", "create", "update"], "branch"],
    ["school.guardians", ["view", "create", "update"], "branch"],
    ["school.families", ["view", "create", "update"], "branch"],
    ["school.attendance", ["view"], "branch"],
    ["school.challans", ["view"], "branch"],
    ["school.payments", ["view"], "branch"],
    ["school.concessions", ["view", "approve"], "branch"],
    ["school.exams", ["view"], "branch"],
    ["school.marks", ["view"], "branch"],
    ["school.results", ["view", "publish"], "branch"],
    ["school.report_cards", ["view", "publish"], "branch"],
    ["school.messages", ["view", "send", "broadcast"], "branch"],
    ["school.reports", ["view", "export"], "branch"],
    ["school.settings", ["view", "configure"], "branch"]
  ]
);
var ADMISSIONS_OFFICER = role(
  "admissions_officer",
  "Admissions Officer",
  "Enquiries to enrollment: applications, tests, merit lists and offers.",
  [
    ...academics(["view"], "branch"),
    ["school.enquiries", ["view", "create", "update", "assign"], "branch"],
    ["school.applications", ["view", "create", "update", "reject", "offer", "enroll"], "branch"],
    ["school.admission_tests", ["view", "create", "update"], "branch"],
    ["school.merit_lists", ["view", "create"], "branch"],
    ["school.offers", ["view", "create"], "branch"],
    ["school.students", ["view", "create"], "branch"],
    ["school.guardians", ["view", "create"], "branch"],
    ["school.challans", ["view"], "branch"],
    ["school.messages", ["view", "send"], "branch"]
  ]
);
var FEE_OFFICER = role(
  "fee_officer",
  "Fee Officer",
  "Fee structures, challans, collection and reconciliation; concessions go to the Principal.",
  [
    ...academics(["view"], "branch"),
    ["school.applications", ["view"], "branch"],
    ["school.students", ["view"], "branch"],
    ["school.families", ["view"], "branch"],
    ["school.fee_heads", ["view", "create", "update"], "branch"],
    ["school.fee_structures", ["view", "create", "update"], "branch"],
    ["school.challans", ["view", "generate", "print", "send"], "branch"],
    ["school.payments", ["view", "import", "receive", "reconcile"], "branch"],
    ["school.concessions", ["view", "create"], "branch"],
    ["school.fines", ["view"], "branch"],
    ["school.messages", ["view", "send"], "branch"],
    ["school.reports", ["view", "export"], "branch"]
  ]
);
var TEACHER = role(
  "teacher",
  "Teacher",
  "Their own classes: attendance, marks, test marks for admissions, messages to their sections.",
  [
    ["school.sections", ["view"], "assigned"],
    ["school.subjects", ["view"], "assigned"],
    ["school.teacher_assignments", ["view"], "assigned"],
    ["school.admission_tests", ["view", "enter_marks"], "assigned"],
    ["school.students", ["view"], "assigned"],
    ["school.attendance", ["view", "mark"], "assigned"],
    ["school.exams", ["view"], "assigned"],
    ["school.marks", ["view", "enter"], "assigned"],
    ["school.messages", ["view", "send"], "assigned"],
    ["school.reports", ["view"], "assigned"]
  ]
);
var CLASS_TEACHER = role(
  "class_teacher",
  "Class Teacher",
  "Their homeroom section: attendance and leave, remarks, fee status, guardians\u2019 messages.",
  [
    ["school.sections", ["view"], "assigned"],
    ["school.subjects", ["view"], "assigned"],
    ["school.students", ["view", "update"], "assigned"],
    ["school.attendance", ["view", "mark", "update", "approve_leave"], "assigned"],
    ["school.leave_requests", ["view", "approve"], "assigned"],
    ["school.challans", ["view"], "assigned"],
    ["school.marks", ["view", "update"], "assigned"],
    ["school.report_cards", ["view"], "assigned"],
    ["school.messages", ["view", "send"], "assigned"],
    ["school.reports", ["view"], "assigned"]
  ]
);
var EXAM_CONTROLLER = role(
  "exam_controller",
  "Exam Controller",
  "Exam schedule, marks completion, locking and publishing results and report cards.",
  [
    ...academics(["view"], "branch"),
    ["school.students", ["view"], "branch"],
    ["school.attendance", ["view"], "branch"],
    ["school.exams", ["view", "create", "update", "schedule"], "branch"],
    ["school.marks", ["view", "update", "lock"], "branch"],
    ["school.results", ["view", "publish"], "branch"],
    ["school.report_cards", ["view", "print", "publish"], "branch"],
    ["school.grading_scales", ["view", "create", "update"], "branch"],
    ["school.messages", ["view", "send"], "branch"],
    ["school.reports", ["view", "export"], "branch"]
  ]
);
var FRONT_DESK = role(
  "front_desk",
  "Front Desk",
  "Walk-in enquiries, basic student look-up and fee payments at the counter.",
  [
    ...academics(["view"], "branch"),
    ["school.enquiries", ["view", "create"], "branch"],
    ["school.students", ["view"], "branch"],
    ["school.payments", ["view", "receive"], "branch"],
    ["school.messages", ["view"], "branch"]
  ]
);
var SCHOOL_K12 = buildTemplate({
  key: "school_k12",
  version: "1.0.0",
  name: "School (K-12)",
  industry: "school",
  description: "Academic structure, students, admissions, attendance, fees and challans, exams and report cards, parent portal, with people and payroll.",
  entitlements: [
    "school.academics",
    "school.sis",
    "school.admissions",
    "school.attendance",
    "school.fees",
    "school.exams",
    "school.portal",
    "school.comms",
    "hr.core",
    "attendance.capture",
    "attendance.sheet",
    "leave.types",
    "leave.applications",
    "payroll.structures",
    "payroll.periods",
    "payroll.runs",
    "payroll.payslips",
    "meetings.core"
  ],
  limits: { "users.max": 50, "branches.max": 1, "school.students.max": 500 },
  terminology: {
    branch: "Campus",
    customer: "Student and Guardian",
    sales_invoice: "Fee Challan",
    item: "Fee head",
    employee: "Faculty & Staff",
    department: "Department / Wing",
    appointment: "Parent-Teacher Meeting"
  },
  roles: [
    ...COMPANY_ROLES,
    PRINCIPAL,
    ADMISSIONS_OFFICER,
    FEE_OFFICER,
    TEACHER,
    CLASS_TEACHER,
    EXAM_CONTROLLER,
    FRONT_DESK
  ],
  settings: {
    "core.locale": "en",
    "core.fiscal_year_start_month": 7,
    "school.attendance_mode": "daily",
    "school.attendance_threshold_pct": 75,
    "school.fees.due_day": 10,
    "school.portal.enabled": true
  },
  wizard: [
    "welcome",
    "company_profile",
    "localization",
    "organization",
    "academic_year",
    "grade_levels",
    "subjects",
    "fee_structure",
    "challan_settings",
    "admission_settings",
    "attendance_mode",
    "grading_scale",
    "parent_portal",
    "team",
    "review"
  ]
});

// src/templates/index.ts
var SHIPPED_TEMPLATES = [GENERAL_BUSINESS, RESTAURANT_CAFE, SCHOOL_K12];

// src/country-packs.ts
var import_zod9 = require("zod");
var CountryPackDataSchema = import_zod9.z.object({
  name: import_zod9.z.string().min(1),
  currency: import_zod9.z.string().regex(/^[A-Z]{3}$/),
  timezone: import_zod9.z.string().min(1),
  /** 1 = January … 7 = July (Pakistan's fiscal year starts in July). */
  fiscal_year_start_month: import_zod9.z.number().int().min(1).max(12),
  languages: import_zod9.z.array(import_zod9.z.string().min(2)),
  /** Identity numbers the country uses, with a pattern to check them. */
  id_formats: import_zod9.z.record(
    import_zod9.z.string().regex(/^[a-z_]+$/),
    import_zod9.z.object({ label: import_zod9.z.string(), pattern: import_zod9.z.string(), example: import_zod9.z.string() })
  ),
  holidays: import_zod9.z.array(
    import_zod9.z.object({
      date: import_zod9.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      name: import_zod9.z.string().min(1),
      /** Depends on the moon or a notification not issued yet: confirm before relying on it. */
      tentative: import_zod9.z.boolean()
    })
  ),
  /** Phase 1: tax types and rates, withholding rules, payroll statutory items, income-tax slabs. */
  tax: import_zod9.z.null()
});
function countryPackProblems(data) {
  const problems = [];
  for (const [key, format] of Object.entries(data.id_formats)) {
    try {
      if (!new RegExp(format.pattern).test(format.example)) {
        problems.push(`id format ${key}: its example does not match its pattern`);
      }
    } catch {
      problems.push(`id format ${key}: the pattern is not a valid regular expression`);
    }
  }
  const dates = data.holidays.map((h) => h.date);
  if (new Set(dates.map((d, i) => `${d}|${data.holidays[i].name}`)).size !== dates.length) {
    problems.push("a holiday is listed twice");
  }
  return problems;
}
var PAKISTAN_1_0 = {
  country: "PK",
  version: "1.0",
  effective_from: "2026-07-01",
  data: {
    name: "Pakistan",
    currency: "PKR",
    timezone: "Asia/Karachi",
    fiscal_year_start_month: 7,
    languages: ["en"],
    id_formats: {
      cnic: { label: "CNIC", pattern: "^\\d{5}-\\d{7}-\\d$", example: "35202-1234567-1" },
      ntn: { label: "NTN", pattern: "^\\d{7}-\\d$", example: "1234567-8" },
      strn: {
        label: "STRN",
        pattern: "^(\\d{13}|\\d{2}-\\d{2}-\\d{4}-\\d{3}-\\d{2})$",
        example: "32-77-8761-234-56"
      }
    },
    holidays: [
      { date: "2026-08-14", name: "Independence Day", tentative: false },
      { date: "2026-08-26", name: "Eid Milad-un-Nabi (12 Rabi-ul-Awwal)", tentative: true },
      { date: "2026-11-09", name: "Iqbal Day", tentative: false },
      { date: "2026-12-25", name: "Quaid-e-Azam Day", tentative: false },
      { date: "2027-02-05", name: "Kashmir Solidarity Day", tentative: false },
      { date: "2027-03-10", name: "Eid-ul-Fitr", tentative: true },
      { date: "2027-03-11", name: "Eid-ul-Fitr", tentative: true },
      { date: "2027-03-12", name: "Eid-ul-Fitr", tentative: true },
      { date: "2027-03-23", name: "Pakistan Day", tentative: false },
      { date: "2027-05-01", name: "Labour Day", tentative: false },
      { date: "2027-05-17", name: "Eid-ul-Adha", tentative: true },
      { date: "2027-05-18", name: "Eid-ul-Adha", tentative: true },
      { date: "2027-05-19", name: "Eid-ul-Adha", tentative: true },
      { date: "2027-05-28", name: "Youm-e-Takbeer", tentative: false },
      { date: "2027-06-14", name: "Ashura (9 Muharram)", tentative: true },
      { date: "2027-06-15", name: "Ashura (10 Muharram)", tentative: true }
    ],
    tax: null
  }
};

// src/console.ts
var import_zod10 = require("zod");
var Reason = import_zod10.z.string().trim().min(3).max(500);
var StaffRef = import_zod10.z.object({ id: import_zod10.z.string(), name: import_zod10.z.string() });
var StaffMemberSchema = import_zod10.z.object({
  id: import_zod10.z.string(),
  email: import_zod10.z.string(),
  name: import_zod10.z.string(),
  status: import_zod10.z.enum(["invited", "active", "suspended", "removed"]),
  roles: import_zod10.z.array(import_zod10.z.enum(STAFF_ROLES)),
  last_sign_in_at: import_zod10.z.string().nullable(),
  created_at: import_zod10.z.string()
});
var StaffListSchema = import_zod10.z.object({ data: import_zod10.z.array(StaffMemberSchema) });
var InviteStaffRequestSchema = import_zod10.z.object({
  email: import_zod10.z.string().trim().email().max(254),
  name: import_zod10.z.string().trim().min(1).max(200),
  roles: import_zod10.z.array(import_zod10.z.enum(STAFF_ROLES)).min(1),
  reason: Reason
});
var StaffRolesRequestSchema = import_zod10.z.object({
  roles: import_zod10.z.array(import_zod10.z.enum(STAFF_ROLES)).min(1),
  reason: Reason
});
var StaffDeactivateRequestSchema = import_zod10.z.object({ reason: Reason });
var CatalogueFeatureViewSchema = import_zod10.z.object({
  key: import_zod10.z.string(),
  name: import_zod10.z.string(),
  display_name: import_zod10.z.string().nullable(),
  description: import_zod10.z.string().nullable(),
  icon: import_zod10.z.string().nullable(),
  display_order: import_zod10.z.number().int().nullable(),
  countries: import_zod10.z.array(import_zod10.z.string()),
  status: import_zod10.z.enum(STATUSES),
  status_override: import_zod10.z.enum(STATUSES).nullable(),
  release: import_zod10.z.string(),
  always_on: import_zod10.z.boolean(),
  requires: import_zod10.z.array(import_zod10.z.string()),
  permissions: import_zod10.z.number().int()
});
var CatalogueModuleViewSchema = import_zod10.z.object({
  key: import_zod10.z.string(),
  name: import_zod10.z.string(),
  display_name: import_zod10.z.string().nullable(),
  description: import_zod10.z.string().nullable(),
  icon: import_zod10.z.string().nullable(),
  display_order: import_zod10.z.number().int().nullable(),
  category: import_zod10.z.string(),
  group: import_zod10.z.string(),
  status: import_zod10.z.enum(STATUSES),
  features: import_zod10.z.array(CatalogueFeatureViewSchema)
});
var CatalogueModulesSchema = import_zod10.z.object({ data: import_zod10.z.array(CatalogueModuleViewSchema) });
var DisplayFields = {
  display_name: import_zod10.z.string().trim().max(120).nullable().optional(),
  description: import_zod10.z.string().trim().max(2e3).nullable().optional(),
  icon: import_zod10.z.string().trim().max(60).nullable().optional(),
  display_order: import_zod10.z.number().int().min(0).max(1e4).nullable().optional()
};
var ModuleDisplayPatchSchema = import_zod10.z.object({ ...DisplayFields, reason: Reason });
var FeatureDisplayPatchSchema = import_zod10.z.object({
  ...DisplayFields,
  countries: import_zod10.z.array(import_zod10.z.string().regex(/^[A-Z]{2}$/)).optional(),
  status_override: import_zod10.z.enum(STATUSES).nullable().optional(),
  reason: Reason
});
var PricesSchema = import_zod10.z.record(
  import_zod10.z.string().regex(/^[A-Z]{3}$/),
  import_zod10.z.partialRecord(import_zod10.z.enum(["monthly", "quarterly", "yearly"]), import_zod10.z.number().nonnegative())
);
var PlanSchema = import_zod10.z.object({
  key: import_zod10.z.string(),
  kind: import_zod10.z.enum(["plan", "addon"]),
  name: import_zod10.z.string(),
  tier: import_zod10.z.number().int().nullable(),
  limits: import_zod10.z.record(import_zod10.z.string(), import_zod10.z.number().int().nonnegative()),
  feature_keys: import_zod10.z.array(import_zod10.z.string()),
  prices: PricesSchema,
  visibility: import_zod10.z.enum(["public", "private"]),
  effective_from: import_zod10.z.string(),
  archived_at: import_zod10.z.string().nullable(),
  version: import_zod10.z.number().int()
});
var PlansSchema = import_zod10.z.object({ data: import_zod10.z.array(PlanSchema) });
var PlanUpsertSchema = import_zod10.z.object({
  key: import_zod10.z.string().regex(/^[a-z][a-z0-9_]*$/),
  kind: import_zod10.z.enum(["plan", "addon"]),
  name: import_zod10.z.string().trim().min(1).max(120),
  tier: import_zod10.z.number().int().min(1).max(99).nullable(),
  limits: import_zod10.z.record(import_zod10.z.string(), import_zod10.z.number().int().nonnegative()),
  feature_keys: import_zod10.z.array(import_zod10.z.string()),
  prices: PricesSchema,
  visibility: import_zod10.z.enum(["public", "private"]),
  effective_from: import_zod10.z.string().optional(),
  reason: Reason
});
var PlanPricesRequestSchema = import_zod10.z.object({ prices: PricesSchema, reason: Reason });
var ArchiveRequestSchema = import_zod10.z.object({ reason: Reason });
var TemplateSummarySchema = import_zod10.z.object({
  key: import_zod10.z.string(),
  version: import_zod10.z.string(),
  status: import_zod10.z.enum(TEMPLATE_STATUSES),
  name: import_zod10.z.string(),
  industry: import_zod10.z.string(),
  roles: import_zod10.z.number().int(),
  entitlements: import_zod10.z.number().int(),
  published_at: import_zod10.z.string().nullable(),
  published_by: StaffRef.nullable(),
  updated_at: import_zod10.z.string(),
  revision: import_zod10.z.number().int()
});
var TemplatesSchema = import_zod10.z.object({ data: import_zod10.z.array(TemplateSummarySchema) });
var TemplateDetailSchema = TemplateSummarySchema.extend({
  definition: TemplateDefinitionSchema,
  /** What stops this version from being published; empty when it can be. */
  problems: import_zod10.z.array(import_zod10.z.string())
});
var TemplateDraftCreateSchema = import_zod10.z.object({
  /** The new version; copied from `from_version` of the same template. */
  version: import_zod10.z.string().regex(SEMVER),
  from_version: import_zod10.z.string().regex(SEMVER),
  reason: Reason
});
var TemplateDraftUpdateSchema = import_zod10.z.object({
  definition: TemplateDefinitionSchema,
  reason: Reason
});
var TemplateDiffSchema = import_zod10.z.object({
  from: import_zod10.z.string(),
  to: import_zod10.z.string(),
  entitlements: import_zod10.z.object({ added: import_zod10.z.array(import_zod10.z.string()), removed: import_zod10.z.array(import_zod10.z.string()) }),
  limits: import_zod10.z.array(
    import_zod10.z.object({ key: import_zod10.z.string(), before: import_zod10.z.number().nullable(), after: import_zod10.z.number().nullable() })
  ),
  roles: import_zod10.z.object({
    added: import_zod10.z.array(import_zod10.z.string()),
    removed: import_zod10.z.array(import_zod10.z.string()),
    changed: import_zod10.z.array(
      import_zod10.z.object({ key: import_zod10.z.string(), added: import_zod10.z.array(import_zod10.z.string()), removed: import_zod10.z.array(import_zod10.z.string()) })
    )
  }),
  terminology: import_zod10.z.array(import_zod10.z.string()),
  settings: import_zod10.z.array(import_zod10.z.string()),
  wizard: import_zod10.z.boolean()
});
var CountryPackSummarySchema = import_zod10.z.object({
  country: import_zod10.z.string(),
  version: import_zod10.z.string(),
  status: import_zod10.z.enum(TEMPLATE_STATUSES),
  name: import_zod10.z.string(),
  effective_from: import_zod10.z.string(),
  published_at: import_zod10.z.string().nullable(),
  published_by: StaffRef.nullable(),
  updated_at: import_zod10.z.string(),
  revision: import_zod10.z.number().int()
});
var CountryPacksSchema = import_zod10.z.object({ data: import_zod10.z.array(CountryPackSummarySchema) });
var CountryPackDetailSchema = CountryPackSummarySchema.extend({
  data: CountryPackDataSchema,
  problems: import_zod10.z.array(import_zod10.z.string())
});
var CountryPackDraftCreateSchema = import_zod10.z.object({
  version: import_zod10.z.string().regex(/^\d+\.\d+(\.\d+)?$/),
  from_version: import_zod10.z.string(),
  reason: Reason
});
var CountryPackDraftUpdateSchema = import_zod10.z.object({
  effective_from: import_zod10.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  data: CountryPackDataSchema,
  reason: Reason
});
var APPROVAL_ACTIONS = [
  "template.publish",
  "country_pack.publish",
  "plan.prices"
];
var ApprovalSchema = import_zod10.z.object({
  id: import_zod10.z.string(),
  action: import_zod10.z.enum(APPROVAL_ACTIONS),
  target_type: import_zod10.z.string(),
  target_id: import_zod10.z.string(),
  payload: import_zod10.z.record(import_zod10.z.string(), import_zod10.z.unknown()),
  reason: import_zod10.z.string(),
  status: import_zod10.z.enum(["pending", "approved", "rejected", "cancelled", "expired"]),
  requested_by: StaffRef,
  requested_at: import_zod10.z.string(),
  expires_at: import_zod10.z.string(),
  decided_by: StaffRef.nullable(),
  decided_at: import_zod10.z.string().nullable(),
  decision_note: import_zod10.z.string().nullable(),
  /** Whether the person asking may approve or reject it (eligible and not the requester). */
  can_decide: import_zod10.z.boolean()
});
var ApprovalsSchema = import_zod10.z.object({ data: import_zod10.z.array(ApprovalSchema) });
var PublishRequestSchema = import_zod10.z.object({ reason: Reason });
var ApprovalDecisionSchema = import_zod10.z.object({ note: import_zod10.z.string().trim().max(500).optional() });
var ApprovalRejectSchema = import_zod10.z.object({ note: import_zod10.z.string().trim().min(3).max(500) });
var AuditEntrySchema = import_zod10.z.object({
  seq: import_zod10.z.string(),
  id: import_zod10.z.string(),
  at: import_zod10.z.string(),
  actor: StaffRef.nullable(),
  action: import_zod10.z.string(),
  target_tenant_id: import_zod10.z.string().nullable(),
  target_type: import_zod10.z.string().nullable(),
  target_id: import_zod10.z.string().nullable(),
  before: import_zod10.z.unknown().nullable(),
  after: import_zod10.z.unknown().nullable(),
  reason: import_zod10.z.string().nullable(),
  correlation_id: import_zod10.z.string().nullable(),
  result: import_zod10.z.enum(["success", "failure"])
});
var AuditPageSchema = import_zod10.z.object({
  data: import_zod10.z.array(AuditEntrySchema),
  next_cursor: import_zod10.z.string().nullable()
});
var AuditQuerySchema = import_zod10.z.object({
  limit: import_zod10.z.coerce.number().int().min(1).max(200).default(50),
  cursor: import_zod10.z.string().regex(/^\d+$/).optional(),
  actor: import_zod10.z.string().uuid().optional(),
  /** Matches the action key or its prefix, for example "catalogue." */
  action: import_zod10.z.string().max(100).optional(),
  target_type: import_zod10.z.string().max(60).optional(),
  target_id: import_zod10.z.string().max(200).optional(),
  from: import_zod10.z.string().datetime().optional(),
  to: import_zod10.z.string().datetime().optional()
});
var ConsoleSearchSchema = import_zod10.z.object({
  tenants: import_zod10.z.array(
    import_zod10.z.object({
      id: import_zod10.z.string(),
      code: import_zod10.z.string(),
      slug: import_zod10.z.string(),
      display_name: import_zod10.z.string(),
      status: import_zod10.z.string()
    })
  ),
  pages: import_zod10.z.array(import_zod10.z.object({ path: import_zod10.z.string(), label: import_zod10.z.string() }))
});
var ChangeResultSchema = import_zod10.z.union([
  import_zod10.z.object({ status: import_zod10.z.literal("done") }),
  import_zod10.z.object({ status: import_zod10.z.literal("pending"), approval_id: import_zod10.z.string() })
]);

// src/parties.ts
var import_zod11 = require("zod");
var PARTY_KINDS = ["person", "organization"];
var PARTY_STATUSES = ["active", "inactive"];
var PARTY_ROLES = ["customer", "supplier"];
var ADDRESS_KINDS = ["billing", "shipping", "office", "home", "other"];
var DUPLICATE_REASONS = ["name", "email", "phone", "national_id"];
function optionalText(max) {
  return import_zod11.z.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
var optionalEmail = import_zod11.z.string().trim().max(254).nullish().transform((v) => v ? v.toLowerCase() : null).pipe(import_zod11.z.email({ error: "Enter a valid e-mail address" }).nullable());
var optionalPhone = optionalText(30).refine((v) => v === null || /^\+?[0-9 ()-]{5,30}$/.test(v), {
  message: "Enter a phone number with digits, spaces, dashes or a leading +"
});
var optionalCurrency = import_zod11.z.string().trim().toUpperCase().nullish().transform((v) => v ? v : null).pipe(
  import_zod11.z.string().regex(/^[A-Z]{3}$/, "Use a three-letter currency code, for example PKR").nullable()
);
function optionalDecimal(max) {
  return import_zod11.z.union([import_zod11.z.string().trim(), import_zod11.z.number()]).nullish().transform((v) => v === null || v === void 0 || v === "" ? null : String(v)).refine((v) => v === null || /^\d{1,15}(\.\d{1,4})?$/.test(v) && Number(v) <= max, {
    message: `Enter a number from 0 to ${max}, with at most four decimals`
  });
}
function optionalCount(min, max) {
  return import_zod11.z.number().int().min(min).max(max).nullish().transform((v) => v ?? null);
}
var Uuid = import_zod11.z.uuid();
var optionalUuid = Uuid.nullish().transform((v) => v ?? null);
var PartyContactInputSchema = import_zod11.z.object({
  /** Present for a contact person that already exists; new ones have none. */
  id: Uuid.optional(),
  name: import_zod11.z.string().trim().min(1, "Enter the name").max(120),
  position: optionalText(80),
  email: optionalEmail,
  phone: optionalPhone,
  mobile: optionalPhone,
  is_primary: import_zod11.z.boolean().default(false),
  notes: optionalText(500)
});
var PartyAddressInputSchema = import_zod11.z.object({
  id: Uuid.optional(),
  kind: import_zod11.z.enum(ADDRESS_KINDS),
  label: optionalText(60),
  line1: import_zod11.z.string().trim().min(1, "Enter the street address").max(200),
  line2: optionalText(200),
  city: optionalText(80),
  region: optionalText(80),
  postal_code: optionalText(20),
  /** ISO 3166-1 alpha-2, for example PK. */
  country: import_zod11.z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Use a two-letter country code, for example PK"),
  /** The address used for this kind unless a document says otherwise; one per kind. */
  is_default: import_zod11.z.boolean().default(false)
});
var CustomerProfileInputSchema = import_zod11.z.object({
  customer_group: optionalText(60),
  currency: optionalCurrency,
  payment_terms_days: optionalCount(0, 365),
  credit_limit: optionalDecimal(999999999999),
  credit_hold: import_zod11.z.boolean().default(false),
  discount_pct: optionalDecimal(100),
  sales_rep_membership_id: optionalUuid,
  /** The customer's price list (sales.pricing); the company's default list when none. */
  price_list_id: optionalUuid
});
var SupplierProfileInputSchema = import_zod11.z.object({
  supplier_group: optionalText(60),
  currency: optionalCurrency,
  payment_terms_days: optionalCount(0, 365),
  lead_time_days: optionalCount(0, 365),
  rating: optionalCount(1, 5),
  withholding_profile: optionalText(60),
  bank_name: optionalText(80),
  bank_account_title: optionalText(120),
  /**
   * Sensitive (Part 04 §4.9.4). Leave it out to keep the stored number (clients that only see
   * it masked never send it back); null removes it.
   */
  bank_account_number: import_zod11.z.string().trim().max(34).regex(/^[A-Za-z0-9 -]*$/, "Use letters, digits, spaces or dashes").nullish().transform((v) => v === void 0 ? void 0 : v ? v.toUpperCase() : null)
});
var PartyFields = import_zod11.z.object({
  kind: import_zod11.z.enum(PARTY_KINDS),
  name: import_zod11.z.string().trim().min(1, "Enter the name").max(200),
  /** The name in another language or script, for example Urdu. */
  other_name: optionalText(200),
  /** The company's own reference, for example C-0042, kept in capitals; unique in the company. */
  code: optionalText(30).refine((v) => v === null || /^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(v), {
    message: "Use letters, digits, dots, dashes or slashes"
  }).transform((v) => v?.toUpperCase() ?? null),
  status: import_zod11.z.enum(PARTY_STATUSES).default("active"),
  /**
   * CNIC or registration number, sensitive (Part 04 §4.9.4). Leave it out to keep the stored
   * number; null removes it.
   */
  national_id: import_zod11.z.string().trim().max(40).regex(/^[A-Za-z0-9 -]*$/, "Use letters, digits, spaces or dashes").nullish().transform((v) => v === void 0 ? void 0 : v ? v.toUpperCase() : null),
  /** National Tax Number and Sales Tax Registration Number (Pakistan pack). */
  ntn: optionalText(30),
  strn: optionalText(30),
  email: optionalEmail,
  phone: optionalPhone,
  mobile: optionalPhone,
  whatsapp: optionalPhone,
  website: optionalText(200),
  tags: import_zod11.z.array(import_zod11.z.string().trim().min(1).max(40)).max(20).default([]).transform((tags) => [...new Set(tags)]),
  /** The account manager: a member of the company. */
  owner_membership_id: optionalUuid,
  notes: optionalText(4e3),
  contacts: import_zod11.z.array(PartyContactInputSchema).max(50).default([]),
  addresses: import_zod11.z.array(PartyAddressInputSchema).max(20).default([]),
  /** null: not a customer. */
  customer: CustomerProfileInputSchema.nullish().transform((v) => v ?? null),
  /** null: not a supplier. */
  supplier: SupplierProfileInputSchema.nullish().transform((v) => v ?? null)
});
function checkParty(party, ctx) {
  if (party.kind === "person" && party.contacts.length > 0) {
    ctx.addIssue({
      code: "custom",
      path: ["contacts"],
      message: "Contact persons belong to organizations; a person is contacted directly"
    });
  }
  if (party.contacts.filter((c) => c.is_primary).length > 1) {
    ctx.addIssue({
      code: "custom",
      path: ["contacts"],
      message: "Only one contact person can be the primary contact"
    });
  }
  for (const kind of ADDRESS_KINDS) {
    if (party.addresses.filter((a) => a.kind === kind && a.is_default).length > 1) {
      ctx.addIssue({
        code: "custom",
        path: ["addresses"],
        message: `Only one ${kind} address can be the default`
      });
    }
  }
  for (const list of ["contacts", "addresses"]) {
    const ids = party[list].map((row) => row.id).filter(Boolean);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", path: [list], message: "The same row is listed twice" });
    }
  }
}
var PartyInputSchema = PartyFields.superRefine(checkParty);
var PartyListQuerySchema = import_zod11.z.object({
  q: import_zod11.z.string().trim().max(100).optional(),
  role: import_zod11.z.enum(PARTY_ROLES).optional(),
  kind: import_zod11.z.enum(PARTY_KINDS).optional(),
  status: import_zod11.z.enum(PARTY_STATUSES).optional(),
  /** true: only archived parties; otherwise archived ones are left out. */
  archived: import_zod11.z.enum(["true", "false"]).optional().transform((v) => v === "true"),
  tag: import_zod11.z.string().trim().min(1).max(40).optional(),
  limit: import_zod11.z.coerce.number().int().min(1).max(200).default(50),
  cursor: import_zod11.z.string().min(1).optional()
});
var PartyDuplicateQuerySchema = import_zod11.z.object({
  name: optionalText(200),
  email: optionalText(254).transform((v) => v ? v.toLowerCase() : null),
  phones: import_zod11.z.array(import_zod11.z.string().trim().max(30)).max(10).default([]),
  national_id: optionalText(40),
  /** The record being edited, so it is not reported as its own duplicate. */
  exclude_id: optionalUuid
});
var PartyArchiveRequestSchema = import_zod11.z.object({
  reason: optionalText(500)
});
var MemberRefSchema = import_zod11.z.object({ id: import_zod11.z.string(), name: import_zod11.z.string() });
var SensitiveValueSchema = import_zod11.z.object({
  value: import_zod11.z.string(),
  masked: import_zod11.z.boolean()
});
var PartyContactSchema = import_zod11.z.object({
  id: import_zod11.z.string(),
  name: import_zod11.z.string(),
  position: import_zod11.z.string().nullable(),
  email: import_zod11.z.string().nullable(),
  phone: import_zod11.z.string().nullable(),
  mobile: import_zod11.z.string().nullable(),
  is_primary: import_zod11.z.boolean(),
  notes: import_zod11.z.string().nullable()
});
var PartyAddressSchema = import_zod11.z.object({
  id: import_zod11.z.string(),
  kind: import_zod11.z.enum(ADDRESS_KINDS),
  label: import_zod11.z.string().nullable(),
  line1: import_zod11.z.string(),
  line2: import_zod11.z.string().nullable(),
  city: import_zod11.z.string().nullable(),
  region: import_zod11.z.string().nullable(),
  postal_code: import_zod11.z.string().nullable(),
  country: import_zod11.z.string(),
  is_default: import_zod11.z.boolean()
});
var CustomerProfileSchema = import_zod11.z.object({
  customer_group: import_zod11.z.string().nullable(),
  currency: import_zod11.z.string().nullable(),
  payment_terms_days: import_zod11.z.number().int().nullable(),
  credit_limit: import_zod11.z.string().nullable(),
  credit_hold: import_zod11.z.boolean(),
  discount_pct: import_zod11.z.string().nullable(),
  sales_rep: MemberRefSchema.nullable(),
  price_list: import_zod11.z.object({ id: import_zod11.z.string(), code: import_zod11.z.string(), name: import_zod11.z.string() }).nullable()
});
var SupplierProfileSchema = import_zod11.z.object({
  supplier_group: import_zod11.z.string().nullable(),
  currency: import_zod11.z.string().nullable(),
  payment_terms_days: import_zod11.z.number().int().nullable(),
  lead_time_days: import_zod11.z.number().int().nullable(),
  rating: import_zod11.z.number().int().nullable(),
  withholding_profile: import_zod11.z.string().nullable(),
  bank_name: import_zod11.z.string().nullable(),
  bank_account_title: import_zod11.z.string().nullable(),
  bank_account_number: SensitiveValueSchema.nullable()
});
var PartySummarySchema = import_zod11.z.object({
  id: import_zod11.z.string(),
  code: import_zod11.z.string().nullable(),
  kind: import_zod11.z.enum(PARTY_KINDS),
  name: import_zod11.z.string(),
  other_name: import_zod11.z.string().nullable(),
  status: import_zod11.z.enum(PARTY_STATUSES),
  archived: import_zod11.z.boolean(),
  roles: import_zod11.z.array(import_zod11.z.enum(PARTY_ROLES)),
  email: import_zod11.z.string().nullable(),
  /** The first of phone, mobile and WhatsApp that is set. */
  phone: import_zod11.z.string().nullable(),
  /** City of the default billing address, or of the first address. */
  city: import_zod11.z.string().nullable(),
  tags: import_zod11.z.array(import_zod11.z.string()),
  owner: MemberRefSchema.nullable(),
  updated_at: import_zod11.z.string()
});
var PartyPageSchema = pageSchema(PartySummarySchema);
var PartyDetailSchema = import_zod11.z.object({
  id: import_zod11.z.string(),
  code: import_zod11.z.string().nullable(),
  kind: import_zod11.z.enum(PARTY_KINDS),
  name: import_zod11.z.string(),
  other_name: import_zod11.z.string().nullable(),
  status: import_zod11.z.enum(PARTY_STATUSES),
  archived_at: import_zod11.z.string().nullable(),
  national_id: SensitiveValueSchema.nullable(),
  ntn: import_zod11.z.string().nullable(),
  strn: import_zod11.z.string().nullable(),
  email: import_zod11.z.string().nullable(),
  phone: import_zod11.z.string().nullable(),
  mobile: import_zod11.z.string().nullable(),
  whatsapp: import_zod11.z.string().nullable(),
  website: import_zod11.z.string().nullable(),
  tags: import_zod11.z.array(import_zod11.z.string()),
  owner: MemberRefSchema.nullable(),
  notes: import_zod11.z.string().nullable(),
  roles: import_zod11.z.array(import_zod11.z.enum(PARTY_ROLES)),
  contacts: import_zod11.z.array(PartyContactSchema),
  addresses: import_zod11.z.array(PartyAddressSchema),
  customer: CustomerProfileSchema.nullable(),
  supplier: SupplierProfileSchema.nullable(),
  created_at: import_zod11.z.string(),
  created_by: MemberRefSchema.nullable(),
  updated_at: import_zod11.z.string(),
  updated_by: MemberRefSchema.nullable(),
  version: import_zod11.z.number().int()
});
var PartyDuplicatesSchema = import_zod11.z.object({
  data: import_zod11.z.array(PartySummarySchema.extend({ reasons: import_zod11.z.array(import_zod11.z.enum(DUPLICATE_REASONS)).min(1) }))
});
var PartyActivitySchema = import_zod11.z.object({
  data: import_zod11.z.array(
    import_zod11.z.object({
      id: import_zod11.z.string(),
      at: import_zod11.z.string(),
      action: import_zod11.z.enum(["created", "updated", "archived", "restored"]),
      actor: MemberRefSchema.nullable(),
      /** Top-level fields whose value changed; sensitive ones are named, never shown. */
      fields: import_zod11.z.array(import_zod11.z.string()),
      reason: import_zod11.z.string().nullable()
    })
  )
});
var PartyMembersSchema = import_zod11.z.object({ data: import_zod11.z.array(MemberRefSchema) });
function maskSensitive(value, keep = 4) {
  const positions = [...value].flatMap((ch, i) => /[A-Za-z0-9]/.test(ch) ? [i] : []);
  const shown = new Set(positions.slice(-keep));
  return [...value].map((ch, i) => /[A-Za-z0-9]/.test(ch) && !shown.has(i) ? "\u2022" : ch).join("");
}

// src/budgets.ts
var import_zod12 = require("zod");
var Uuid2 = import_zod12.z.uuid();
var optionalUuid2 = Uuid2.nullish().transform((v) => v ?? null);
function optionalText2(max) {
  return import_zod12.z.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
var CodeSchema = import_zod12.z.string().trim().min(1, "Enter a code").max(20).regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/, "Use letters, digits, dots, dashes or slashes").transform((v) => v.toUpperCase());
var NameSchema = import_zod12.z.string().trim().min(1, "Enter the name").max(120);
var FiscalYearSchema = import_zod12.z.coerce.number().int().min(2e3, "Use a year from 2000").max(2100, "Use a year up to 2100");
function fiscalYearLabel(year) {
  return `${year}-${String((year + 1) % 100).padStart(2, "0")}`;
}
var AmountSchema = import_zod12.z.union([import_zod12.z.string().trim(), import_zod12.z.number()]).transform((v) => String(v)).refine((v) => /^\d{1,15}(\.\d{1,4})?$/.test(v) && Number(v) > 0, {
  message: "Enter an amount above 0, with at most four decimals"
});
var RefSchema = import_zod12.z.object({ id: import_zod12.z.string(), code: import_zod12.z.string(), name: import_zod12.z.string() });
var MemberRefSchema2 = import_zod12.z.object({ id: import_zod12.z.string(), name: import_zod12.z.string() });
var MasterListQuerySchema = import_zod12.z.object({
  q: import_zod12.z.string().trim().max(100).optional(),
  archived: import_zod12.z.enum(["true", "false"]).optional().transform((v) => v === "true")
});
var MasterArchiveSchema = import_zod12.z.object({ archived: import_zod12.z.boolean() });
var DepartmentInputSchema = import_zod12.z.object({
  code: CodeSchema,
  name: NameSchema,
  parent_id: optionalUuid2,
  /** The head of the department: an active member, who submits its budget proposals. */
  head_membership_id: optionalUuid2
});
var DepartmentSchema = import_zod12.z.object({
  id: import_zod12.z.string(),
  code: import_zod12.z.string(),
  name: import_zod12.z.string(),
  parent: RefSchema.nullable(),
  head: MemberRefSchema2.nullable(),
  archived_at: import_zod12.z.string().nullable(),
  updated_at: import_zod12.z.string(),
  version: import_zod12.z.number().int()
});
var DepartmentsSchema = import_zod12.z.object({ data: import_zod12.z.array(DepartmentSchema) });
var MemberChoicesSchema = import_zod12.z.object({ data: import_zod12.z.array(MemberRefSchema2) });
var CostCentreInputSchema = import_zod12.z.object({
  code: CodeSchema,
  name: NameSchema,
  department_id: optionalUuid2
});
var CostCentreSchema = import_zod12.z.object({
  id: import_zod12.z.string(),
  code: import_zod12.z.string(),
  name: import_zod12.z.string(),
  department: RefSchema.nullable(),
  archived_at: import_zod12.z.string().nullable(),
  updated_at: import_zod12.z.string(),
  version: import_zod12.z.number().int()
});
var CostCentresSchema = import_zod12.z.object({ data: import_zod12.z.array(CostCentreSchema) });
var BUDGET_HEAD_KINDS = ["expense", "income", "capital"];
var BudgetHeadInputSchema = import_zod12.z.object({
  code: CodeSchema,
  name: NameSchema,
  kind: import_zod12.z.enum(BUDGET_HEAD_KINDS),
  description: optionalText2(500)
});
var BudgetHeadSchema = import_zod12.z.object({
  id: import_zod12.z.string(),
  code: import_zod12.z.string(),
  name: import_zod12.z.string(),
  kind: import_zod12.z.enum(BUDGET_HEAD_KINDS),
  description: import_zod12.z.string().nullable(),
  archived_at: import_zod12.z.string().nullable(),
  updated_at: import_zod12.z.string(),
  version: import_zod12.z.number().int()
});
var BudgetHeadsSchema = import_zod12.z.object({ data: import_zod12.z.array(BudgetHeadSchema) });
var PROPOSAL_STATUSES = ["draft", "submitted", "approved", "returned"];
var BudgetProposalLineInputSchema = import_zod12.z.object({
  id: Uuid2.optional(),
  budget_head_id: Uuid2,
  cost_centre_id: optionalUuid2,
  amount: AmountSchema,
  justification: optionalText2(500)
});
var BudgetProposalInputSchema = import_zod12.z.object({
  fiscal_year: FiscalYearSchema,
  department_id: Uuid2,
  title: optionalText2(120),
  notes: optionalText2(2e3),
  lines: import_zod12.z.array(BudgetProposalLineInputSchema).max(200).default([])
}).superRefine((p, ctx) => {
  const ids = p.lines.map((l) => l.id).filter(Boolean);
  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({ code: "custom", path: ["lines"], message: "The same line is listed twice" });
  }
});
var DecisionRequestSchema = import_zod12.z.object({ remark: optionalText2(1e3) });
var BudgetProposalListQuerySchema = import_zod12.z.object({
  fiscal_year: FiscalYearSchema.optional(),
  department_id: Uuid2.optional(),
  status: import_zod12.z.enum(PROPOSAL_STATUSES).optional()
});
var HeadRefSchema = RefSchema.extend({ kind: import_zod12.z.enum(BUDGET_HEAD_KINDS) });
var BudgetProposalSummarySchema = import_zod12.z.object({
  id: import_zod12.z.string(),
  fiscal_year: import_zod12.z.number().int(),
  fiscal_year_label: import_zod12.z.string(),
  department: RefSchema,
  title: import_zod12.z.string().nullable(),
  status: import_zod12.z.enum(PROPOSAL_STATUSES),
  total: import_zod12.z.string(),
  lines: import_zod12.z.number().int(),
  submitted_at: import_zod12.z.string().nullable(),
  updated_at: import_zod12.z.string()
});
var BudgetProposalsSchema = import_zod12.z.object({ data: import_zod12.z.array(BudgetProposalSummarySchema) });
var BudgetProposalSchema = BudgetProposalSummarySchema.extend({
  notes: import_zod12.z.string().nullable(),
  lines_detail: import_zod12.z.array(
    import_zod12.z.object({
      id: import_zod12.z.string(),
      budget_head: HeadRefSchema,
      cost_centre: RefSchema.nullable(),
      amount: import_zod12.z.string(),
      justification: import_zod12.z.string().nullable()
    })
  ),
  department_head: MemberRefSchema2.nullable(),
  submitted_by: MemberRefSchema2.nullable(),
  decided_at: import_zod12.z.string().nullable(),
  decided_by: MemberRefSchema2.nullable(),
  decision_remark: import_zod12.z.string().nullable(),
  /** True once the year's annual budget is submitted or approved: nothing can change. */
  locked: import_zod12.z.boolean(),
  created_at: import_zod12.z.string(),
  created_by: MemberRefSchema2.nullable(),
  version: import_zod12.z.number().int()
});
var ANNUAL_STATUSES = ["draft", "submitted", "approved"];
var AnnualBudgetCreateSchema = import_zod12.z.object({
  fiscal_year: FiscalYearSchema,
  title: optionalText2(120),
  notes: optionalText2(2e3)
});
var AnnualBudgetSummarySchema = import_zod12.z.object({
  id: import_zod12.z.string(),
  fiscal_year: import_zod12.z.number().int(),
  fiscal_year_label: import_zod12.z.string(),
  title: import_zod12.z.string().nullable(),
  status: import_zod12.z.enum(ANNUAL_STATUSES),
  total: import_zod12.z.string(),
  approved_at: import_zod12.z.string().nullable(),
  updated_at: import_zod12.z.string()
});
var AnnualBudgetsSchema = import_zod12.z.object({ data: import_zod12.z.array(AnnualBudgetSummarySchema) });
var AnnualBudgetSchema = AnnualBudgetSummarySchema.extend({
  notes: import_zod12.z.string().nullable(),
  /** Approved proposals included, one per department. */
  departments: import_zod12.z.array(
    import_zod12.z.object({ department: RefSchema, proposal_id: import_zod12.z.string(), total: import_zod12.z.string() })
  ),
  heads: import_zod12.z.array(import_zod12.z.object({ budget_head: HeadRefSchema, total: import_zod12.z.string() })),
  /** Proposals of the year that are not approved, so not included. */
  not_included: import_zod12.z.array(
    import_zod12.z.object({
      department: RefSchema,
      proposal_id: import_zod12.z.string(),
      status: import_zod12.z.enum(PROPOSAL_STATUSES),
      total: import_zod12.z.string()
    })
  ),
  submitted_at: import_zod12.z.string().nullable(),
  submitted_by: MemberRefSchema2.nullable(),
  approved_by: MemberRefSchema2.nullable(),
  remark: import_zod12.z.string().nullable(),
  version: import_zod12.z.number().int()
});

// src/budget-scenarios.ts
var import_zod13 = require("zod");
var Uuid3 = import_zod13.z.uuid();
var optionalUuid3 = Uuid3.nullish().transform((v) => v ?? null);
var NameSchema2 = import_zod13.z.string().trim().min(1, "Enter the name").max(120);
function optionalText3(max) {
  return import_zod13.z.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
var FISCAL_MONTHS = [
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun"
];
var SCALE = 10000n;
var DECIMAL = /^\d{1,15}(\.\d{1,4})?$/;
function units(text2) {
  const [whole = "0", fraction = ""] = text2.trim().split(".");
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(4, "0").slice(0, 4) || "0");
}
function text(value) {
  const whole = value / SCALE;
  const fraction = (value % SCALE).toString().padStart(4, "0").replace(/0{1,2}$/, "");
  return `${whole}.${fraction.length >= 2 ? fraction : fraction.padEnd(2, "0")}`;
}
function sumDecimals(values) {
  return text(values.reduce((total, v) => total + units(v), 0n));
}
function percentOf(value, percent) {
  const product = units(value) * units(percent);
  return text((product + 50n * SCALE) / (100n * SCALE));
}
function spreadOverMonths(amount, ratios) {
  const total = units(amount);
  const cumulative = [];
  if (ratios) {
    let running = 0n;
    for (const r of ratios) cumulative.push(running += units(r));
  }
  const cent = 100n;
  const upTo = (i) => {
    if (i === 11) return total;
    const share = ratios ? total * cumulative[i] / 1000000n : total * BigInt(i + 1) / 12n;
    return share / cent * cent;
  };
  const months = [];
  let previous = 0n;
  for (let i = 0; i < 12; i++) {
    const current = upTo(i);
    months.push(text(current - previous));
    previous = current;
  }
  return months;
}
var PercentSchema = import_zod13.z.union([import_zod13.z.string().trim(), import_zod13.z.number()]).transform((v) => String(v)).refine((v) => DECIMAL.test(v) && units(v) <= 100n * SCALE, {
  message: "Enter a percentage from 0 to 100, with at most four decimals"
});
var DistributionMethodInputSchema = import_zod13.z.object({
  code: CodeSchema,
  name: NameSchema2,
  description: optionalText3(500),
  /** Twelve percentages in fiscal order (July to June) that add up to exactly 100. */
  ratios: import_zod13.z.array(PercentSchema).length(12, "Give a percentage for each of the 12 months")
}).superRefine((m, ctx) => {
  if (m.ratios.length !== 12 || !m.ratios.every((r) => DECIMAL.test(r))) return;
  const total = sumDecimals(m.ratios);
  if (units(total) !== 100n * SCALE) {
    ctx.addIssue({
      code: "custom",
      path: ["ratios"],
      message: `The months add up to ${total}%; they must add up to 100%`
    });
  }
});
var DistributionMethodSchema = import_zod13.z.object({
  id: import_zod13.z.string(),
  code: import_zod13.z.string(),
  name: import_zod13.z.string(),
  description: import_zod13.z.string().nullable(),
  ratios: import_zod13.z.array(import_zod13.z.string()),
  /** Scenario lines spread by this method. */
  used_by: import_zod13.z.number().int(),
  archived_at: import_zod13.z.string().nullable(),
  updated_at: import_zod13.z.string(),
  version: import_zod13.z.number().int()
});
var DistributionMethodsSchema = import_zod13.z.object({ data: import_zod13.z.array(DistributionMethodSchema) });
var RefSchema2 = import_zod13.z.object({ id: import_zod13.z.string(), code: import_zod13.z.string(), name: import_zod13.z.string() });
var HeadRefSchema2 = RefSchema2.extend({ kind: import_zod13.z.enum(BUDGET_HEAD_KINDS) });
var MemberRefSchema3 = import_zod13.z.object({ id: import_zod13.z.string(), name: import_zod13.z.string() });
var BudgetScenarioInputSchema = import_zod13.z.object({
  code: CodeSchema,
  name: NameSchema2,
  fiscal_year: FiscalYearSchema,
  notes: optionalText3(2e3)
});
var BudgetScenarioCopySchema = import_zod13.z.object({
  code: CodeSchema,
  name: NameSchema2,
  fiscal_year: FiscalYearSchema,
  ratio: import_zod13.z.union([import_zod13.z.string().trim(), import_zod13.z.number()]).transform((v) => String(v)).refine((v) => DECIMAL.test(v) && units(v) > 0n && units(v) <= 1000n * SCALE, {
    message: "Enter a percentage above 0 and up to 1000"
  }).default("100")
});
var LoadAnnualBudgetSchema = import_zod13.z.object({ distribution_method_id: optionalUuid3 });
var BudgetScenarioListQuerySchema = import_zod13.z.object({
  fiscal_year: FiscalYearSchema.optional(),
  archived: import_zod13.z.enum(["true", "false"]).optional().transform((v) => v === "true")
});
var AmountSchema2 = import_zod13.z.union([import_zod13.z.string().trim(), import_zod13.z.number()]).transform((v) => String(v)).refine((v) => DECIMAL.test(v) && units(v) > 0n, {
  message: "Enter an amount above 0, with at most four decimals"
});
var BudgetScenarioLineInputSchema = import_zod13.z.object({
  budget_head_id: Uuid3,
  department_id: optionalUuid3,
  cost_centre_id: optionalUuid3,
  distribution_method_id: optionalUuid3,
  amount: AmountSchema2,
  notes: optionalText3(500)
});
var BudgetScenarioLinesInputSchema = import_zod13.z.object({ lines: import_zod13.z.array(BudgetScenarioLineInputSchema).max(2e3) }).superRefine((input, ctx) => {
  const seen = /* @__PURE__ */ new Set();
  input.lines.forEach((l, i) => {
    const key = `${l.budget_head_id}|${l.department_id ?? ""}|${l.cost_centre_id ?? ""}`;
    if (seen.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["lines", i, "budget_head_id"],
        message: "This budget head already has a line for the same department and cost centre"
      });
    }
    seen.add(key);
  });
});
var BudgetScenarioSummarySchema = import_zod13.z.object({
  id: import_zod13.z.string(),
  code: import_zod13.z.string(),
  name: import_zod13.z.string(),
  fiscal_year: import_zod13.z.number().int(),
  fiscal_year_label: import_zod13.z.string(),
  /** The scenario the year's budget is: one per fiscal year. */
  is_main: import_zod13.z.boolean(),
  based_on: RefSchema2.nullable(),
  ratio: import_zod13.z.string(),
  total: import_zod13.z.string(),
  lines: import_zod13.z.number().int(),
  archived_at: import_zod13.z.string().nullable(),
  updated_at: import_zod13.z.string(),
  version: import_zod13.z.number().int()
});
var BudgetScenariosSchema = import_zod13.z.object({ data: import_zod13.z.array(BudgetScenarioSummarySchema) });
var BudgetScenarioLineSchema = import_zod13.z.object({
  id: import_zod13.z.string(),
  budget_head: HeadRefSchema2,
  department: RefSchema2.nullable(),
  cost_centre: RefSchema2.nullable(),
  /** Null: spread equally. */
  distribution_method: RefSchema2.nullable(),
  amount: import_zod13.z.string(),
  /** Twelve amounts in fiscal order (FISCAL_MONTHS) that add up to amount. */
  months: import_zod13.z.array(import_zod13.z.string()),
  notes: import_zod13.z.string().nullable()
});
var BudgetScenarioSchema = BudgetScenarioSummarySchema.extend({
  notes: import_zod13.z.string().nullable(),
  /** Totals per month across all lines. */
  months: import_zod13.z.array(import_zod13.z.string()),
  budget_lines: import_zod13.z.array(BudgetScenarioLineSchema),
  /** The fiscal year's annual budget, if there is one, to compare with or load from. */
  annual_budget: import_zod13.z.object({ id: import_zod13.z.string(), status: import_zod13.z.string(), total: import_zod13.z.string() }).nullable(),
  created_at: import_zod13.z.string(),
  created_by: MemberRefSchema3.nullable()
});

// src/inventory.ts
var import_zod14 = require("zod");
var Uuid4 = import_zod14.z.uuid();
var optionalUuid4 = Uuid4.nullish().transform((v) => v ?? null);
var NameSchema3 = import_zod14.z.string().trim().min(1, "Enter the name").max(120);
function optionalText4(max) {
  return import_zod14.z.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
function decimal(options) {
  return import_zod14.z.union([import_zod14.z.string().trim(), import_zod14.z.number()]).transform((v) => String(v)).refine((v) => /^\d{1,15}(\.\d{1,4})?$/.test(v) && (!options.positive || Number(v) > 0), {
    message: options.positive ? "Enter a number above 0, with at most four decimals" : "Enter a number from 0, with at most four decimals"
  });
}
var ITEM_TYPES = ["stock", "ingredient", "finished", "consumable", "service"];
var ITEM_STATUSES = ["active", "inactive"];
var WAREHOUSE_TYPES = ["warehouse", "store", "kitchen", "shop"];
var STOCK_MOVE_KINDS = [
  "receipt",
  "issue",
  "transfer_out",
  "transfer_in",
  "adjustment",
  "count"
];
var UnitInputSchema = import_zod14.z.object({
  code: CodeSchema,
  name: NameSchema3,
  /** Decimal places a quantity may have: 0 for pieces, 3 for kilograms. */
  decimals: import_zod14.z.number().int().min(0).max(4).default(0)
});
var UnitSchema = import_zod14.z.object({
  id: import_zod14.z.string(),
  code: import_zod14.z.string(),
  name: import_zod14.z.string(),
  decimals: import_zod14.z.number().int(),
  archived_at: import_zod14.z.string().nullable(),
  version: import_zod14.z.number().int()
});
var UnitsSchema = import_zod14.z.object({ data: import_zod14.z.array(UnitSchema) });
var ItemCategoryInputSchema = import_zod14.z.object({
  code: CodeSchema,
  name: NameSchema3,
  parent_id: optionalUuid4
});
var RefSchema3 = import_zod14.z.object({ id: import_zod14.z.string(), code: import_zod14.z.string(), name: import_zod14.z.string() });
var ItemCategorySchema = import_zod14.z.object({
  id: import_zod14.z.string(),
  code: import_zod14.z.string(),
  name: import_zod14.z.string(),
  parent: RefSchema3.nullable(),
  archived_at: import_zod14.z.string().nullable(),
  version: import_zod14.z.number().int()
});
var ItemCategoriesSchema = import_zod14.z.object({ data: import_zod14.z.array(ItemCategorySchema) });
var optionalDecimal2 = decimal({ positive: false }).nullish().transform((v) => v ?? null);
var FactorSchema = import_zod14.z.union([import_zod14.z.string().trim(), import_zod14.z.number()]).transform((v) => String(v)).refine((v) => /^\d{1,12}(\.\d{1,6})?$/.test(v) && Number(v) > 0, {
  message: "Enter how many base units it holds (above 0, at most six decimals)"
});
var BarcodeSchema = import_zod14.z.string().trim().min(1, "Enter the barcode").max(64).regex(/^[\x21-\x7E]+$/, "Use letters, digits and symbols without spaces");
var ItemInputSchema = import_zod14.z.object({
  code: CodeSchema,
  name: import_zod14.z.string().trim().min(1, "Enter the name").max(200),
  /** Name in another language (Urdu), for labels and receipts. */
  other_name: optionalText4(200),
  type: import_zod14.z.enum(ITEM_TYPES),
  status: import_zod14.z.enum(ITEM_STATUSES).default("active"),
  category_id: optionalUuid4,
  /** The base unit: stock is kept and valued in it. */
  unit_id: Uuid4,
  manufacturer: optionalText4(120),
  description: optionalText4(1e3),
  /** Purchasing data: the unit bought in, the usual supplier and price per base unit. */
  purchase_unit_id: optionalUuid4,
  preferred_supplier_id: optionalUuid4,
  purchase_price: optionalDecimal2,
  /** Sales data: the unit sold in and the price per base unit. */
  sales_unit_id: optionalUuid4,
  sales_price: optionalDecimal2,
  weight_kg: optionalDecimal2,
  /** Stock on hand below this in a warehouse without its own reorder point asks for reordering. */
  reorder_level: optionalDecimal2,
  /** Other units the item is counted in, as base units each. */
  units: import_zod14.z.array(import_zod14.z.object({ unit_id: Uuid4, factor: FactorSchema })).max(20).default([]),
  barcodes: import_zod14.z.array(import_zod14.z.object({ barcode: BarcodeSchema, unit_id: optionalUuid4 })).max(50).default([]),
  /** Stock levels per warehouse (inventory.reorder). */
  warehouses: import_zod14.z.array(
    import_zod14.z.object({
      warehouse_id: Uuid4,
      min_qty: optionalDecimal2,
      max_qty: optionalDecimal2,
      reorder_point: optionalDecimal2
    })
  ).max(200).default([])
}).superRefine((item, ctx) => {
  const once = (list, key, field, message) => {
    const seen = /* @__PURE__ */ new Set();
    list.forEach((x, i) => {
      if (seen.has(key(x))) ctx.addIssue({ code: "custom", path: [field, i], message });
      seen.add(key(x));
    });
  };
  once(item.units, (u) => u.unit_id, "units", "This unit is listed twice");
  once(item.barcodes, (b) => b.barcode, "barcodes", "This barcode is listed twice");
  once(item.warehouses, (w) => w.warehouse_id, "warehouses", "This warehouse is listed twice");
  item.units.forEach((u, i) => {
    if (u.unit_id === item.unit_id) {
      ctx.addIssue({
        code: "custom",
        path: ["units", i, "unit_id"],
        message: "The base unit needs no conversion"
      });
    }
  });
  item.warehouses.forEach((w, i) => {
    if (w.min_qty !== null && w.max_qty !== null && Number(w.max_qty) < Number(w.min_qty)) {
      ctx.addIssue({
        code: "custom",
        path: ["warehouses", i, "max_qty"],
        message: "The maximum cannot be below the minimum"
      });
    }
  });
});
var PartyRefSchema = import_zod14.z.object({ id: import_zod14.z.string(), name: import_zod14.z.string() });
var ItemSchema = import_zod14.z.object({
  id: import_zod14.z.string(),
  code: import_zod14.z.string(),
  name: import_zod14.z.string(),
  other_name: import_zod14.z.string().nullable(),
  type: import_zod14.z.enum(ITEM_TYPES),
  status: import_zod14.z.enum(ITEM_STATUSES),
  category: RefSchema3.nullable(),
  unit: RefSchema3,
  manufacturer: import_zod14.z.string().nullable(),
  barcodes: import_zod14.z.array(import_zod14.z.object({ barcode: import_zod14.z.string(), unit: RefSchema3.nullable() })),
  description: import_zod14.z.string().nullable(),
  /** Left out without inventory.costs.view. */
  purchase_price: import_zod14.z.string().nullable(),
  sales_price: import_zod14.z.string().nullable(),
  reorder_level: import_zod14.z.string().nullable(),
  /** Across all warehouses. */
  on_hand: import_zod14.z.string(),
  archived_at: import_zod14.z.string().nullable(),
  updated_at: import_zod14.z.string(),
  version: import_zod14.z.number().int()
});
var ItemDetailSchema = ItemSchema.extend({
  purchase_unit: RefSchema3.nullable(),
  sales_unit: RefSchema3.nullable(),
  preferred_supplier: PartyRefSchema.nullable(),
  weight_kg: import_zod14.z.string().nullable(),
  units: import_zod14.z.array(import_zod14.z.object({ unit: RefSchema3, factor: import_zod14.z.string() })),
  warehouses: import_zod14.z.array(
    import_zod14.z.object({
      warehouse: RefSchema3,
      on_hand: import_zod14.z.string(),
      /** Left out without inventory.costs.view. */
      average_cost: import_zod14.z.string().nullable(),
      min_qty: import_zod14.z.string().nullable(),
      max_qty: import_zod14.z.string().nullable(),
      reorder_point: import_zod14.z.string().nullable()
    })
  ),
  alternatives: import_zod14.z.number().int(),
  created_at: import_zod14.z.string()
});
var ItemPageSchema = import_zod14.z.object({
  data: import_zod14.z.array(ItemSchema),
  next_cursor: import_zod14.z.string().nullable()
});
var ItemListQuerySchema = import_zod14.z.object({
  /** Code, name, other name or barcode. */
  q: import_zod14.z.string().trim().max(100).optional(),
  type: import_zod14.z.enum(ITEM_TYPES).optional(),
  status: import_zod14.z.enum(ITEM_STATUSES).optional(),
  category_id: Uuid4.optional(),
  archived: import_zod14.z.enum(["true", "false"]).optional().transform((v) => v === "true"),
  limit: import_zod14.z.coerce.number().int().min(1).max(200).default(50),
  cursor: import_zod14.z.string().min(1).optional()
});
var WarehouseInputSchema = import_zod14.z.object({
  code: CodeSchema,
  name: NameSchema3,
  type: import_zod14.z.enum(WAREHOUSE_TYPES).default("warehouse"),
  branch_id: optionalUuid4
});
var WarehouseSchema = import_zod14.z.object({
  id: import_zod14.z.string(),
  code: import_zod14.z.string(),
  name: import_zod14.z.string(),
  type: import_zod14.z.enum(WAREHOUSE_TYPES),
  branch: RefSchema3.nullable(),
  archived_at: import_zod14.z.string().nullable(),
  version: import_zod14.z.number().int()
});
var WarehousesSchema = import_zod14.z.object({ data: import_zod14.z.array(WarehouseSchema) });
var StockReceiptSchema = import_zod14.z.object({
  warehouse_id: Uuid4,
  reference: optionalText4(60),
  note: optionalText4(500),
  lines: import_zod14.z.array(
    import_zod14.z.object({
      item_id: Uuid4,
      /** A unit of the item other than its base unit; quantity and cost are then per that unit. */
      unit_id: optionalUuid4,
      quantity: decimal({ positive: true }),
      unit_cost: decimal({ positive: false })
    })
  ).min(1, "Add at least one line").max(200)
});
var StockIssueSchema = import_zod14.z.object({
  warehouse_id: Uuid4,
  reference: optionalText4(60),
  note: optionalText4(500),
  lines: import_zod14.z.array(
    import_zod14.z.object({ item_id: Uuid4, unit_id: optionalUuid4, quantity: decimal({ positive: true }) })
  ).min(1, "Add at least one line").max(200)
});
var StockMoveSchema = import_zod14.z.object({
  id: import_zod14.z.string(),
  document_id: import_zod14.z.string(),
  /** The stock document's number: GR-000001, TR-000004 … */
  document_number: import_zod14.z.string(),
  moved_at: import_zod14.z.string(),
  kind: import_zod14.z.enum(STOCK_MOVE_KINDS),
  item: RefSchema3,
  warehouse: RefSchema3,
  /** Positive for receipts, negative for issues. */
  quantity: import_zod14.z.string(),
  /** Left out without inventory.costs.view. */
  unit_cost: import_zod14.z.string().nullable(),
  reference: import_zod14.z.string().nullable(),
  note: import_zod14.z.string().nullable(),
  by: import_zod14.z.object({ id: import_zod14.z.string(), name: import_zod14.z.string() }).nullable()
});
var StockMovesSchema = import_zod14.z.object({ data: import_zod14.z.array(StockMoveSchema) });
var StockPostedSchema = import_zod14.z.object({
  document_id: import_zod14.z.string(),
  number: import_zod14.z.string(),
  moves: import_zod14.z.array(StockMoveSchema)
});
var StockQuerySchema = import_zod14.z.object({
  warehouse_id: Uuid4.optional(),
  item_id: Uuid4.optional()
});
var StockBalanceSchema = import_zod14.z.object({
  item: RefSchema3,
  warehouse: RefSchema3,
  unit: RefSchema3,
  quantity: import_zod14.z.string(),
  /** Left out without inventory.costs.view. */
  average_cost: import_zod14.z.string().nullable(),
  value: import_zod14.z.string().nullable(),
  below_reorder_level: import_zod14.z.boolean()
});
var StockBalancesSchema = import_zod14.z.object({ data: import_zod14.z.array(StockBalanceSchema) });
var BarcodeLookupSchema = import_zod14.z.object({
  item: ItemSchema,
  /** The unit printed on the pack, or the base unit. */
  unit: RefSchema3,
  /** Base units in one of `unit`. */
  factor: import_zod14.z.string()
});
var AlternativeItemsInputSchema = import_zod14.z.object({
  alternatives: import_zod14.z.array(
    import_zod14.z.object({
      item_id: Uuid4,
      /** How well it stands in, in percent. */
      match_pct: import_zod14.z.number().int().min(1).max(100).default(100),
      remarks: optionalText4(254)
    })
  ).max(50)
}).superRefine((input, ctx) => {
  const seen = /* @__PURE__ */ new Set();
  input.alternatives.forEach((a, i) => {
    if (seen.has(a.item_id)) {
      ctx.addIssue({
        code: "custom",
        path: ["alternatives", i, "item_id"],
        message: "This item is listed twice"
      });
    }
    seen.add(a.item_id);
  });
});
var AlternativeItemsSchema = import_zod14.z.object({
  item: RefSchema3,
  alternatives: import_zod14.z.array(
    import_zod14.z.object({
      item: RefSchema3,
      status: import_zod14.z.enum(ITEM_STATUSES),
      on_hand: import_zod14.z.string(),
      match_pct: import_zod14.z.number().int(),
      remarks: import_zod14.z.string().nullable()
    })
  )
});
var CatalogNumberQuerySchema = import_zod14.z.object({
  supplier_id: Uuid4.optional(),
  item_id: Uuid4.optional(),
  q: import_zod14.z.string().trim().max(100).optional()
});
var SupplierCatalogInputSchema = import_zod14.z.object({
  items: import_zod14.z.array(
    import_zod14.z.object({
      item_id: Uuid4,
      catalog_number: import_zod14.z.string().trim().min(1, "Enter the supplier's number").max(60),
      description: optionalText4(254)
    })
  ).max(2e3)
}).superRefine((input, ctx) => {
  const items = /* @__PURE__ */ new Set();
  const numbers = /* @__PURE__ */ new Set();
  input.items.forEach((x, i) => {
    if (items.has(x.item_id)) {
      ctx.addIssue({
        code: "custom",
        path: ["items", i, "item_id"],
        message: "This item is listed twice"
      });
    }
    if (numbers.has(x.catalog_number.toUpperCase())) {
      ctx.addIssue({
        code: "custom",
        path: ["items", i, "catalog_number"],
        message: "This number is listed twice"
      });
    }
    items.add(x.item_id);
    numbers.add(x.catalog_number.toUpperCase());
  });
});
var CatalogNumberSchema = import_zod14.z.object({
  id: import_zod14.z.string(),
  supplier: PartyRefSchema,
  item: RefSchema3,
  catalog_number: import_zod14.z.string(),
  description: import_zod14.z.string().nullable()
});
var CatalogNumbersSchema = import_zod14.z.object({ data: import_zod14.z.array(CatalogNumberSchema) });
var ReorderQuerySchema = import_zod14.z.object({ warehouse_id: Uuid4.optional() });
var ReorderSuggestionSchema = import_zod14.z.object({
  item: RefSchema3,
  warehouse: RefSchema3,
  unit: RefSchema3,
  on_hand: import_zod14.z.string(),
  reorder_point: import_zod14.z.string(),
  min_qty: import_zod14.z.string().nullable(),
  max_qty: import_zod14.z.string().nullable(),
  suggested_quantity: import_zod14.z.string(),
  preferred_supplier: PartyRefSchema.nullable()
});
var ReorderSuggestionsSchema = import_zod14.z.object({ data: import_zod14.z.array(ReorderSuggestionSchema) });

// src/inventory-transactions.ts
var import_zod15 = require("zod");
var Uuid5 = import_zod15.z.uuid();
var optionalUuid5 = Uuid5.nullish().transform((v) => v ?? null);
var RefSchema4 = import_zod15.z.object({ id: import_zod15.z.string(), code: import_zod15.z.string(), name: import_zod15.z.string() });
var MemberRefSchema4 = import_zod15.z.object({ id: import_zod15.z.string(), name: import_zod15.z.string() });
function optionalText5(max) {
  return import_zod15.z.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
var DECIMAL2 = /^\d{1,15}(\.\d{1,4})?$/;
var QuantitySchema = import_zod15.z.union([import_zod15.z.string().trim(), import_zod15.z.number()]).transform((v) => String(v)).refine((v) => DECIMAL2.test(v) && Number(v) > 0, {
  message: "Enter a quantity above 0, with at most four decimals"
});
var CountedSchema = import_zod15.z.union([import_zod15.z.string().trim(), import_zod15.z.number()]).transform((v) => String(v)).refine((v) => DECIMAL2.test(v), {
  message: "Enter a quantity from 0, with at most four decimals"
});
var SignedQuantitySchema = import_zod15.z.union([import_zod15.z.string().trim(), import_zod15.z.number()]).transform((v) => String(v)).refine((v) => /^-?\d{1,15}(\.\d{1,4})?$/.test(v) && Number(v) !== 0, {
  message: "Enter a quantity other than 0: positive adds stock, negative takes it away"
});
var CostSchema = import_zod15.z.union([import_zod15.z.string().trim(), import_zod15.z.number()]).transform((v) => String(v)).refine((v) => DECIMAL2.test(v), {
  message: "Enter a cost from 0, with at most four decimals"
});
var STOCK_DOCUMENT_KINDS = [
  "receipt",
  "issue",
  "transfer",
  "adjustment",
  "count"
];
var STOCK_DOCUMENT_PREFIX = {
  receipt: "GR",
  issue: "GI",
  transfer: "TR",
  adjustment: "ADJ",
  count: "CNT"
};
var STOCK_DOCUMENT_STATUSES = [
  "draft",
  "submitted",
  "approved",
  "dispatched",
  "received",
  "counting",
  "counted",
  "posted",
  "cancelled"
];
var ADJUSTMENT_REASONS = [
  "wastage",
  "damage",
  "expiry",
  "theft",
  "found",
  "correction",
  "other"
];
var LOSS_REASONS = ["wastage", "damage", "expiry", "theft"];
var TransferInputSchema = import_zod15.z.object({
  from_warehouse_id: Uuid5,
  to_warehouse_id: Uuid5,
  reference: optionalText5(60),
  note: optionalText5(500),
  lines: import_zod15.z.array(
    import_zod15.z.object({
      item_id: Uuid5,
      /** A unit of the item; its base unit when left out. */
      unit_id: optionalUuid5,
      quantity: QuantitySchema,
      note: optionalText5(254)
    })
  ).min(1, "Add at least one line").max(500)
}).refine((t) => t.from_warehouse_id !== t.to_warehouse_id, {
  path: ["to_warehouse_id"],
  message: "Choose a different warehouse to transfer to"
});
var TransferReceiptSchema = import_zod15.z.object({
  lines: import_zod15.z.array(import_zod15.z.object({ line_id: Uuid5, received_quantity: CountedSchema })).max(500).default([]),
  note: optionalText5(500)
});
var AdjustmentInputSchema = import_zod15.z.object({
  warehouse_id: Uuid5,
  reason: import_zod15.z.enum(ADJUSTMENT_REASONS),
  reference: optionalText5(60),
  note: optionalText5(500),
  lines: import_zod15.z.array(
    import_zod15.z.object({
      item_id: Uuid5,
      unit_id: optionalUuid5,
      /** + adds stock, − takes it away. */
      quantity: SignedQuantitySchema,
      /** Cost per entered unit of stock added; the average cost when left out. */
      unit_cost: CostSchema.nullish().transform((v) => v ?? null),
      note: optionalText5(254)
    })
  ).min(1, "Add at least one line").max(500)
}).superRefine((a, ctx) => {
  a.lines.forEach((l, i) => {
    const adds = !l.quantity.startsWith("-");
    if (LOSS_REASONS.includes(a.reason) && adds) {
      ctx.addIssue({
        code: "custom",
        path: ["lines", i, "quantity"],
        message: "A loss takes stock away: enter a negative quantity"
      });
    }
    if (a.reason === "found" && !adds) {
      ctx.addIssue({
        code: "custom",
        path: ["lines", i, "quantity"],
        message: "Found stock is added: enter a positive quantity"
      });
    }
    if (!adds && l.unit_cost !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["lines", i, "unit_cost"],
        message: "Stock taken away goes at its average cost; leave the cost empty"
      });
    }
  });
});
var StockDecisionSchema = import_zod15.z.object({ remark: optionalText5(1e3) });
var COUNT_SCOPES = ["full", "partial"];
var CountInputSchema = import_zod15.z.object({
  warehouse_id: Uuid5,
  /** full: every stock item in the warehouse; partial: the items or category given. */
  scope: import_zod15.z.enum(COUNT_SCOPES),
  item_ids: import_zod15.z.array(Uuid5).max(2e3).default([]),
  category_id: optionalUuid5,
  /** Counters do not see what the system expects; reviewers do. */
  blind: import_zod15.z.boolean().default(true),
  reference: optionalText5(60),
  note: optionalText5(500)
}).refine((c) => c.scope === "full" || c.item_ids.length > 0 || c.category_id !== null, {
  path: ["item_ids"],
  message: "Choose the items or a category to count"
});
var CountEntriesSchema = import_zod15.z.object({
  lines: import_zod15.z.array(import_zod15.z.object({ item_id: Uuid5, counted_quantity: CountedSchema.nullable() })).min(1).max(2e3)
});
var StockDocumentQuerySchema = import_zod15.z.object({
  kind: import_zod15.z.enum(STOCK_DOCUMENT_KINDS).optional(),
  status: import_zod15.z.enum(STOCK_DOCUMENT_STATUSES).optional(),
  warehouse_id: Uuid5.optional(),
  q: import_zod15.z.string().trim().max(60).optional()
});
var StockDocumentSummarySchema = import_zod15.z.object({
  id: import_zod15.z.string(),
  number: import_zod15.z.string(),
  kind: import_zod15.z.enum(STOCK_DOCUMENT_KINDS),
  status: import_zod15.z.enum(STOCK_DOCUMENT_STATUSES),
  warehouse: RefSchema4,
  /** Transfers: where the stock goes. */
  to_warehouse: RefSchema4.nullable(),
  reason: import_zod15.z.enum(ADJUSTMENT_REASONS).nullable(),
  reference: import_zod15.z.string().nullable(),
  lines: import_zod15.z.number().int(),
  /** Value at cost; left out without inventory.costs.view. */
  value: import_zod15.z.string().nullable(),
  created_at: import_zod15.z.string(),
  posted_at: import_zod15.z.string().nullable(),
  version: import_zod15.z.number().int()
});
var StockDocumentsSchema = import_zod15.z.object({ data: import_zod15.z.array(StockDocumentSummarySchema) });
var StockDocumentLineSchema = import_zod15.z.object({
  id: import_zod15.z.string(),
  item: RefSchema4,
  /** The unit the quantity was entered in. */
  unit: RefSchema4,
  /** Base units in one of `unit`. */
  factor: import_zod15.z.string(),
  base_unit: RefSchema4,
  /** As entered; adjustments carry a sign. */
  quantity: import_zod15.z.string(),
  /** In base units. */
  base_quantity: import_zod15.z.string(),
  /** Per base unit; left out without inventory.costs.view. */
  unit_cost: import_zod15.z.string().nullable(),
  /** Transfers, once received: what arrived and what was short, in base units. */
  received_quantity: import_zod15.z.string().nullable(),
  short_quantity: import_zod15.z.string().nullable(),
  /** Counts: frozen when the count started (hidden from blind counters), what was counted, and the difference. */
  expected_quantity: import_zod15.z.string().nullable(),
  counted_quantity: import_zod15.z.string().nullable(),
  variance: import_zod15.z.string().nullable(),
  note: import_zod15.z.string().nullable()
});
var StockDocumentSchema = StockDocumentSummarySchema.extend({
  note: import_zod15.z.string().nullable(),
  blind: import_zod15.z.boolean(),
  count_scope: import_zod15.z.enum(COUNT_SCOPES).nullable(),
  document_lines: import_zod15.z.array(StockDocumentLineSchema),
  /** Adjustments: the value above which approval is needed. */
  approval_threshold: import_zod15.z.string().nullable(),
  decision_remark: import_zod15.z.string().nullable(),
  created_by: MemberRefSchema4.nullable(),
  submitted_by: MemberRefSchema4.nullable(),
  approved_by: MemberRefSchema4.nullable(),
  dispatched_by: MemberRefSchema4.nullable(),
  dispatched_at: import_zod15.z.string().nullable(),
  received_by: MemberRefSchema4.nullable(),
  received_at: import_zod15.z.string().nullable(),
  posted_by: MemberRefSchema4.nullable()
});

// src/inventory-reports.ts
var import_zod16 = require("zod");
var Uuid6 = import_zod16.z.uuid();
var RefSchema5 = import_zod16.z.object({ id: import_zod16.z.string(), code: import_zod16.z.string(), name: import_zod16.z.string() });
var DaySchema = import_zod16.z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date such as 2026-12-31").refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), { message: "Not a real date" });
var PeriodSchema = {
  from: DaySchema.optional(),
  to: DaySchema.optional()
};
var LedgerReportQuerySchema = import_zod16.z.object({
  item_id: Uuid6,
  warehouse_id: Uuid6.optional(),
  ...PeriodSchema
});
var LedgerReportSchema = import_zod16.z.object({
  item: RefSchema5,
  unit: RefSchema5,
  warehouse: RefSchema5.nullable(),
  from: import_zod16.z.string(),
  to: import_zod16.z.string(),
  opening: import_zod16.z.string(),
  closing: import_zod16.z.string(),
  rows: import_zod16.z.array(
    import_zod16.z.object({
      moved_at: import_zod16.z.string(),
      document_number: import_zod16.z.string(),
      kind: import_zod16.z.enum(STOCK_MOVE_KINDS),
      warehouse: RefSchema5,
      quantity: import_zod16.z.string(),
      balance: import_zod16.z.string(),
      unit_cost: import_zod16.z.string().nullable(),
      reference: import_zod16.z.string().nullable()
    })
  )
});
var VALUATION_GROUPS = ["item", "warehouse", "category"];
var ValuationReportQuerySchema = import_zod16.z.object({
  warehouse_id: Uuid6.optional(),
  category_id: Uuid6.optional(),
  group_by: import_zod16.z.enum(VALUATION_GROUPS).default("item")
});
var ValuationReportSchema = import_zod16.z.object({
  group_by: import_zod16.z.enum(VALUATION_GROUPS),
  rows: import_zod16.z.array(
    import_zod16.z.object({
      key: RefSchema5.nullable(),
      /** Items only: quantity in base units and the average cost across the warehouses. */
      unit: RefSchema5.nullable(),
      quantity: import_zod16.z.string().nullable(),
      average_cost: import_zod16.z.string().nullable(),
      value: import_zod16.z.string(),
      /** Share of the total value, in percent. */
      share_pct: import_zod16.z.string()
    })
  ),
  total_value: import_zod16.z.string()
});
var MOVEMENT_CLASSES = ["fast", "slow", "non_moving"];
var MovementReportQuerySchema = import_zod16.z.object({
  warehouse_id: Uuid6.optional(),
  ...PeriodSchema,
  /** Issued within this many days of the end of the period: fast moving. */
  fast_days: import_zod16.z.coerce.number().int().min(1).max(365).default(7),
  /** Issued within this many days (but not fast): slow moving; else non-moving. */
  slow_days: import_zod16.z.coerce.number().int().min(1).max(3650).default(30)
});
var MovementReportSchema = import_zod16.z.object({
  from: import_zod16.z.string(),
  to: import_zod16.z.string(),
  rows: import_zod16.z.array(
    import_zod16.z.object({
      item: RefSchema5,
      unit: RefSchema5,
      quantity_in: import_zod16.z.string(),
      quantity_out: import_zod16.z.string(),
      on_hand: import_zod16.z.string(),
      last_issue: import_zod16.z.string().nullable(),
      days_since_issue: import_zod16.z.number().int().nullable(),
      class: import_zod16.z.enum(MOVEMENT_CLASSES)
    })
  ),
  counts: import_zod16.z.object({
    fast: import_zod16.z.number().int(),
    slow: import_zod16.z.number().int(),
    non_moving: import_zod16.z.number().int()
  })
});
var AdjustmentReportQuerySchema = import_zod16.z.object({
  warehouse_id: Uuid6.optional(),
  reason: import_zod16.z.enum(ADJUSTMENT_REASONS).optional(),
  ...PeriodSchema
});
var AdjustmentReportSchema = import_zod16.z.object({
  from: import_zod16.z.string(),
  to: import_zod16.z.string(),
  by_reason: import_zod16.z.array(
    import_zod16.z.object({
      reason: import_zod16.z.enum(ADJUSTMENT_REASONS),
      documents: import_zod16.z.number().int(),
      quantity_added: import_zod16.z.string(),
      quantity_removed: import_zod16.z.string(),
      value: import_zod16.z.string().nullable()
    })
  ),
  rows: import_zod16.z.array(
    import_zod16.z.object({
      document_number: import_zod16.z.string(),
      posted_at: import_zod16.z.string(),
      reason: import_zod16.z.enum(ADJUSTMENT_REASONS),
      warehouse: RefSchema5,
      item: RefSchema5,
      quantity: import_zod16.z.string(),
      value: import_zod16.z.string().nullable()
    })
  )
});
var InTransitReportSchema = import_zod16.z.object({
  rows: import_zod16.z.array(
    import_zod16.z.object({
      document_number: import_zod16.z.string(),
      dispatched_at: import_zod16.z.string(),
      days_in_transit: import_zod16.z.number().int(),
      from_warehouse: RefSchema5,
      to_warehouse: RefSchema5,
      item: RefSchema5,
      unit: RefSchema5,
      quantity: import_zod16.z.string(),
      value: import_zod16.z.string().nullable()
    })
  ),
  total_value: import_zod16.z.string().nullable()
});
var CountVarianceReportQuerySchema = import_zod16.z.object({
  warehouse_id: Uuid6.optional(),
  ...PeriodSchema
});
var CountVarianceReportSchema = import_zod16.z.object({
  from: import_zod16.z.string(),
  to: import_zod16.z.string(),
  rows: import_zod16.z.array(
    import_zod16.z.object({
      document_number: import_zod16.z.string(),
      posted_at: import_zod16.z.string(),
      warehouse: RefSchema5,
      item: RefSchema5,
      unit: RefSchema5,
      expected: import_zod16.z.string(),
      counted: import_zod16.z.string(),
      variance: import_zod16.z.string(),
      value: import_zod16.z.string().nullable()
    })
  ),
  total_variance_value: import_zod16.z.string().nullable()
});

// src/pricing.ts
var import_zod17 = require("zod");
var Uuid7 = import_zod17.z.uuid();
var optionalUuid6 = Uuid7.nullish().transform((v) => v ?? null);
var NameSchema4 = import_zod17.z.string().trim().min(1, "Enter the name").max(120);
var RefSchema6 = import_zod17.z.object({ id: import_zod17.z.string(), code: import_zod17.z.string(), name: import_zod17.z.string() });
var PartyRefSchema2 = import_zod17.z.object({ id: import_zod17.z.string(), name: import_zod17.z.string() });
var DECIMAL3 = /^\d{1,15}(\.\d{1,4})?$/;
function optionalText6(max) {
  return import_zod17.z.string().trim().max(max).nullish().transform((v) => v ? v : null);
}
var MoneySchema = import_zod17.z.union([import_zod17.z.string().trim(), import_zod17.z.number()]).transform((v) => String(v)).refine((v) => DECIMAL3.test(v), { message: "Enter a price from 0, with at most four decimals" });
var QuantitySchema2 = import_zod17.z.union([import_zod17.z.string().trim(), import_zod17.z.number()]).transform((v) => String(v)).refine((v) => DECIMAL3.test(v) && Number(v) > 0, {
  message: "Enter a quantity above 0, with at most four decimals"
});
var DaySchema2 = import_zod17.z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date such as 2026-12-31").refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), { message: "Not a real date" });
var optionalDay = DaySchema2.nullish().transform((v) => v ?? null);
var PRICE_ROUNDINGS = [
  "none",
  "0.01",
  "0.05",
  "0.1",
  "0.5",
  "1",
  "5",
  "10",
  "50",
  "100"
];
var datesInOrder = (v) => !v.valid_from || !v.valid_to || v.valid_from <= v.valid_to;
var PriceListInputSchema = import_zod17.z.object({
  code: CodeSchema,
  name: NameSchema4,
  currency: import_zod17.z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a three-letter currency code, for example PKR").default("PKR"),
  /** A list derived from another: base price × factor, rounded. */
  base_price_list_id: optionalUuid6,
  factor: import_zod17.z.union([import_zod17.z.string().trim(), import_zod17.z.number()]).transform((v) => String(v)).refine((v) => /^\d{1,5}(\.\d{1,4})?$/.test(v) && Number(v) > 0, {
    message: "Enter a factor above 0, such as 1.1 for 10% more"
  }).default("1"),
  rounding: import_zod17.z.enum(PRICE_ROUNDINGS).default("none"),
  prices_include_tax: import_zod17.z.boolean().default(false),
  valid_from: optionalDay,
  valid_to: optionalDay,
  description: optionalText6(500)
}).refine(datesInOrder, { path: ["valid_to"], message: "The end date cannot be before the start" });
var PriceListSchema = import_zod17.z.object({
  id: import_zod17.z.string(),
  code: import_zod17.z.string(),
  name: import_zod17.z.string(),
  currency: import_zod17.z.string(),
  base_price_list: RefSchema6.nullable(),
  factor: import_zod17.z.string(),
  rounding: import_zod17.z.enum(PRICE_ROUNDINGS),
  prices_include_tax: import_zod17.z.boolean(),
  /** The company's default list: used when a customer has none. */
  is_default: import_zod17.z.boolean(),
  valid_from: import_zod17.z.string().nullable(),
  valid_to: import_zod17.z.string().nullable(),
  description: import_zod17.z.string().nullable(),
  /** Prices it gives itself. */
  prices: import_zod17.z.number().int(),
  archived_at: import_zod17.z.string().nullable(),
  updated_at: import_zod17.z.string(),
  version: import_zod17.z.number().int()
});
var PriceListsSchema = import_zod17.z.object({ data: import_zod17.z.array(PriceListSchema) });
var PriceLineInputSchema = import_zod17.z.object({
  item_id: Uuid7,
  /** The unit the price is for; the item's base unit when left out. */
  unit_id: optionalUuid6,
  /** From this quantity (in that unit) on: volume prices. */
  min_quantity: QuantitySchema2.default("1"),
  price: MoneySchema,
  /** Within these dates (inclusive): period prices. */
  valid_from: optionalDay,
  valid_to: optionalDay
}).refine(datesInOrder, { path: ["valid_to"], message: "The end date cannot be before the start" });
var PriceListItemsInputSchema = import_zod17.z.object({ prices: import_zod17.z.array(PriceLineInputSchema).max(5e3) }).superRefine((input, ctx) => {
  const seen = /* @__PURE__ */ new Set();
  input.prices.forEach((p, i) => {
    const key = [p.item_id, p.unit_id ?? "", Number(p.min_quantity), p.valid_from ?? ""].join(
      "|"
    );
    if (seen.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["prices", i, "min_quantity"],
        message: "The same item, unit, quantity and start date are priced twice"
      });
    }
    seen.add(key);
  });
});
var PriceLineSchema = import_zod17.z.object({
  id: import_zod17.z.string(),
  item: RefSchema6,
  unit: RefSchema6,
  min_quantity: import_zod17.z.string(),
  price: import_zod17.z.string(),
  valid_from: import_zod17.z.string().nullable(),
  valid_to: import_zod17.z.string().nullable()
});
var PriceListItemsSchema = import_zod17.z.object({
  price_list: RefSchema6,
  data: import_zod17.z.array(PriceLineSchema)
});
var PriceUpdateSchema = import_zod17.z.object({
  change_pct: import_zod17.z.union([import_zod17.z.string().trim(), import_zod17.z.number()]).transform((v) => String(v)).refine((v) => /^-?\d{1,3}(\.\d{1,4})?$/.test(v) && Number(v) > -100 && Number(v) !== 0, {
    message: "Enter a percentage other than 0 and above \u2212100"
  }),
  category_id: optionalUuid6,
  item_ids: import_zod17.z.array(Uuid7).max(5e3).default([]),
  rounding: import_zod17.z.enum(PRICE_ROUNDINGS).nullish().transform((v) => v ?? null)
});
var PriceUpdateResultSchema = import_zod17.z.object({
  updated: import_zod17.z.number().int(),
  version: import_zod17.z.number().int()
});
var SpecialPricesInputSchema = import_zod17.z.object({
  prices: import_zod17.z.array(
    import_zod17.z.object({
      item_id: Uuid7,
      unit_id: optionalUuid6,
      min_quantity: QuantitySchema2.default("1"),
      price: MoneySchema.nullish().transform((v) => v ?? null),
      discount_pct: import_zod17.z.union([import_zod17.z.string().trim(), import_zod17.z.number()]).transform((v) => String(v)).refine((v) => /^\d{1,3}(\.\d{1,4})?$/.test(v) && Number(v) <= 100, {
        message: "Enter a discount from 0 to 100%"
      }).nullish().transform((v) => v ?? null),
      valid_from: optionalDay,
      valid_to: optionalDay
    }).refine((p) => p.price === null !== (p.discount_pct === null), {
      path: ["price"],
      message: "Give either a price or a discount"
    }).refine(datesInOrder, {
      path: ["valid_to"],
      message: "The end date cannot be before the start"
    })
  ).max(5e3)
});
var SpecialPriceSchema = import_zod17.z.object({
  id: import_zod17.z.string(),
  customer: PartyRefSchema2,
  item: RefSchema6,
  unit: RefSchema6,
  min_quantity: import_zod17.z.string(),
  price: import_zod17.z.string().nullable(),
  discount_pct: import_zod17.z.string().nullable(),
  valid_from: import_zod17.z.string().nullable(),
  valid_to: import_zod17.z.string().nullable()
});
var SpecialPricesSchema = import_zod17.z.object({ data: import_zod17.z.array(SpecialPriceSchema) });
var SpecialPriceQuerySchema = import_zod17.z.object({
  customer_id: Uuid7.optional(),
  item_id: Uuid7.optional()
});
var PriceQuoteQuerySchema = import_zod17.z.object({
  item_id: Uuid7,
  unit_id: Uuid7.optional(),
  quantity: QuantitySchema2.default("1"),
  customer_id: Uuid7.optional(),
  /** A list to price from instead of the customer's or the default one. */
  price_list_id: Uuid7.optional(),
  /** The day priced; today when left out. */
  date: DaySchema2.optional()
});
var PRICE_SOURCES = ["special_price", "price_list", "base_price_list", "none"];
var PriceQuoteSchema = import_zod17.z.object({
  item: RefSchema6,
  unit: RefSchema6,
  quantity: import_zod17.z.string(),
  price_list: RefSchema6.nullable(),
  /** Where the price came from: a customer's special price, the list, its base list, or nowhere. */
  source: import_zod17.z.enum(PRICE_SOURCES),
  /** Before discounts; null when nothing prices the item. */
  list_price: import_zod17.z.string().nullable(),
  /** The special price's discount, else the customer's discount. */
  discount_pct: import_zod17.z.string(),
  unit_price: import_zod17.z.string().nullable(),
  line_total: import_zod17.z.string().nullable(),
  prices_include_tax: import_zod17.z.boolean(),
  currency: import_zod17.z.string().nullable()
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ACCESS_VERSION_HEADER,
  ADDRESS_KINDS,
  ADJUSTMENT_REASONS,
  ANNUAL_STATUSES,
  APPROVAL_ACTIONS,
  AUDIENCES,
  AcceptedSchema,
  AdjustmentInputSchema,
  AdjustmentReportQuerySchema,
  AdjustmentReportSchema,
  AlternativeItemsInputSchema,
  AlternativeItemsSchema,
  AnnualBudgetCreateSchema,
  AnnualBudgetSchema,
  AnnualBudgetSummarySchema,
  AnnualBudgetsSchema,
  ApprovalDecisionSchema,
  ApprovalRejectSchema,
  ApprovalSchema,
  ApprovalsSchema,
  ArchiveRequestSchema,
  AuditEntrySchema,
  AuditPageSchema,
  AuditQuerySchema,
  BUDGET_HEAD_KINDS,
  BarcodeLookupSchema,
  BudgetHeadInputSchema,
  BudgetHeadSchema,
  BudgetHeadsSchema,
  BudgetProposalInputSchema,
  BudgetProposalLineInputSchema,
  BudgetProposalListQuerySchema,
  BudgetProposalSchema,
  BudgetProposalSummarySchema,
  BudgetProposalsSchema,
  BudgetScenarioCopySchema,
  BudgetScenarioInputSchema,
  BudgetScenarioLineInputSchema,
  BudgetScenarioLineSchema,
  BudgetScenarioLinesInputSchema,
  BudgetScenarioListQuerySchema,
  BudgetScenarioSchema,
  BudgetScenarioSummarySchema,
  BudgetScenariosSchema,
  CATALOGUE,
  CONSOLE_MENU,
  COUNT_SCOPES,
  CROCKFORD_ALPHABET,
  CatalogNumberQuerySchema,
  CatalogNumberSchema,
  CatalogNumbersSchema,
  CatalogueFeatureViewSchema,
  CatalogueModuleViewSchema,
  CatalogueModulesSchema,
  ChangePasswordRequestSchema,
  ChangeResultSchema,
  CodeSchema,
  ConsoleSearchSchema,
  CostCentreInputSchema,
  CostCentreSchema,
  CostCentresSchema,
  CountEntriesSchema,
  CountInputSchema,
  CountVarianceReportQuerySchema,
  CountVarianceReportSchema,
  CountryPackDataSchema,
  CountryPackDetailSchema,
  CountryPackDraftCreateSchema,
  CountryPackDraftUpdateSchema,
  CountryPackSummarySchema,
  CountryPacksSchema,
  CustomerProfileInputSchema,
  CustomerProfileSchema,
  DUPLICATE_REASONS,
  DecisionRequestSchema,
  DepartmentInputSchema,
  DepartmentSchema,
  DepartmentsSchema,
  DistributionMethodInputSchema,
  DistributionMethodSchema,
  DistributionMethodsSchema,
  DoneSchema,
  EMAIL_QUEUE,
  EMAIL_TEMPLATES,
  EmailChangeRequestSchema,
  EmailJobSchema,
  EmailSchema,
  FEATURES,
  FEATURE_STATES,
  FISCAL_MONTHS,
  FeatureDisplayPatchSchema,
  FeatureFlagsResponseSchema,
  FieldErrorSchema,
  FiscalYearSchema,
  ForgotPasswordRequestSchema,
  GENERAL_BUSINESS,
  GrantSchema,
  HealthResponseSchema,
  ITEM_STATUSES,
  ITEM_TYPES,
  InTransitReportSchema,
  InviteStaffRequestSchema,
  ItemCategoriesSchema,
  ItemCategoryInputSchema,
  ItemCategorySchema,
  ItemDetailSchema,
  ItemInputSchema,
  ItemListQuerySchema,
  ItemPageSchema,
  ItemSchema,
  JwksSchema,
  LIMIT_KEYS,
  LIMIT_POLICIES,
  LOSS_REASONS,
  LedgerReportQuerySchema,
  LedgerReportSchema,
  LimitUsageSchema,
  LinkTokenRequestSchema,
  LoadAnnualBudgetSchema,
  LoginRequestSchema,
  LoginResponseSchema,
  MAX_PLATFORM_OWNERS,
  MODULES,
  MODULE_CATEGORIES,
  MOVEMENT_CLASSES,
  MasterArchiveSchema,
  MasterListQuerySchema,
  MeAccessSchema,
  MeSchema,
  MemberChoicesSchema,
  MembershipSummarySchema,
  MembershipsSchema,
  MenuEntrySchema,
  MfaEnrolConfirmRequestSchema,
  MfaEnrolmentRequiredSchema,
  MfaRequiredSchema,
  MfaVerifyRequestSchema,
  ModuleDisplayPatchSchema,
  MovementReportQuerySchema,
  MovementReportSchema,
  PAKISTAN_1_0,
  PARTY_KINDS,
  PARTY_ROLES,
  PARTY_STATUSES,
  PASSWORD_POLICY,
  PERMISSION_KEYS,
  PRICE_ROUNDINGS,
  PRICE_SOURCES,
  PROBLEM_CODES,
  PROPOSAL_STATUSES,
  PageQuerySchema,
  PartyActivitySchema,
  PartyAddressInputSchema,
  PartyAddressSchema,
  PartyArchiveRequestSchema,
  PartyContactInputSchema,
  PartyContactSchema,
  PartyDetailSchema,
  PartyDuplicateQuerySchema,
  PartyDuplicatesSchema,
  PartyInputSchema,
  PartyListQuerySchema,
  PartyMembersSchema,
  PartyPageSchema,
  PartySummarySchema,
  PlanPricesRequestSchema,
  PlanSchema,
  PlanUpsertSchema,
  PlansSchema,
  PriceLineSchema,
  PriceListInputSchema,
  PriceListItemsInputSchema,
  PriceListItemsSchema,
  PriceListSchema,
  PriceListsSchema,
  PriceQuoteQuerySchema,
  PriceQuoteSchema,
  PriceUpdateResultSchema,
  PriceUpdateSchema,
  PricesSchema,
  ProblemDetailsSchema,
  PublishRequestSchema,
  READ_ONLY_ACTIONS,
  RELEASES,
  RESERVED_SLUGS,
  RESTAURANT_CAFE,
  ReadinessResponseSchema,
  RecoveryCodesSchema,
  RefreshRequestSchema,
  ReorderQuerySchema,
  ReorderSuggestionSchema,
  ReorderSuggestionsSchema,
  ResetPasswordRequestSchema,
  RoleTemplateSchema,
  SCHOOL_K12,
  SCOPE_TYPES,
  SEMVER,
  SENSITIVE_GROUPS,
  SHIPPED_TEMPLATES,
  SLUG_PATTERN,
  STAFF_MATRIX,
  STAFF_PERMISSIONS,
  STAFF_ROLES,
  STANDARD_ACTIONS,
  STATUSES,
  STOCK_DOCUMENT_KINDS,
  STOCK_DOCUMENT_PREFIX,
  STOCK_DOCUMENT_STATUSES,
  STOCK_MOVE_KINDS,
  SensitiveValueSchema,
  SessionSummarySchema,
  SessionsSchema,
  SignedInSchema,
  SlugSchema,
  SpecialPriceQuerySchema,
  SpecialPriceSchema,
  SpecialPricesInputSchema,
  SpecialPricesSchema,
  StaffAccessSchema,
  StaffDeactivateRequestSchema,
  StaffEnrolledSchema,
  StaffListSchema,
  StaffMeSchema,
  StaffMemberSchema,
  StaffRolesRequestSchema,
  StaffSetupInfoSchema,
  StaffSetupRequestSchema,
  StepUpRequestSchema,
  StockBalanceSchema,
  StockBalancesSchema,
  StockDecisionSchema,
  StockDocumentLineSchema,
  StockDocumentQuerySchema,
  StockDocumentSchema,
  StockDocumentSummarySchema,
  StockDocumentsSchema,
  StockIssueSchema,
  StockMoveSchema,
  StockMovesSchema,
  StockPostedSchema,
  StockQuerySchema,
  StockReceiptSchema,
  SupplierCatalogInputSchema,
  SupplierProfileInputSchema,
  SupplierProfileSchema,
  SwitchRequestSchema,
  TEMPLATE_STATUSES,
  TENANT_CODE_PATTERN,
  TENANT_STATUSES,
  TERM_CONCEPTS,
  TemplateDefinitionSchema,
  TemplateDetailSchema,
  TemplateDiffSchema,
  TemplateDraftCreateSchema,
  TemplateDraftUpdateSchema,
  TemplateSummarySchema,
  TemplatesSchema,
  TenantCodeSchema,
  TotpConfirmRequestSchema,
  TotpEnrolmentSchema,
  TransferInputSchema,
  TransferReceiptSchema,
  UUID_V7_PATTERN,
  UnitInputSchema,
  UnitSchema,
  UnitsSchema,
  UuidSchema,
  VALUATION_GROUPS,
  ValuationReportQuerySchema,
  ValuationReportSchema,
  WAREHOUSE_TYPES,
  WIZARD_STEPS,
  WarehouseInputSchema,
  WarehouseSchema,
  WarehousesSchema,
  actions,
  allowedByFeatureState,
  allowedByTenantStatus,
  buildCatalogue,
  buildTemplate,
  canAccess,
  canEnterTenant,
  checkPassword,
  consoleMenuOf,
  countryPackProblems,
  defineModule,
  effectiveFeatures,
  feature,
  featuresOfPermission,
  fiscalYearLabel,
  generateTenantCode,
  getFeature,
  getModule,
  grantCovers,
  maskSensitive,
  normalizePassword,
  pageSchema,
  passwordLength,
  percentOf,
  randomTenantCode,
  role,
  slugProblem,
  spreadOverMonths,
  staffPermissionsOf,
  sumDecimals,
  templateDiff,
  templateFeatures,
  templateProblems,
  uuidv7
});
