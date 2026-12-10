"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  $Enums: () => enums_exports,
  Decimal: () => Decimal2,
  EVENT_TYPE: () => EVENT_TYPE,
  GUARDED_URLS: () => GUARDED_URLS,
  LOCAL_HOSTS: () => LOCAL_HOSTS,
  LOGIN_ROLES: () => LOGIN_ROLES,
  Prisma: () => prismaNamespace_exports,
  PrismaClient: () => PrismaClient,
  TENANT_MODELS: () => TENANT_MODELS,
  TenantContextMissingError: () => TenantContextMissingError,
  TenantMismatchError: () => TenantMismatchError,
  addOutboxEvent: () => addOutboxEvent,
  assertLocalForDestructive: () => assertLocalForDestructive,
  assertLocalOnly: () => assertLocalOnly,
  createPrismaClient: () => createPrismaClient,
  currentTenantId: () => currentTenantId,
  destructiveCommand: () => destructiveCommand,
  enableLocalLoginRoles: () => enableLocalLoginRoles,
  extendForTenants: () => extendForTenants,
  hostOf: () => hostOf,
  isLocalOnly: () => isLocalOnly,
  nonLocalUrls: () => nonLocalUrls,
  runOnce: () => runOnce,
  scopeArgs: () => scopeArgs,
  seedConsoleData: () => seedConsoleData,
  syncCatalogue: () => syncCatalogue,
  tenantScope: () => tenantScope,
  withTenant: () => withTenant,
  withoutSchema: () => withoutSchema
});
module.exports = __toCommonJS(index_exports);

// ../../node_modules/.pnpm/tsup@9.0.0_jiti@2.7.0_postcss@8.5.31_typescript@6.0.3/node_modules/tsup/assets/cjs_shims.js
var getImportMetaUrl = () => typeof document === "undefined" ? new URL(`file:${__filename}`).href : document.currentScript && document.currentScript.tagName.toUpperCase() === "SCRIPT" ? document.currentScript.src : new URL("main.js", document.baseURI).href;
var importMetaUrl = /* @__PURE__ */ getImportMetaUrl();

// src/generated/prisma/client.ts
var path = __toESM(require("path"), 1);
var import_node_url = require("url");

// src/generated/prisma/internal/class.ts
var runtime = __toESM(require("@prisma/client/runtime/client"), 1);
var config = {
  "previewFeatures": [],
  "clientVersion": "7.10.1",
  "engineVersion": "d1b3f377ca835d73fd50954a5e22128b9ebdd6b8",
  "activeProvider": "postgresql",
  "inlineSchema": `// Data model of the new build (Part 11 \xA711.1\u201311.4). The connection URL comes from the
// environment (see prisma.config.ts). Schema public is never used.
//
// Conventions (\xA711.1): tables plural snake_case, ids UUID v7 made by the application,
// tenant_id on every app.* table (Row-Level Security, \xA710.5), status columns as text with a
// CHECK constraint, money as numeric(19,4). CHECK constraints, roles, grants, RLS policies,
// triggers and functions live in the migration SQL; Prisma does not model them.
//
// Prisma cannot model a composite foreign key whose columns differ in nullability, so only
// required references are composite (tenant_id, x_id) \u2192 (tenant_id, id). Optional references
// point at the id alone; RLS hides other tenants' rows and the repository layer checks the
// tenant on write (\xA710.5.2).

generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
  schemas  = ["platform", "identity", "app"]
}

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 platform (control plane, \xA711.2) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

model Tenant {
  id                  String    @id @default(uuid(7)) @db.Uuid
  code                String    @unique
  slug                String    @unique
  displayName         String    @map("display_name")
  legalName           String    @map("legal_name")
  country             String    @db.Char(2)
  baseCurrency        String    @map("base_currency") @db.Char(3)
  timezone            String
  locale              String    @default("en")
  industryKey         String    @map("industry_key")
  templateKey         String?   @map("template_key")
  templateVersion     String?   @map("template_version")
  status              String
  isolationModel      String    @default("pooled") @map("isolation_model")
  region              String
  databaseRef         String?   @map("database_ref")
  ownerUserId         String?   @map("owner_user_id") @db.Uuid
  createdAt           DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt           DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  activatedAt         DateTime? @map("activated_at") @db.Timestamptz(6)
  suspendedAt         DateTime? @map("suspended_at") @db.Timestamptz(6)
  terminatedAt        DateTime? @map("terminated_at") @db.Timestamptz(6)
  version             Int       @default(1)
  /// Bumped by triggers whenever the tenant's entitlements, limits or status change; with the
  /// membership's permissions_version it makes the access token's pv (Part 10 \xA710.7.3).
  entitlementsVersion Int       @default(1) @map("entitlements_version")

  domains      TenantDomain[]
  entitlements TenantEntitlement[]
  limits       TenantLimit[]

  @@map("tenants")
  @@schema("platform")
}

model TenantDomain {
  id                String    @id @default(uuid(7)) @db.Uuid
  tenantId          String    @map("tenant_id") @db.Uuid
  domain            String    @unique
  kind              String
  verifiedAt        DateTime? @map("verified_at") @db.Timestamptz(6)
  certificateStatus String?   @map("certificate_status")
  /// A retired slug redirects until redirects_until and cannot be reused before reusable_after (\xA72.8).
  retiredAt         DateTime? @map("retired_at") @db.Timestamptz(6)
  redirectsUntil    DateTime? @map("redirects_until") @db.Timestamptz(6)
  reusableAfter     DateTime? @map("reusable_after") @db.Timestamptz(6)
  createdAt         DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)

  tenant Tenant @relation(fields: [tenantId], references: [id])

  @@index([tenantId])
  @@map("tenant_domains")
  @@schema("platform")
}

model CatalogueModule {
  key          String    @id
  name         String
  category     String
  groupName    String    @map("group_name")
  status       String
  sortOrder    Int       @map("sort_order")
  removedAt    DateTime? @map("removed_at") @db.Timestamptz(6)
  syncedAt     DateTime  @map("synced_at") @db.Timestamptz(6)
  /// Display fields staff edit in the console (Part 03 \xA73.11); null = the code's own.
  displayName  String?   @map("display_name")
  description  String?
  icon         String?
  displayOrder Int?      @map("display_order")
  updatedAt    DateTime? @map("updated_at") @db.Timestamptz(6)
  updatedBy    String?   @map("updated_by") @db.Uuid

  features CatalogueFeature[]

  @@map("catalogue_modules")
  @@schema("platform")
}

model CatalogueFeature {
  key            String    @id
  moduleKey      String    @map("module_key")
  name           String
  release        String
  status         String
  alwaysOn       Boolean   @map("always_on")
  requires       String[]
  requiresAnyOf  String[]  @map("requires_any_of")
  recommends     String[]
  conflicts      String[]
  limits         String[]
  scopes         String[]
  menu           Json
  sortOrder      Int       @map("sort_order")
  removedAt      DateTime? @map("removed_at") @db.Timestamptz(6)
  syncedAt       DateTime  @map("synced_at") @db.Timestamptz(6)
  /// Display fields staff edit in the console (Part 03 \xA73.11); null = the code's own.
  displayName    String?   @map("display_name")
  description    String?
  icon           String?
  displayOrder   Int?      @map("display_order")
  /// Countries (ISO 3166-1 alpha-2) where the feature is offered; empty = everywhere.
  countries      String[]  @default([])
  /// ga / beta / preview / deprecated as staff present it; null = the registry's status.
  statusOverride String?   @map("status_override")
  updatedAt      DateTime? @map("updated_at") @db.Timestamptz(6)
  updatedBy      String?   @map("updated_by") @db.Uuid

  module CatalogueModule @relation(fields: [moduleKey], references: [key])

  @@index([moduleKey])
  @@map("catalogue_features")
  @@schema("platform")
}

model CataloguePermission {
  key         String    @id
  moduleKey   String    @map("module_key")
  resource    String
  action      String
  featureKeys String[]  @map("feature_keys")
  sensitive   Boolean   @default(false)
  removedAt   DateTime? @map("removed_at") @db.Timestamptz(6)
  syncedAt    DateTime  @map("synced_at") @db.Timestamptz(6)

  @@index([moduleKey])
  @@map("catalogue_permissions")
  @@schema("platform")
}

model Plan {
  key           String    @id
  name          String
  tier          Int
  limits        Json      @default("{}")
  featureKeys   String[]  @map("feature_keys")
  prices        Json      @default("{}")
  visibility    String    @default("public")
  effectiveFrom DateTime  @default(now()) @map("effective_from") @db.Timestamptz(6)
  createdAt     DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt     DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy     String?   @map("updated_by") @db.Uuid
  archivedAt    DateTime? @map("archived_at") @db.Timestamptz(6)
  version       Int       @default(1)

  @@map("plans")
  @@schema("platform")
}

model Addon {
  key           String    @id
  name          String
  limits        Json      @default("{}")
  featureKeys   String[]  @map("feature_keys")
  prices        Json      @default("{}")
  visibility    String    @default("public")
  effectiveFrom DateTime  @default(now()) @map("effective_from") @db.Timestamptz(6)
  createdAt     DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt     DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy     String?   @map("updated_by") @db.Uuid
  archivedAt    DateTime? @map("archived_at") @db.Timestamptz(6)
  version       Int       @default(1)

  @@map("addons")
  @@schema("platform")
}

model IndustryTemplate {
  key         String
  version     String
  status      String
  definition  Json
  publishedAt DateTime? @map("published_at") @db.Timestamptz(6)
  publishedBy String?   @map("published_by") @db.Uuid
  createdAt   DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy   String?   @map("created_by") @db.Uuid
  updatedAt   DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy   String?   @map("updated_by") @db.Uuid
  /// Optimistic concurrency for drafts (If-Match).
  revision    Int       @default(1)

  @@id([key, version])
  @@map("industry_templates")
  @@schema("platform")
}

/// Country rules as versioned data (Part 02 \xA72.6, Part 03 \xA73.11): draft \u2192 in review \u2192
/// published \u2192 deprecated; old versions stay for recalculating past periods.
model CountryPack {
  country       String    @db.Char(2)
  version       String
  status        String
  effectiveFrom DateTime  @map("effective_from") @db.Date
  data          Json
  createdAt     DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy     String?   @map("created_by") @db.Uuid
  updatedAt     DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy     String?   @map("updated_by") @db.Uuid
  publishedAt   DateTime? @map("published_at") @db.Timestamptz(6)
  publishedBy   String?   @map("published_by") @db.Uuid
  revision      Int       @default(1)

  @@id([country, version])
  @@map("country_packs")
  @@schema("platform")
}

/// Four-eyes (\u25D0 in Part 03 \xA73.2.1): an action that runs only after a second eligible staff
/// member approves it. Nobody approves their own request.
model StaffApproval {
  id           String    @id @default(uuid(7)) @db.Uuid
  action       String
  targetType   String    @map("target_type")
  targetId     String    @map("target_id")
  payload      Json      @default("{}")
  reason       String
  status       String    @default("pending")
  requestedBy  String    @map("requested_by") @db.Uuid
  requestedAt  DateTime  @default(now()) @map("requested_at") @db.Timestamptz(6)
  expiresAt    DateTime  @map("expires_at") @db.Timestamptz(6)
  decidedBy    String?   @map("decided_by") @db.Uuid
  decidedAt    DateTime? @map("decided_at") @db.Timestamptz(6)
  decisionNote String?   @map("decision_note")
  executedAt   DateTime? @map("executed_at") @db.Timestamptz(6)
  result       Json?

  requester StaffUser  @relation("ApprovalRequester", fields: [requestedBy], references: [id])
  decider   StaffUser? @relation("ApprovalDecider", fields: [decidedBy], references: [id])

  @@index([status, requestedAt])
  @@index([targetType, targetId])
  @@map("staff_approvals")
  @@schema("platform")
}

model TenantEntitlement {
  tenantId   String    @map("tenant_id") @db.Uuid
  featureKey String    @map("feature_key")
  state      String
  source     String
  limits     Json      @default("{}")
  validFrom  DateTime  @default(now()) @map("valid_from") @db.Timestamptz(6)
  validTo    DateTime? @map("valid_to") @db.Timestamptz(6)
  reason     String?
  changedBy  String    @map("changed_by") @db.Uuid
  changedAt  DateTime  @default(now()) @map("changed_at") @db.Timestamptz(6)

  tenant Tenant @relation(fields: [tenantId], references: [id])

  @@id([tenantId, featureKey, source])
  @@map("tenant_entitlements")
  @@schema("platform")
}

model TenantLimit {
  tenantId  String    @map("tenant_id") @db.Uuid
  limitKey  String    @map("limit_key")
  value     BigInt
  source    String
  validTo   DateTime? @map("valid_to") @db.Timestamptz(6)
  reason    String?
  changedBy String    @map("changed_by") @db.Uuid
  changedAt DateTime  @default(now()) @map("changed_at") @db.Timestamptz(6)

  tenant Tenant @relation(fields: [tenantId], references: [id])

  @@id([tenantId, limitKey, source])
  @@map("tenant_limits")
  @@schema("platform")
}

model EntitlementChangeSet {
  id          String    @id @default(uuid(7)) @db.Uuid
  tenantId    String    @map("tenant_id") @db.Uuid
  items       Json
  mode        String
  effectiveAt DateTime  @map("effective_at") @db.Timestamptz(6)
  reason      String
  requestedBy String    @map("requested_by") @db.Uuid
  approvedBy  String?   @map("approved_by") @db.Uuid
  appliedAt   DateTime? @map("applied_at") @db.Timestamptz(6)
  createdAt   DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)

  @@index([tenantId])
  @@map("entitlement_change_sets")
  @@schema("platform")
}

model StaffUser {
  id              String    @id @default(uuid(7)) @db.Uuid
  email           String
  emailNormalized String    @unique @map("email_normalized")
  name            String
  status          String    @default("active")
  createdAt       DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt       DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  lastSignInAt    DateTime? @map("last_sign_in_at") @db.Timestamptz(6)
  version         Int       @default(1)

  roles         StaffRoleAssignment[]
  credentials   StaffCredential[]
  mfaFactors    StaffMfaFactor[]
  recoveryCodes StaffRecoveryCode[]
  sessions      StaffSession[]
  setupTokens   StaffSetupToken[]
  requested     StaffApproval[]       @relation("ApprovalRequester")
  decided       StaffApproval[]       @relation("ApprovalDecider")

  @@map("staff_users")
  @@schema("platform")
}

model StaffRole {
  key         String @id
  name        String
  description String

  assignments StaffRoleAssignment[]

  @@map("staff_roles")
  @@schema("platform")
}

model StaffRoleAssignment {
  staffUserId String   @map("staff_user_id") @db.Uuid
  roleKey     String   @map("role_key")
  assignedBy  String?  @map("assigned_by") @db.Uuid
  assignedAt  DateTime @default(now()) @map("assigned_at") @db.Timestamptz(6)

  staffUser StaffUser @relation(fields: [staffUserId], references: [id])
  role      StaffRole @relation(fields: [roleKey], references: [key])

  @@id([staffUserId, roleKey])
  @@map("staff_role_assignments")
  @@schema("platform")
}

/// Append-only, hash-chained (Part 03 \xA73.17). Written only through platform.append_audit().
model PlatformAuditLog {
  seq            BigInt   @unique @default(autoincrement())
  id             String   @id @db.Uuid
  at             DateTime @db.Timestamptz(6)
  actorStaffId   String?  @map("actor_staff_id") @db.Uuid
  action         String
  targetTenantId String?  @map("target_tenant_id") @db.Uuid
  targetType     String?  @map("target_type")
  targetId       String?  @map("target_id")
  before         Json?
  after          Json?
  reason         String?
  correlationId  String?  @map("correlation_id")
  result         String   @default("success")
  prevHash       Bytes?   @map("prev_hash")
  hash           Bytes

  @@index([targetTenantId])
  @@map("platform_audit_log")
  @@schema("platform")
}

// \u2500\u2500 Staff sign-in (D5): built-in accounts with mandatory TOTP, stored apart from members \u2500\u2500
// Same shape as the identity tables; the field is \`userId\` so one auth service serves both.

model StaffCredential {
  id             String   @id @default(uuid(7)) @db.Uuid
  userId         String   @map("staff_user_id") @db.Uuid
  kind           String   @default("password")
  hash           String
  algorithm      String
  params         Json     @default("{}")
  singleFactorOk Boolean  @default(false) @map("single_factor_ok")
  changedAt      DateTime @default(now()) @map("changed_at") @db.Timestamptz(6)

  user StaffUser @relation(fields: [userId], references: [id])

  @@unique([userId, kind])
  @@map("staff_credentials")
  @@schema("platform")
}

model StaffMfaFactor {
  id           String    @id @default(uuid(7)) @db.Uuid
  userId       String    @map("staff_user_id") @db.Uuid
  kind         String
  secret       Bytes?
  publicKey    Bytes?    @map("public_key")
  label        String?
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  lastUsedAt   DateTime? @map("last_used_at") @db.Timestamptz(6)
  confirmedAt  DateTime? @map("confirmed_at") @db.Timestamptz(6)
  lastUsedStep BigInt?   @map("last_used_step")
  disabledAt   DateTime? @map("disabled_at") @db.Timestamptz(6)

  user StaffUser @relation(fields: [userId], references: [id])

  @@index([userId])
  @@map("staff_mfa_factors")
  @@schema("platform")
}

model StaffRecoveryCode {
  id        String    @id @default(uuid(7)) @db.Uuid
  userId    String    @map("staff_user_id") @db.Uuid
  codeHash  String    @map("code_hash")
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  usedAt    DateTime? @map("used_at") @db.Timestamptz(6)

  user StaffUser @relation(fields: [userId], references: [id])

  @@index([userId])
  @@map("staff_recovery_codes")
  @@schema("platform")
}

model StaffSession {
  id            String    @id @default(uuid(7)) @db.Uuid
  userId        String    @map("staff_user_id") @db.Uuid
  client        String    @default("web")
  ip            String?   @db.Inet
  userAgent     String?   @map("user_agent")
  deviceHash    String?   @map("device_hash")
  amr           String[]  @default([])
  mfaVerifiedAt DateTime? @map("mfa_verified_at") @db.Timestamptz(6)
  createdAt     DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  lastSeenAt    DateTime  @default(now()) @map("last_seen_at") @db.Timestamptz(6)
  expiresAt     DateTime  @map("expires_at") @db.Timestamptz(6)
  revokedAt     DateTime? @map("revoked_at") @db.Timestamptz(6)
  revokeReason  String?   @map("revoke_reason")

  user          StaffUser           @relation(fields: [userId], references: [id])
  refreshTokens StaffRefreshToken[]

  @@index([userId])
  @@map("staff_sessions")
  @@schema("platform")
}

model StaffRefreshToken {
  id        String    @id @default(uuid(7)) @db.Uuid
  sessionId String    @map("session_id") @db.Uuid
  familyId  String    @map("family_id") @db.Uuid
  tokenHash String    @unique @map("token_hash")
  issuedAt  DateTime  @default(now()) @map("issued_at") @db.Timestamptz(6)
  expiresAt DateTime  @map("expires_at") @db.Timestamptz(6)
  usedAt    DateTime? @map("used_at") @db.Timestamptz(6)
  revokedAt DateTime? @map("revoked_at") @db.Timestamptz(6)

  session StaffSession @relation(fields: [sessionId], references: [id])

  @@index([familyId])
  @@map("staff_refresh_tokens")
  @@schema("platform")
}

/// One-time links for staff: the first Platform Owner's setup link, and password resets.
model StaffSetupToken {
  id        String    @id @default(uuid(7)) @db.Uuid
  userId    String    @map("staff_user_id") @db.Uuid
  kind      String    @default("setup")
  tokenHash String    @unique @map("token_hash")
  expiresAt DateTime  @map("expires_at") @db.Timestamptz(6)
  usedAt    DateTime? @map("used_at") @db.Timestamptz(6)
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)

  user StaffUser @relation(fields: [userId], references: [id])

  @@index([userId])
  @@map("staff_setup_tokens")
  @@schema("platform")
}

model StaffLoginAttempt {
  id              String   @id @default(uuid(7)) @db.Uuid
  emailNormalized String   @map("email_normalized")
  ip              String?  @db.Inet
  at              DateTime @default(now()) @db.Timestamptz(6)
  success         Boolean
  reason          String?

  @@index([emailNormalized, at])
  @@map("staff_login_attempts")
  @@schema("platform")
}

model FeatureFlag {
  key         String   @id
  description String
  enabled     Boolean  @default(false)
  /// Targeting: { "tenants": [...], "plans": [...], "industries": [...], "percentage": 0-100 }
  rules       Json     @default("{}")
  updatedAt   DateTime @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy   String?  @map("updated_by") @db.Uuid

  @@map("feature_flags")
  @@schema("platform")
}

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 identity (global accounts, \xA711.3) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

/// One account per person and kind: a teacher who is also a parent has a member and a portal
/// account with the same e-mail (gap G14, Part 05 \xA75.1).
model User {
  id              String    @id @default(uuid(7)) @db.Uuid
  email           String
  emailNormalized String    @map("email_normalized")
  accountKind     String    @default("member") @map("account_kind")
  name            String
  locale          String    @default("en")
  status          String    @default("active")
  createdAt       DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt       DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  lastSignInAt    DateTime? @map("last_sign_in_at") @db.Timestamptz(6)
  version         Int       @default(1)

  credentials    Credential[]
  mfaFactors     MfaFactor[]
  recoveryCodes  RecoveryCode[]
  sessions       Session[]
  passwordResets PasswordReset[]
  emailChanges   EmailChange[]
  memberships    Membership[]

  @@unique([emailNormalized, accountKind])
  @@map("users")
  @@schema("identity")
}

model Credential {
  id             String   @id @default(uuid(7)) @db.Uuid
  userId         String   @map("user_id") @db.Uuid
  kind           String   @default("password")
  hash           String
  algorithm      String
  params         Json     @default("{}")
  /// The password meets the single-factor length (15), so MFA may be turned off (gap G16).
  singleFactorOk Boolean  @default(false) @map("single_factor_ok")
  changedAt      DateTime @default(now()) @map("changed_at") @db.Timestamptz(6)

  user User @relation(fields: [userId], references: [id])

  @@unique([userId, kind])
  @@map("credentials")
  @@schema("identity")
}

model MfaFactor {
  id           String    @id @default(uuid(7)) @db.Uuid
  userId       String    @map("user_id") @db.Uuid
  kind         String
  /// TOTP secret, encrypted by the application.
  secret       Bytes?
  publicKey    Bytes?    @map("public_key")
  label        String?
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  lastUsedAt   DateTime? @map("last_used_at") @db.Timestamptz(6)
  /// Set when the first code is confirmed; until then the factor is an enrolment in progress.
  confirmedAt  DateTime? @map("confirmed_at") @db.Timestamptz(6)
  /// Last TOTP time step accepted, so a code cannot be used twice.
  lastUsedStep BigInt?   @map("last_used_step")
  disabledAt   DateTime? @map("disabled_at") @db.Timestamptz(6)

  user User @relation(fields: [userId], references: [id])

  @@index([userId])
  @@map("mfa_factors")
  @@schema("identity")
}

model RecoveryCode {
  id        String    @id @default(uuid(7)) @db.Uuid
  userId    String    @map("user_id") @db.Uuid
  codeHash  String    @map("code_hash")
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  usedAt    DateTime? @map("used_at") @db.Timestamptz(6)

  user User @relation(fields: [userId], references: [id])

  @@index([userId])
  @@map("recovery_codes")
  @@schema("identity")
}

model Session {
  id            String    @id @default(uuid(7)) @db.Uuid
  userId        String    @map("user_id") @db.Uuid
  audience      String
  membershipId  String?   @map("membership_id") @db.Uuid
  deviceLabel   String?   @map("device_label")
  /// web (refresh token in a cookie) or desktop (kept by the main process).
  client        String    @default("web")
  ip            String?   @db.Inet
  userAgent     String?   @map("user_agent")
  /// SHA-256 of the browser's or desktop's device id, to notice a new device.
  deviceHash    String?   @map("device_hash")
  /// Authentication methods of the sign-in: pwd, otp, recovery.
  amr           String[]  @default([])
  /// Last MFA check, for step-up on sensitive actions.
  mfaVerifiedAt DateTime? @map("mfa_verified_at") @db.Timestamptz(6)
  createdAt     DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  lastSeenAt    DateTime  @default(now()) @map("last_seen_at") @db.Timestamptz(6)
  /// Absolute end of the session (30 days at most).
  expiresAt     DateTime  @map("expires_at") @db.Timestamptz(6)
  revokedAt     DateTime? @map("revoked_at") @db.Timestamptz(6)
  revokeReason  String?   @map("revoke_reason")

  user          User           @relation(fields: [userId], references: [id])
  refreshTokens RefreshToken[]

  @@index([userId])
  @@map("sessions")
  @@schema("identity")
}

model RefreshToken {
  id        String    @id @default(uuid(7)) @db.Uuid
  sessionId String    @map("session_id") @db.Uuid
  familyId  String    @map("family_id") @db.Uuid
  tokenHash String    @unique @map("token_hash")
  issuedAt  DateTime  @default(now()) @map("issued_at") @db.Timestamptz(6)
  expiresAt DateTime  @map("expires_at") @db.Timestamptz(6)
  usedAt    DateTime? @map("used_at") @db.Timestamptz(6)
  revokedAt DateTime? @map("revoked_at") @db.Timestamptz(6)

  session Session @relation(fields: [sessionId], references: [id])

  @@index([familyId])
  @@map("refresh_tokens")
  @@schema("identity")
}

/// Tenant-owned: Row-Level Security applies. Before a tenant is known, the invitation is found
/// through identity.invitation_by_token_hash() (ADR 0006).
model Invitation {
  id           String    @id @default(uuid(7)) @db.Uuid
  tenantId     String    @map("tenant_id") @db.Uuid
  membershipId String    @map("membership_id") @db.Uuid
  email        String
  kind         String
  tokenHash    String    @unique @map("token_hash")
  expiresAt    DateTime  @map("expires_at") @db.Timestamptz(6)
  sentCount    Int       @default(0) @map("sent_count")
  acceptedAt   DateTime? @map("accepted_at") @db.Timestamptz(6)
  revokedAt    DateTime? @map("revoked_at") @db.Timestamptz(6)
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy    String?   @map("created_by") @db.Uuid

  membership Membership @relation(fields: [tenantId, membershipId], references: [tenantId, id], onDelete: Cascade)

  @@index([tenantId, membershipId])
  @@map("invitations")
  @@schema("identity")
}

model PasswordReset {
  id        String    @id @default(uuid(7)) @db.Uuid
  userId    String    @map("user_id") @db.Uuid
  /// reset (forgot password), lockout (the "this wasn't me" link) or setup (first password).
  kind      String    @default("reset")
  tokenHash String    @unique @map("token_hash")
  expiresAt DateTime  @map("expires_at") @db.Timestamptz(6)
  usedAt    DateTime? @map("used_at") @db.Timestamptz(6)
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)

  user User @relation(fields: [userId], references: [id])

  @@index([userId])
  @@map("password_resets")
  @@schema("identity")
}

/// A pending change of e-mail address, confirmed from a link sent to the new address.
model EmailChange {
  id                 String    @id @default(uuid(7)) @db.Uuid
  userId             String    @map("user_id") @db.Uuid
  newEmail           String    @map("new_email")
  newEmailNormalized String    @map("new_email_normalized")
  tokenHash          String    @unique @map("token_hash")
  expiresAt          DateTime  @map("expires_at") @db.Timestamptz(6)
  usedAt             DateTime? @map("used_at") @db.Timestamptz(6)
  createdAt          DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)

  user User @relation(fields: [userId], references: [id])

  @@index([userId])
  @@map("email_changes")
  @@schema("identity")
}

model LoginAttempt {
  id              String   @id @default(uuid(7)) @db.Uuid
  emailNormalized String   @map("email_normalized")
  ip              String?  @db.Inet
  at              DateTime @default(now()) @db.Timestamptz(6)
  success         Boolean
  reason          String?

  @@index([emailNormalized, at])
  @@map("login_attempts")
  @@schema("identity")
}

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 app (tenant data, \xA711.4; RLS on every table) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

model Membership {
  id                 String    @id @default(uuid(7)) @db.Uuid
  tenantId           String    @map("tenant_id") @db.Uuid
  /// Empty for device users (Part 04 \xA74.8.7).
  userId             String?   @map("user_id") @db.Uuid
  kind               String
  displayName        String    @map("display_name")
  status             String
  /// Same-tenant reference: composite FK written in SQL (migration tenant_safe_references), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  primaryBranchId    String?   @map("primary_branch_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration tenant_safe_references), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  departmentId       String?   @map("department_id") @db.Uuid
  /// The People module's employee record; its FK arrives with that table.
  employeeId         String?   @map("employee_id") @db.Uuid
  startsOn           DateTime? @map("starts_on") @db.Date
  endsOn             DateTime? @map("ends_on") @db.Date
  permissionsVersion Int       @default(1) @map("permissions_version")
  createdAt          DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy          String?   @map("created_by") @db.Uuid
  updatedAt          DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy          String?   @map("updated_by") @db.Uuid
  version            Int       @default(1)

  user        User?                 @relation(fields: [userId], references: [id], onDelete: Restrict)
  roles       MembershipRole[]
  exceptions  MembershipException[]
  teams       TeamMember[]
  invitations Invitation[]

  @@unique([tenantId, id])
  @@unique([tenantId, userId])
  @@index([userId])
  @@index([tenantId, primaryBranchId])
  @@index([tenantId, departmentId])
  @@map("memberships")
  @@schema("app")
}

model Role {
  id           String    @id @default(uuid(7)) @db.Uuid
  tenantId     String    @map("tenant_id") @db.Uuid
  key          String
  name         String
  description  String?
  origin       String
  templateKey  String?   @map("template_key")
  isCustomised Boolean   @default(false) @map("is_customised")
  isProtected  Boolean   @default(false) @map("is_protected")
  archivedAt   DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy    String?   @map("created_by") @db.Uuid
  updatedAt    DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy    String?   @map("updated_by") @db.Uuid
  version      Int       @default(1)

  grants  RoleGrant[]
  members MembershipRole[]

  @@unique([tenantId, id])
  @@unique([tenantId, key])
  @@map("roles")
  @@schema("app")
}

model RoleGrant {
  tenantId      String   @map("tenant_id") @db.Uuid
  roleId        String   @map("role_id") @db.Uuid
  permissionKey String   @map("permission_key")
  scopeType     String   @map("scope_type")
  /// For example { "max_discount_pct": 10 } (Part 04 \xA74.9.5).
  thresholds    Json     @default("{}")
  createdAt     DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy     String?  @map("created_by") @db.Uuid

  role Role @relation(fields: [tenantId, roleId], references: [tenantId, id])

  @@id([tenantId, roleId, permissionKey])
  @@map("role_grants")
  @@schema("app")
}

model MembershipRole {
  tenantId     String   @map("tenant_id") @db.Uuid
  membershipId String   @map("membership_id") @db.Uuid
  roleId       String   @map("role_id") @db.Uuid
  /// { "branch_ids": [...], "section_ids": [...], ... } (Part 11 \xA711.8).
  scopeValues  Json     @default("{}") @map("scope_values")
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy    String?  @map("created_by") @db.Uuid

  membership Membership @relation(fields: [tenantId, membershipId], references: [tenantId, id])
  role       Role       @relation(fields: [tenantId, roleId], references: [tenantId, id])

  @@id([tenantId, membershipId, roleId])
  @@map("membership_roles")
  @@schema("app")
}

model MembershipException {
  id            String   @id @default(uuid(7)) @db.Uuid
  tenantId      String   @map("tenant_id") @db.Uuid
  membershipId  String   @map("membership_id") @db.Uuid
  permissionKey String   @map("permission_key")
  effect        String
  scopeType     String?  @map("scope_type")
  scopeValues   Json     @default("{}") @map("scope_values")
  expiresAt     DateTime @map("expires_at") @db.Timestamptz(6)
  reason        String
  createdAt     DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy     String?  @map("created_by") @db.Uuid

  membership Membership @relation(fields: [tenantId, membershipId], references: [tenantId, id])

  @@index([tenantId, membershipId])
  @@map("membership_exceptions")
  @@schema("app")
}

model LegalEntity {
  id                   String    @id @default(uuid(7)) @db.Uuid
  tenantId             String    @map("tenant_id") @db.Uuid
  legalName            String    @map("legal_name")
  taxIds               Json      @default("{}") @map("tax_ids")
  baseCurrency         String    @map("base_currency") @db.Char(3)
  fiscalYearStartMonth Int       @default(7) @map("fiscal_year_start_month")
  address              Json      @default("{}")
  archivedAt           DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt            DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy            String?   @map("created_by") @db.Uuid
  updatedAt            DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy            String?   @map("updated_by") @db.Uuid
  version              Int       @default(1)

  branches Branch[]

  @@unique([tenantId, id])
  @@map("legal_entities")
  @@schema("app")
}

model Branch {
  id                  String    @id @default(uuid(7)) @db.Uuid
  tenantId            String    @map("tenant_id") @db.Uuid
  legalEntityId       String    @map("legal_entity_id") @db.Uuid
  name                String
  code                String
  type                String
  address             Json      @default("{}")
  phone               String?
  timeZone            String?   @map("time_zone")
  status              String    @default("active")
  /// Same-tenant reference: composite FK written in SQL (migration tenant_safe_references), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  managerMembershipId String?   @map("manager_membership_id") @db.Uuid
  archivedAt          DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt           DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy           String?   @map("created_by") @db.Uuid
  updatedAt           DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy           String?   @map("updated_by") @db.Uuid
  version             Int       @default(1)

  legalEntity LegalEntity @relation(fields: [tenantId, legalEntityId], references: [tenantId, id])

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@index([tenantId, managerMembershipId])
  @@map("branches")
  @@schema("app")
}

model Department {
  id               String    @id @default(uuid(7)) @db.Uuid
  tenantId         String    @map("tenant_id") @db.Uuid
  name             String
  code             String
  /// Same-tenant reference: composite FK written in SQL (migration tenant_safe_references), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  parentId         String?   @map("parent_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration tenant_safe_references), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  headMembershipId String?   @map("head_membership_id") @db.Uuid
  archivedAt       DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt        DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy        String?   @map("created_by") @db.Uuid
  updatedAt        DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy        String?   @map("updated_by") @db.Uuid
  version          Int       @default(1)

  budgetProposals   BudgetProposal[]
  annualBudgetLines AnnualBudgetLine[]

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@index([tenantId, parentId])
  @@index([tenantId, headMembershipId])
  @@map("departments")
  @@schema("app")
}

model Team {
  id               String    @id @default(uuid(7)) @db.Uuid
  tenantId         String    @map("tenant_id") @db.Uuid
  name             String
  /// Same-tenant reference: composite FK written in SQL (migration tenant_safe_references), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  leadMembershipId String?   @map("lead_membership_id") @db.Uuid
  archivedAt       DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt        DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy        String?   @map("created_by") @db.Uuid
  updatedAt        DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy        String?   @map("updated_by") @db.Uuid
  version          Int       @default(1)

  members TeamMember[]

  @@unique([tenantId, id])
  @@index([tenantId, leadMembershipId])
  @@map("teams")
  @@schema("app")
}

model TeamMember {
  tenantId     String   @map("tenant_id") @db.Uuid
  teamId       String   @map("team_id") @db.Uuid
  membershipId String   @map("membership_id") @db.Uuid
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamptz(6)

  team       Team       @relation(fields: [tenantId, teamId], references: [tenantId, id])
  membership Membership @relation(fields: [tenantId, membershipId], references: [tenantId, id])

  @@id([tenantId, teamId, membershipId])
  @@map("team_members")
  @@schema("app")
}

model Position {
  id                  String    @id @default(uuid(7)) @db.Uuid
  tenantId            String    @map("tenant_id") @db.Uuid
  title               String
  grade               String?
  /// Same-tenant reference: composite FK written in SQL (migration tenant_safe_references), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  departmentId        String?   @map("department_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration tenant_safe_references), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  reportsToPositionId String?   @map("reports_to_position_id") @db.Uuid
  archivedAt          DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt           DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy           String?   @map("created_by") @db.Uuid
  updatedAt           DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy           String?   @map("updated_by") @db.Uuid
  version             Int       @default(1)

  @@unique([tenantId, id])
  @@index([tenantId, departmentId])
  @@index([tenantId, reportsToPositionId])
  @@map("positions")
  @@schema("app")
}

/// Settings inheritance (Part 02 \xA72.13). scope_id is the tenant id for company-wide values.
model Setting {
  id        String   @id @default(uuid(7)) @db.Uuid
  tenantId  String   @map("tenant_id") @db.Uuid
  scopeType String   @map("scope_type")
  scopeId   String   @map("scope_id") @db.Uuid
  moduleKey String   @map("module_key")
  key       String
  value     Json
  updatedAt DateTime @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy String?  @map("updated_by") @db.Uuid
  version   Int      @default(1)

  @@unique([tenantId, scopeType, scopeId, moduleKey, key])
  @@map("settings")
  @@schema("app")
}

/// Append-only (Part 04 \xA74.19): UPDATE, DELETE and TRUNCATE are refused.
model AuditLog {
  id                String   @id @default(uuid(7)) @db.Uuid
  tenantId          String   @map("tenant_id") @db.Uuid
  at                DateTime @default(now()) @db.Timestamptz(6)
  actorMembershipId String?  @map("actor_membership_id") @db.Uuid
  actorStaffId      String?  @map("actor_staff_id") @db.Uuid
  supportGrantId    String?  @map("support_grant_id") @db.Uuid
  action            String
  recordType        String   @map("record_type")
  recordId          String?  @map("record_id")
  before            Json?
  after             Json?
  ip                String?  @db.Inet
  deviceId          String?  @map("device_id") @db.Uuid
  correlationId     String?  @map("correlation_id")

  @@index([tenantId, at])
  @@index([tenantId, recordType, recordId])
  @@map("audit_log")
  @@schema("app")
}

/// Domain events written in the same transaction as the change (Part 10 \xA710.9.1).
model OutboxEvent {
  id            String    @id @default(uuid(7)) @db.Uuid
  tenantId      String    @map("tenant_id") @db.Uuid
  type          String
  aggregateType String?   @map("aggregate_type")
  aggregateId   String?   @map("aggregate_id")
  payload       Json      @default("{}")
  occurredAt    DateTime  @default(now()) @map("occurred_at") @db.Timestamptz(6)
  dispatchedAt  DateTime? @map("dispatched_at") @db.Timestamptz(6)
  attempts      Int       @default(0)
  lastError     String?   @map("last_error")

  @@index([dispatchedAt, occurredAt])
  @@map("outbox")
  @@schema("app")
}

model ProcessedEvent {
  tenantId    String   @map("tenant_id") @db.Uuid
  consumer    String
  eventId     String   @map("event_id") @db.Uuid
  processedAt DateTime @default(now()) @map("processed_at") @db.Timestamptz(6)

  @@id([tenantId, consumer, eventId])
  @@map("processed_events")
  @@schema("app")
}

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 app: parties (core.parties, Part 06 \xA76.2.1, \xA711.5) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

/// One person or organization the company deals with; replaces the old build's Business Partners.
model Party {
  id                  String    @id @default(uuid(7)) @db.Uuid
  tenantId            String    @map("tenant_id") @db.Uuid
  /// The company's own reference, stored in capitals; unique per tenant when set.
  code                String?
  kind                String
  name                String
  otherName           String?   @map("other_name")
  status              String    @default("active")
  /// CNIC or registration number, sensitive (Part 04 \xA74.9.4): AES-256-GCM, never in clear (\xA711.1).
  nationalIdEncrypted Bytes?    @map("national_id_encrypted")
  /// Keyed hash of the national ID's letters and digits, for duplicate detection (\xA76.2.1).
  nationalIdHash      String?   @map("national_id_hash")
  ntn                 String?
  strn                String?
  email               String?
  phone               String?
  mobile              String?
  whatsapp            String?
  /// The last ten digits of every phone number of the party, for duplicate detection.
  phoneKeys           String[]  @default([]) @map("phone_keys")
  website             String?
  tags                String[]  @default([])
  /// Same-tenant reference: composite FK written in SQL (migration parties), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  ownerMembershipId   String?   @map("owner_membership_id") @db.Uuid
  notes               String?
  archivedAt          DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt           DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy           String?   @map("created_by") @db.Uuid
  updatedAt           DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy           String?   @map("updated_by") @db.Uuid
  version             Int       @default(1)

  roles           PartyRole[]
  contacts        PartyContact[]
  addresses       PartyAddress[]
  catalogNumbers  SupplierCatalogNumber[]
  specialPrices   SpecialPrice[]
  customerProfile CustomerProfile?
  supplierProfile SupplierProfile?

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@index([tenantId, name, id])
  @@index([tenantId, email])
  @@index([phoneKeys], type: Gin)
  @@index([tenantId, nationalIdHash])
  @@index([tenantId, ownerMembershipId])
  @@index([tenantId, createdBy])
  @@map("parties")
  @@schema("app")
}

/// The roles a party holds (customer, supplier; industry roles come with their packs).
model PartyRole {
  tenantId  String   @map("tenant_id") @db.Uuid
  partyId   String   @map("party_id") @db.Uuid
  role      String
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy String?  @map("created_by") @db.Uuid

  party Party @relation(fields: [tenantId, partyId], references: [tenantId, id], onDelete: Cascade)

  @@id([tenantId, partyId, role])
  @@index([tenantId, role])
  @@map("party_roles")
  @@schema("app")
}

/// Contact persons of an organization.
model PartyContact {
  id        String   @id @default(uuid(7)) @db.Uuid
  tenantId  String   @map("tenant_id") @db.Uuid
  partyId   String   @map("party_id") @db.Uuid
  name      String
  position  String?
  email     String?
  phone     String?
  mobile    String?
  isPrimary Boolean  @default(false) @map("is_primary")
  notes     String?
  sortOrder Int      @default(0) @map("sort_order")
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt DateTime @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)

  party Party @relation(fields: [tenantId, partyId], references: [tenantId, id], onDelete: Cascade)

  @@unique([tenantId, id])
  @@index([tenantId, partyId])
  @@map("party_contacts")
  @@schema("app")
}

/// Billing, shipping, office or home addresses of a party.
model PartyAddress {
  id         String   @id @default(uuid(7)) @db.Uuid
  tenantId   String   @map("tenant_id") @db.Uuid
  partyId    String   @map("party_id") @db.Uuid
  kind       String
  label      String?
  line1      String
  line2      String?
  city       String?
  region     String?
  postalCode String?  @map("postal_code")
  country    String   @db.Char(2)
  isDefault  Boolean  @default(false) @map("is_default")
  sortOrder  Int      @default(0) @map("sort_order")
  createdAt  DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt  DateTime @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)

  party Party @relation(fields: [tenantId, partyId], references: [tenantId, id], onDelete: Cascade)

  @@unique([tenantId, id])
  @@index([tenantId, partyId])
  @@map("party_addresses")
  @@schema("app")
}

/// The customer role's terms (\xA76.2.1). Kept when the role is removed, so adding it back restores them.
model CustomerProfile {
  id                   String   @id @default(uuid(7)) @db.Uuid
  tenantId             String   @map("tenant_id") @db.Uuid
  partyId              String   @map("party_id") @db.Uuid
  customerGroup        String?  @map("customer_group")
  currency             String?  @db.Char(3)
  paymentTermsDays     Int?     @map("payment_terms_days")
  creditLimit          Decimal? @map("credit_limit") @db.Decimal(19, 4)
  creditHold           Boolean  @default(false) @map("credit_hold")
  discountPct          Decimal? @map("discount_pct") @db.Decimal(7, 4)
  /// Same-tenant reference: composite FK written in SQL (migration parties), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  salesRepMembershipId String?  @map("sales_rep_membership_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration price_lists), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  priceListId          String?  @map("price_list_id") @db.Uuid
  createdAt            DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt            DateTime @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)

  party Party @relation(fields: [tenantId, partyId], references: [tenantId, id], onDelete: Cascade)

  @@unique([tenantId, id])
  @@unique([tenantId, partyId])
  @@index([tenantId, salesRepMembershipId])
  @@index([tenantId, priceListId])
  @@map("customer_profiles")
  @@schema("app")
}

/// The supplier role's terms (\xA76.2.1). Kept when the role is removed, so adding it back restores them.
model SupplierProfile {
  id                   String   @id @default(uuid(7)) @db.Uuid
  tenantId             String   @map("tenant_id") @db.Uuid
  partyId              String   @map("party_id") @db.Uuid
  supplierGroup        String?  @map("supplier_group")
  currency             String?  @db.Char(3)
  paymentTermsDays     Int?     @map("payment_terms_days")
  leadTimeDays         Int?     @map("lead_time_days")
  rating               Int?     @db.SmallInt
  withholdingProfile   String?  @map("withholding_profile")
  bankName             String?  @map("bank_name")
  bankAccountTitle     String?  @map("bank_account_title")
  /// Bank account number or IBAN, sensitive (Part 04 \xA74.9.4): AES-256-GCM, never in clear (\xA711.1).
  bankAccountEncrypted Bytes?   @map("bank_account_encrypted")
  createdAt            DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt            DateTime @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)

  party Party @relation(fields: [tenantId, partyId], references: [tenantId, id], onDelete: Cascade)

  @@unique([tenantId, id])
  @@unique([tenantId, partyId])
  @@map("supplier_profiles")
  @@schema("app")
}

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 app: budget setup (finance.budgets, Part 06 \xA76.3) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

/// Cost centres (core.org cost_centres), optionally under a department.
model CostCentre {
  id           String    @id @default(uuid(7)) @db.Uuid
  tenantId     String    @map("tenant_id") @db.Uuid
  code         String
  name         String
  /// Same-tenant reference: composite FK written in SQL (migration budget_setup_inventory), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  departmentId String?   @map("department_id") @db.Uuid
  archivedAt   DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy    String?   @map("created_by") @db.Uuid
  updatedAt    DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy    String?   @map("updated_by") @db.Uuid
  version      Int       @default(1)

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@index([tenantId, departmentId])
  @@map("cost_centres")
  @@schema("app")
}

/// What money is budgeted for: Salaries, Stationery, Equipment.
model BudgetHead {
  id          String    @id @default(uuid(7)) @db.Uuid
  tenantId    String    @map("tenant_id") @db.Uuid
  code        String
  name        String
  kind        String
  description String?
  archivedAt  DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt   DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy   String?   @map("created_by") @db.Uuid
  updatedAt   DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy   String?   @map("updated_by") @db.Uuid
  version     Int       @default(1)

  proposalLines BudgetProposalLine[]
  annualLines   AnnualBudgetLine[]
  scenarioLines BudgetScenarioLine[]

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@map("budget_heads")
  @@schema("app")
}

/// A department's budget proposal for one fiscal year: draft \u2192 submitted \u2192 approved, or returned.
model BudgetProposal {
  id             String    @id @default(uuid(7)) @db.Uuid
  tenantId       String    @map("tenant_id") @db.Uuid
  /// The calendar year the fiscal year starts in: 2026 = July 2026 \u2013 June 2027.
  fiscalYear     Int       @map("fiscal_year")
  departmentId   String    @map("department_id") @db.Uuid
  title          String?
  notes          String?
  status         String    @default("draft")
  total          Decimal   @default(0) @db.Decimal(19, 4)
  submittedAt    DateTime? @map("submitted_at") @db.Timestamptz(6)
  submittedBy    String?   @map("submitted_by") @db.Uuid
  decidedAt      DateTime? @map("decided_at") @db.Timestamptz(6)
  decidedBy      String?   @map("decided_by") @db.Uuid
  decisionRemark String?   @map("decision_remark")
  createdAt      DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy      String?   @map("created_by") @db.Uuid
  updatedAt      DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy      String?   @map("updated_by") @db.Uuid
  version        Int       @default(1)

  department  Department           @relation(fields: [tenantId, departmentId], references: [tenantId, id])
  lines       BudgetProposalLine[]
  annualLines AnnualBudgetLine[]

  @@unique([tenantId, id])
  @@unique([tenantId, fiscalYear, departmentId])
  @@index([tenantId, fiscalYear, status])
  @@map("budget_proposals")
  @@schema("app")
}

model BudgetProposalLine {
  id            String   @id @default(uuid(7)) @db.Uuid
  tenantId      String   @map("tenant_id") @db.Uuid
  proposalId    String   @map("proposal_id") @db.Uuid
  budgetHeadId  String   @map("budget_head_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration budget_setup_inventory), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  costCentreId  String?  @map("cost_centre_id") @db.Uuid
  amount        Decimal  @db.Decimal(19, 4)
  justification String?
  sortOrder     Int      @default(0) @map("sort_order")
  createdAt     DateTime @default(now()) @map("created_at") @db.Timestamptz(6)

  proposal   BudgetProposal @relation(fields: [tenantId, proposalId], references: [tenantId, id], onDelete: Cascade)
  budgetHead BudgetHead     @relation(fields: [tenantId, budgetHeadId], references: [tenantId, id])

  @@unique([tenantId, id])
  @@index([tenantId, proposalId])
  @@index([tenantId, budgetHeadId])
  @@index([tenantId, costCentreId])
  @@map("budget_proposal_lines")
  @@schema("app")
}

/// The company's budget for one fiscal year: draft \u2192 submitted \u2192 approved (then frozen).
model AnnualBudget {
  id          String    @id @default(uuid(7)) @db.Uuid
  tenantId    String    @map("tenant_id") @db.Uuid
  fiscalYear  Int       @map("fiscal_year")
  title       String?
  notes       String?
  status      String    @default("draft")
  total       Decimal   @default(0) @db.Decimal(19, 4)
  submittedAt DateTime? @map("submitted_at") @db.Timestamptz(6)
  submittedBy String?   @map("submitted_by") @db.Uuid
  approvedAt  DateTime? @map("approved_at") @db.Timestamptz(6)
  approvedBy  String?   @map("approved_by") @db.Uuid
  remark      String?
  createdAt   DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy   String?   @map("created_by") @db.Uuid
  updatedAt   DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy   String?   @map("updated_by") @db.Uuid
  version     Int       @default(1)

  lines AnnualBudgetLine[]

  @@unique([tenantId, id])
  @@unique([tenantId, fiscalYear])
  @@map("annual_budgets")
  @@schema("app")
}

/// The approved amounts, frozen when the annual budget is approved.
model AnnualBudgetLine {
  id             String  @id @default(uuid(7)) @db.Uuid
  tenantId       String  @map("tenant_id") @db.Uuid
  annualBudgetId String  @map("annual_budget_id") @db.Uuid
  proposalId     String  @map("proposal_id") @db.Uuid
  departmentId   String  @map("department_id") @db.Uuid
  budgetHeadId   String  @map("budget_head_id") @db.Uuid
  amount         Decimal @db.Decimal(19, 4)

  annualBudget AnnualBudget   @relation(fields: [tenantId, annualBudgetId], references: [tenantId, id], onDelete: Cascade)
  proposal     BudgetProposal @relation(fields: [tenantId, proposalId], references: [tenantId, id])
  department   Department     @relation(fields: [tenantId, departmentId], references: [tenantId, id])
  budgetHead   BudgetHead     @relation(fields: [tenantId, budgetHeadId], references: [tenantId, id])

  @@unique([tenantId, id])
  @@index([tenantId, annualBudgetId])
  @@index([tenantId, proposalId])
  @@index([tenantId, departmentId])
  @@index([tenantId, budgetHeadId])
  @@map("annual_budget_lines")
  @@schema("app")
}

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 app: inventory (inventory.stock, Part 06 \xA76.6) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

/// Spreads a yearly amount over the twelve months of the fiscal year (July first).
model BudgetDistributionMethod {
  id          String    @id @default(uuid(7)) @db.Uuid
  tenantId    String    @map("tenant_id") @db.Uuid
  code        String
  name        String
  /// Twelve percentages in fiscal order (July to June) that add up to 100.
  ratios      Decimal[] @db.Decimal(7, 4)
  description String?
  archivedAt  DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt   DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy   String?   @map("created_by") @db.Uuid
  updatedAt   DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy   String?   @map("updated_by") @db.Uuid
  version     Int       @default(1)

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@map("budget_distribution_methods")
  @@schema("app")
}

/// One version of a fiscal year's budget (main, optimistic, revised and so on).
model BudgetScenario {
  id         String    @id @default(uuid(7)) @db.Uuid
  tenantId   String    @map("tenant_id") @db.Uuid
  code       String
  name       String
  fiscalYear Int       @map("fiscal_year")
  /// Same-tenant reference: composite FK written in SQL (migration budget_scenarios_item_master), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  basedOnId  String?   @map("based_on_id") @db.Uuid
  /// Percentage of the scenario it was copied from (110 = 10% more).
  ratio      Decimal   @default(100) @db.Decimal(7, 4)
  isMain     Boolean   @default(false) @map("is_main")
  notes      String?
  total      Decimal   @default(0) @db.Decimal(19, 4)
  archivedAt DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt  DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy  String?   @map("created_by") @db.Uuid
  updatedAt  DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy  String?   @map("updated_by") @db.Uuid
  version    Int       @default(1)

  lines BudgetScenarioLine[]

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@index([tenantId, fiscalYear])
  @@index([tenantId, basedOnId])
  @@map("budget_scenarios")
  @@schema("app")
}

/// A scenario's yearly amount for a budget head (and department, cost centre), with its months.
model BudgetScenarioLine {
  id                   String    @id @default(uuid(7)) @db.Uuid
  tenantId             String    @map("tenant_id") @db.Uuid
  scenarioId           String    @map("scenario_id") @db.Uuid
  budgetHeadId         String    @map("budget_head_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration budget_scenarios_item_master), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  departmentId         String?   @map("department_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration budget_scenarios_item_master), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  costCentreId         String?   @map("cost_centre_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration budget_scenarios_item_master), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  distributionMethodId String?   @map("distribution_method_id") @db.Uuid
  amount               Decimal   @db.Decimal(19, 4)
  /// Twelve monthly amounts in fiscal order that add up to amount.
  months               Decimal[] @db.Decimal(19, 4)
  notes                String?
  sortOrder            Int       @default(0) @map("sort_order")

  scenario   BudgetScenario @relation(fields: [tenantId, scenarioId], references: [tenantId, id], onDelete: Cascade)
  budgetHead BudgetHead     @relation(fields: [tenantId, budgetHeadId], references: [tenantId, id])

  @@unique([tenantId, id])
  @@index([tenantId, scenarioId])
  @@index([tenantId, budgetHeadId])
  @@index([tenantId, departmentId])
  @@index([tenantId, costCentreId])
  @@index([tenantId, distributionMethodId])
  @@map("budget_scenario_lines")
  @@schema("app")
}

/// A price list (sales.pricing): own prices per item and unit, or derived from a base list.
model PriceList {
  id               String    @id @default(uuid(7)) @db.Uuid
  tenantId         String    @map("tenant_id") @db.Uuid
  code             String
  name             String
  currency         String    @default("PKR") @db.Char(3)
  /// Same-tenant reference: composite FK written in SQL (migration price_lists), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  basePriceListId  String?   @map("base_price_list_id") @db.Uuid
  /// Derived prices are the base list's times this, then rounded.
  factor           Decimal   @default(1) @db.Decimal(9, 4)
  /// none, or the multiple prices are rounded to: 0.01, 0.05 \u2026 100.
  rounding         String    @default("none")
  pricesIncludeTax Boolean   @default(false) @map("prices_include_tax")
  isDefault        Boolean   @default(false) @map("is_default")
  validFrom        DateTime? @map("valid_from") @db.Date
  validTo          DateTime? @map("valid_to") @db.Date
  description      String?
  archivedAt       DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt        DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy        String?   @map("created_by") @db.Uuid
  updatedAt        DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy        String?   @map("updated_by") @db.Uuid
  version          Int       @default(1)

  items PriceListItem[]

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@index([tenantId, basePriceListId])
  @@map("price_lists")
  @@schema("app")
}

/// A price of an item in a unit, from a quantity on and within dates if given.
model PriceListItem {
  id          String    @id @default(uuid(7)) @db.Uuid
  tenantId    String    @map("tenant_id") @db.Uuid
  priceListId String    @map("price_list_id") @db.Uuid
  itemId      String    @map("item_id") @db.Uuid
  unitId      String    @map("unit_id") @db.Uuid
  minQuantity Decimal   @default(1) @map("min_quantity") @db.Decimal(19, 4)
  price       Decimal   @db.Decimal(19, 4)
  validFrom   DateTime? @map("valid_from") @db.Date
  validTo     DateTime? @map("valid_to") @db.Date

  priceList PriceList @relation(fields: [tenantId, priceListId], references: [tenantId, id], onDelete: Cascade)
  item      Item      @relation(fields: [tenantId, itemId], references: [tenantId, id], onDelete: Cascade)
  unit      Unit      @relation(fields: [tenantId, unitId], references: [tenantId, id])

  @@unique([tenantId, id])
  @@index([tenantId, priceListId, itemId])
  @@index([tenantId, itemId])
  @@index([tenantId, unitId])
  @@map("price_list_items")
  @@schema("app")
}

/// A customer's own price for an item: a fixed price or a discount on its list price.
model SpecialPrice {
  id          String    @id @default(uuid(7)) @db.Uuid
  tenantId    String    @map("tenant_id") @db.Uuid
  partyId     String    @map("party_id") @db.Uuid
  itemId      String    @map("item_id") @db.Uuid
  unitId      String    @map("unit_id") @db.Uuid
  minQuantity Decimal   @default(1) @map("min_quantity") @db.Decimal(19, 4)
  price       Decimal?  @db.Decimal(19, 4)
  discountPct Decimal?  @map("discount_pct") @db.Decimal(7, 4)
  validFrom   DateTime? @map("valid_from") @db.Date
  validTo     DateTime? @map("valid_to") @db.Date

  party Party @relation(fields: [tenantId, partyId], references: [tenantId, id], onDelete: Cascade)
  item  Item  @relation(fields: [tenantId, itemId], references: [tenantId, id], onDelete: Cascade)
  unit  Unit  @relation(fields: [tenantId, unitId], references: [tenantId, id])

  @@unique([tenantId, id])
  @@index([tenantId, partyId, itemId])
  @@index([tenantId, itemId])
  @@index([tenantId, unitId])
  @@map("special_prices")
  @@schema("app")
}

model Unit {
  id         String    @id @default(uuid(7)) @db.Uuid
  tenantId   String    @map("tenant_id") @db.Uuid
  code       String
  name       String
  decimals   Int       @default(0)
  archivedAt DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt  DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy  String?   @map("created_by") @db.Uuid
  updatedAt  DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy  String?   @map("updated_by") @db.Uuid
  version    Int       @default(1)

  items         Item[]
  itemUnits     ItemUnit[]
  stockLines    StockDocumentLine[]
  prices        PriceListItem[]
  specialPrices SpecialPrice[]

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@map("units")
  @@schema("app")
}

model ItemCategory {
  id         String    @id @default(uuid(7)) @db.Uuid
  tenantId   String    @map("tenant_id") @db.Uuid
  code       String
  name       String
  /// Same-tenant reference: composite FK written in SQL (migration budget_setup_inventory), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  parentId   String?   @map("parent_id") @db.Uuid
  archivedAt DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt  DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy  String?   @map("created_by") @db.Uuid
  updatedAt  DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy  String?   @map("updated_by") @db.Uuid
  version    Int       @default(1)

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@index([tenantId, parentId])
  @@map("item_categories")
  @@schema("app")
}

model Item {
  id                  String    @id @default(uuid(7)) @db.Uuid
  tenantId            String    @map("tenant_id") @db.Uuid
  code                String
  name                String
  type                String
  /// Same-tenant reference: composite FK written in SQL (migration budget_setup_inventory), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  categoryId          String?   @map("category_id") @db.Uuid
  unitId              String    @map("unit_id") @db.Uuid
  otherName           String?   @map("other_name")
  /// active, or inactive: kept but not received or issued.
  status              String    @default("active")
  manufacturer        String?
  /// Same-tenant reference: composite FK written in SQL (migration budget_scenarios_item_master), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  purchaseUnitId      String?   @map("purchase_unit_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration budget_scenarios_item_master), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  salesUnitId         String?   @map("sales_unit_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration budget_scenarios_item_master), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  preferredSupplierId String?   @map("preferred_supplier_id") @db.Uuid
  /// Default purchase price per base unit (sensitive, inventory.costs.view).
  purchasePrice       Decimal?  @map("purchase_price") @db.Decimal(19, 4)
  /// Default selling price per base unit.
  salesPrice          Decimal?  @map("sales_price") @db.Decimal(19, 4)
  weightKg            Decimal?  @map("weight_kg") @db.Decimal(12, 4)
  description         String?
  reorderLevel        Decimal?  @map("reorder_level") @db.Decimal(19, 4)
  archivedAt          DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt           DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy           String?   @map("created_by") @db.Uuid
  updatedAt           DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy           String?   @map("updated_by") @db.Uuid
  version             Int       @default(1)

  unit            Unit                    @relation(fields: [tenantId, unitId], references: [tenantId, id])
  moves           StockMove[]
  balances        StockBalance[]
  units           ItemUnit[]
  barcodes        ItemBarcode[]
  warehouseLevels ItemWarehouse[]
  alternatives    ItemAlternative[]       @relation("ItemAlternatives")
  alternativeOf   ItemAlternative[]       @relation("AlternativeItem")
  catalogNumbers  SupplierCatalogNumber[]
  stockLines      StockDocumentLine[]
  prices          PriceListItem[]
  specialPrices   SpecialPrice[]

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@index([tenantId, name, id])
  @@index([tenantId, categoryId])
  @@index([tenantId, unitId])
  @@index([tenantId, purchaseUnitId])
  @@index([tenantId, salesUnitId])
  @@index([tenantId, preferredSupplierId])
  @@map("items")
  @@schema("app")
}

/// Another unit an item is counted in, as so many base units (a box of 12, a 25 kg bag).
model ItemUnit {
  tenantId String  @map("tenant_id") @db.Uuid
  itemId   String  @map("item_id") @db.Uuid
  unitId   String  @map("unit_id") @db.Uuid
  factor   Decimal @db.Decimal(19, 6)

  item Item @relation(fields: [tenantId, itemId], references: [tenantId, id], onDelete: Cascade)
  unit Unit @relation(fields: [tenantId, unitId], references: [tenantId, id])

  @@id([tenantId, itemId, unitId])
  @@index([tenantId, unitId])
  @@map("item_units")
  @@schema("app")
}

/// A barcode of an item, unique in the company; with a unit when it is printed on a pack.
model ItemBarcode {
  id       String  @id @default(uuid(7)) @db.Uuid
  tenantId String  @map("tenant_id") @db.Uuid
  itemId   String  @map("item_id") @db.Uuid
  barcode  String
  /// Same-tenant reference: composite FK written in SQL (migration budget_scenarios_item_master), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  unitId   String? @map("unit_id") @db.Uuid

  item Item @relation(fields: [tenantId, itemId], references: [tenantId, id], onDelete: Cascade)

  @@unique([tenantId, id])
  @@unique([tenantId, barcode])
  @@index([tenantId, itemId])
  @@index([tenantId, unitId])
  @@map("item_barcodes")
  @@schema("app")
}

/// Stock levels of an item in one warehouse (inventory.reorder): minimum, maximum, reorder point.
model ItemWarehouse {
  tenantId     String   @map("tenant_id") @db.Uuid
  itemId       String   @map("item_id") @db.Uuid
  warehouseId  String   @map("warehouse_id") @db.Uuid
  minQty       Decimal? @map("min_qty") @db.Decimal(19, 4)
  maxQty       Decimal? @map("max_qty") @db.Decimal(19, 4)
  reorderPoint Decimal? @map("reorder_point") @db.Decimal(19, 4)

  item      Item      @relation(fields: [tenantId, itemId], references: [tenantId, id], onDelete: Cascade)
  warehouse Warehouse @relation(fields: [tenantId, warehouseId], references: [tenantId, id])

  @@id([tenantId, itemId, warehouseId])
  @@index([tenantId, warehouseId])
  @@map("item_warehouses")
  @@schema("app")
}

/// An item that can stand in for another, with how well it matches.
model ItemAlternative {
  tenantId      String  @map("tenant_id") @db.Uuid
  itemId        String  @map("item_id") @db.Uuid
  alternativeId String  @map("alternative_id") @db.Uuid
  matchPct      Int     @default(100) @map("match_pct")
  remarks       String?

  item        Item @relation("ItemAlternatives", fields: [tenantId, itemId], references: [tenantId, id], onDelete: Cascade)
  alternative Item @relation("AlternativeItem", fields: [tenantId, alternativeId], references: [tenantId, id], onDelete: Cascade)

  @@id([tenantId, itemId, alternativeId])
  @@index([tenantId, alternativeId])
  @@map("item_alternatives")
  @@schema("app")
}

/// A supplier's own number for an item (business partner catalog number).
model SupplierCatalogNumber {
  id            String  @id @default(uuid(7)) @db.Uuid
  tenantId      String  @map("tenant_id") @db.Uuid
  supplierId    String  @map("supplier_id") @db.Uuid
  itemId        String  @map("item_id") @db.Uuid
  catalogNumber String  @map("catalog_number")
  description   String?

  supplier Party @relation(fields: [tenantId, supplierId], references: [tenantId, id], onDelete: Cascade)
  item     Item  @relation(fields: [tenantId, itemId], references: [tenantId, id], onDelete: Cascade)

  @@unique([tenantId, id])
  @@unique([tenantId, supplierId, itemId])
  @@unique([tenantId, supplierId, catalogNumber])
  @@index([tenantId, itemId])
  @@map("supplier_catalog_numbers")
  @@schema("app")
}

model Warehouse {
  id         String    @id @default(uuid(7)) @db.Uuid
  tenantId   String    @map("tenant_id") @db.Uuid
  code       String
  name       String
  type       String    @default("warehouse")
  /// Same-tenant reference: composite FK written in SQL (migration budget_setup_inventory), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  branchId   String?   @map("branch_id") @db.Uuid
  archivedAt DateTime? @map("archived_at") @db.Timestamptz(6)
  createdAt  DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy  String?   @map("created_by") @db.Uuid
  updatedAt  DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy  String?   @map("updated_by") @db.Uuid
  version    Int       @default(1)

  moves          StockMove[]
  balances       StockBalance[]
  itemLevels     ItemWarehouse[]
  stockDocuments StockDocument[]

  @@unique([tenantId, id])
  @@unique([tenantId, code])
  @@index([tenantId, branchId])
  @@map("warehouses")
  @@schema("app")
}

/// A numbered stock document: goods receipt, goods issue, transfer, adjustment or stock count.
model StockDocument {
  id             String    @id @default(uuid(7)) @db.Uuid
  tenantId       String    @map("tenant_id") @db.Uuid
  kind           String
  /// GR-000001, GI-\u2026, TR-\u2026, ADJ-\u2026, CNT-\u2026 (unique in the company).
  number         String
  status         String
  /// The warehouse it happens in; for transfers, where the stock leaves from.
  warehouseId    String    @map("warehouse_id") @db.Uuid
  /// Same-tenant reference: composite FK written in SQL (migration inventory_transactions), not a Prisma relation, because Prisma cannot model an optional reference whose key includes the required tenant_id.
  toWarehouseId  String?   @map("to_warehouse_id") @db.Uuid
  /// Adjustments: wastage, damage, expiry, theft, found, correction, other.
  reason         String?
  /// Counts: full or partial; blind hides what the system expects from counters.
  countScope     String?   @map("count_scope")
  blind          Boolean   @default(false)
  reference      String?
  note           String?
  /// Value at cost of what moved (or will move).
  value          Decimal   @default(0) @db.Decimal(19, 4)
  decisionRemark String?   @map("decision_remark")
  submittedAt    DateTime? @map("submitted_at") @db.Timestamptz(6)
  submittedBy    String?   @map("submitted_by") @db.Uuid
  approvedAt     DateTime? @map("approved_at") @db.Timestamptz(6)
  approvedBy     String?   @map("approved_by") @db.Uuid
  dispatchedAt   DateTime? @map("dispatched_at") @db.Timestamptz(6)
  dispatchedBy   String?   @map("dispatched_by") @db.Uuid
  receivedAt     DateTime? @map("received_at") @db.Timestamptz(6)
  receivedBy     String?   @map("received_by") @db.Uuid
  postedAt       DateTime? @map("posted_at") @db.Timestamptz(6)
  postedBy       String?   @map("posted_by") @db.Uuid
  createdAt      DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  createdBy      String?   @map("created_by") @db.Uuid
  updatedAt      DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)
  updatedBy      String?   @map("updated_by") @db.Uuid
  version        Int       @default(1)

  warehouse Warehouse           @relation(fields: [tenantId, warehouseId], references: [tenantId, id])
  lines     StockDocumentLine[]
  moves     StockMove[]

  @@unique([tenantId, id])
  @@unique([tenantId, number])
  @@index([tenantId, kind, status])
  @@index([tenantId, warehouseId])
  @@index([tenantId, toWarehouseId])
  @@map("stock_documents")
  @@schema("app")
}

/// A line of a stock document, entered in a unit of the item and kept in its base unit.
model StockDocumentLine {
  id               String   @id @default(uuid(7)) @db.Uuid
  tenantId         String   @map("tenant_id") @db.Uuid
  documentId       String   @map("document_id") @db.Uuid
  itemId           String   @map("item_id") @db.Uuid
  /// The unit the quantity was entered in, and how many base units one of it holds.
  unitId           String   @map("unit_id") @db.Uuid
  factor           Decimal  @default(1) @db.Decimal(19, 6)
  /// As entered: adjustments carry a sign.
  quantity         Decimal  @db.Decimal(19, 4)
  baseQuantity     Decimal  @map("base_quantity") @db.Decimal(19, 4)
  /// Cost per base unit: as received, or the average cost when it left.
  unitCost         Decimal? @map("unit_cost") @db.Decimal(19, 4)
  /// Transfers: what arrived, in base units.
  receivedQuantity Decimal? @map("received_quantity") @db.Decimal(19, 4)
  /// Counts: what the system expected when the count started, and what was counted (base units).
  expectedQuantity Decimal? @map("expected_quantity") @db.Decimal(19, 4)
  countedQuantity  Decimal? @map("counted_quantity") @db.Decimal(19, 4)
  note             String?
  sortOrder        Int      @default(0) @map("sort_order")

  document StockDocument @relation(fields: [tenantId, documentId], references: [tenantId, id], onDelete: Cascade)
  item     Item          @relation(fields: [tenantId, itemId], references: [tenantId, id])
  unit     Unit          @relation(fields: [tenantId, unitId], references: [tenantId, id])

  @@unique([tenantId, id])
  @@index([tenantId, documentId])
  @@index([tenantId, itemId])
  @@index([tenantId, unitId])
  @@map("stock_document_lines")
  @@schema("app")
}

/// The last number given per document series (GR, TR \u2026), taken one at a time.
model DocumentCounter {
  tenantId String @map("tenant_id") @db.Uuid
  series   String
  last     Int    @default(0)

  @@id([tenantId, series])
  @@map("document_counters")
  @@schema("app")
}

/// The stock ledger (append-only): one row per item and warehouse of a receipt or an issue.
model StockMove {
  id          String   @id @default(uuid(7)) @db.Uuid
  tenantId    String   @map("tenant_id") @db.Uuid
  /// The stock document the line belongs to (GR, GI, TR, ADJ, CNT).
  documentId  String   @map("document_id") @db.Uuid
  kind        String
  itemId      String   @map("item_id") @db.Uuid
  warehouseId String   @map("warehouse_id") @db.Uuid
  /// In base units: positive into the warehouse, negative out of it.
  quantity    Decimal  @db.Decimal(19, 4)
  unitCost    Decimal  @map("unit_cost") @db.Decimal(19, 4)
  reference   String?
  note        String?
  movedAt     DateTime @default(now()) @map("moved_at") @db.Timestamptz(6)
  createdBy   String?  @map("created_by") @db.Uuid

  item      Item          @relation(fields: [tenantId, itemId], references: [tenantId, id])
  warehouse Warehouse     @relation(fields: [tenantId, warehouseId], references: [tenantId, id])
  document  StockDocument @relation(fields: [tenantId, documentId], references: [tenantId, id])

  @@unique([tenantId, id])
  @@index([tenantId, itemId, movedAt])
  @@index([tenantId, warehouseId, movedAt])
  @@index([tenantId, documentId])
  @@map("stock_moves")
  @@schema("app")
}

/// Stock on hand per item and warehouse at weighted average cost; never below zero.
model StockBalance {
  tenantId    String   @map("tenant_id") @db.Uuid
  itemId      String   @map("item_id") @db.Uuid
  warehouseId String   @map("warehouse_id") @db.Uuid
  quantity    Decimal  @default(0) @db.Decimal(19, 4)
  averageCost Decimal  @default(0) @map("average_cost") @db.Decimal(19, 4)
  updatedAt   DateTime @default(now()) @updatedAt @map("updated_at") @db.Timestamptz(6)

  item      Item      @relation(fields: [tenantId, itemId], references: [tenantId, id])
  warehouse Warehouse @relation(fields: [tenantId, warehouseId], references: [tenantId, id])

  @@id([tenantId, itemId, warehouseId])
  @@index([tenantId, warehouseId])
  @@map("stock_balances")
  @@schema("app")
}

/// Installer state per module and tenant (Part 10 \xA710.8).
model TenantModuleState {
  tenantId  String    @map("tenant_id") @db.Uuid
  moduleKey String    @map("module_key")
  status    String
  version   String
  lastRunAt DateTime? @map("last_run_at") @db.Timestamptz(6)
  error     String?

  @@id([tenantId, moduleKey])
  @@map("tenant_module_state")
  @@schema("app")
}
`,
  "runtimeDataModel": {
    "models": {},
    "enums": {},
    "types": {}
  },
  "parameterizationSchema": {
    "strings": [],
    "graph": ""
  }
};
config.runtimeDataModel = JSON.parse('{"models":{"Tenant":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"code","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"displayName","kind":"scalar","type":"String","dbName":"display_name"},{"name":"legalName","kind":"scalar","type":"String","dbName":"legal_name"},{"name":"country","kind":"scalar","type":"String"},{"name":"baseCurrency","kind":"scalar","type":"String","dbName":"base_currency"},{"name":"timezone","kind":"scalar","type":"String"},{"name":"locale","kind":"scalar","type":"String"},{"name":"industryKey","kind":"scalar","type":"String","dbName":"industry_key"},{"name":"templateKey","kind":"scalar","type":"String","dbName":"template_key"},{"name":"templateVersion","kind":"scalar","type":"String","dbName":"template_version"},{"name":"status","kind":"scalar","type":"String"},{"name":"isolationModel","kind":"scalar","type":"String","dbName":"isolation_model"},{"name":"region","kind":"scalar","type":"String"},{"name":"databaseRef","kind":"scalar","type":"String","dbName":"database_ref"},{"name":"ownerUserId","kind":"scalar","type":"String","dbName":"owner_user_id"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"activatedAt","kind":"scalar","type":"DateTime","dbName":"activated_at"},{"name":"suspendedAt","kind":"scalar","type":"DateTime","dbName":"suspended_at"},{"name":"terminatedAt","kind":"scalar","type":"DateTime","dbName":"terminated_at"},{"name":"version","kind":"scalar","type":"Int"},{"name":"entitlementsVersion","kind":"scalar","type":"Int","dbName":"entitlements_version"},{"name":"domains","kind":"object","type":"TenantDomain","relationName":"TenantToTenantDomain"},{"name":"entitlements","kind":"object","type":"TenantEntitlement","relationName":"TenantToTenantEntitlement"},{"name":"limits","kind":"object","type":"TenantLimit","relationName":"TenantToTenantLimit"}],"dbName":"tenants","schema":"platform"},"TenantDomain":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"domain","kind":"scalar","type":"String"},{"name":"kind","kind":"scalar","type":"String"},{"name":"verifiedAt","kind":"scalar","type":"DateTime","dbName":"verified_at"},{"name":"certificateStatus","kind":"scalar","type":"String","dbName":"certificate_status"},{"name":"retiredAt","kind":"scalar","type":"DateTime","dbName":"retired_at"},{"name":"redirectsUntil","kind":"scalar","type":"DateTime","dbName":"redirects_until"},{"name":"reusableAfter","kind":"scalar","type":"DateTime","dbName":"reusable_after"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"tenant","kind":"object","type":"Tenant","relationName":"TenantToTenantDomain"}],"dbName":"tenant_domains","schema":"platform"},"CatalogueModule":{"fields":[{"name":"key","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"category","kind":"scalar","type":"String"},{"name":"groupName","kind":"scalar","type":"String","dbName":"group_name"},{"name":"status","kind":"scalar","type":"String"},{"name":"sortOrder","kind":"scalar","type":"Int","dbName":"sort_order"},{"name":"removedAt","kind":"scalar","type":"DateTime","dbName":"removed_at"},{"name":"syncedAt","kind":"scalar","type":"DateTime","dbName":"synced_at"},{"name":"displayName","kind":"scalar","type":"String","dbName":"display_name"},{"name":"description","kind":"scalar","type":"String"},{"name":"icon","kind":"scalar","type":"String"},{"name":"displayOrder","kind":"scalar","type":"Int","dbName":"display_order"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"features","kind":"object","type":"CatalogueFeature","relationName":"CatalogueFeatureToCatalogueModule"}],"dbName":"catalogue_modules","schema":"platform"},"CatalogueFeature":{"fields":[{"name":"key","kind":"scalar","type":"String"},{"name":"moduleKey","kind":"scalar","type":"String","dbName":"module_key"},{"name":"name","kind":"scalar","type":"String"},{"name":"release","kind":"scalar","type":"String"},{"name":"status","kind":"scalar","type":"String"},{"name":"alwaysOn","kind":"scalar","type":"Boolean","dbName":"always_on"},{"name":"requires","kind":"scalar","type":"String"},{"name":"requiresAnyOf","kind":"scalar","type":"String","dbName":"requires_any_of"},{"name":"recommends","kind":"scalar","type":"String"},{"name":"conflicts","kind":"scalar","type":"String"},{"name":"limits","kind":"scalar","type":"String"},{"name":"scopes","kind":"scalar","type":"String"},{"name":"menu","kind":"scalar","type":"Json"},{"name":"sortOrder","kind":"scalar","type":"Int","dbName":"sort_order"},{"name":"removedAt","kind":"scalar","type":"DateTime","dbName":"removed_at"},{"name":"syncedAt","kind":"scalar","type":"DateTime","dbName":"synced_at"},{"name":"displayName","kind":"scalar","type":"String","dbName":"display_name"},{"name":"description","kind":"scalar","type":"String"},{"name":"icon","kind":"scalar","type":"String"},{"name":"displayOrder","kind":"scalar","type":"Int","dbName":"display_order"},{"name":"countries","kind":"scalar","type":"String"},{"name":"statusOverride","kind":"scalar","type":"String","dbName":"status_override"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"module","kind":"object","type":"CatalogueModule","relationName":"CatalogueFeatureToCatalogueModule"}],"dbName":"catalogue_features","schema":"platform"},"CataloguePermission":{"fields":[{"name":"key","kind":"scalar","type":"String"},{"name":"moduleKey","kind":"scalar","type":"String","dbName":"module_key"},{"name":"resource","kind":"scalar","type":"String"},{"name":"action","kind":"scalar","type":"String"},{"name":"featureKeys","kind":"scalar","type":"String","dbName":"feature_keys"},{"name":"sensitive","kind":"scalar","type":"Boolean"},{"name":"removedAt","kind":"scalar","type":"DateTime","dbName":"removed_at"},{"name":"syncedAt","kind":"scalar","type":"DateTime","dbName":"synced_at"}],"dbName":"catalogue_permissions","schema":"platform"},"Plan":{"fields":[{"name":"key","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"tier","kind":"scalar","type":"Int"},{"name":"limits","kind":"scalar","type":"Json"},{"name":"featureKeys","kind":"scalar","type":"String","dbName":"feature_keys"},{"name":"prices","kind":"scalar","type":"Json"},{"name":"visibility","kind":"scalar","type":"String"},{"name":"effectiveFrom","kind":"scalar","type":"DateTime","dbName":"effective_from"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"version","kind":"scalar","type":"Int"}],"dbName":"plans","schema":"platform"},"Addon":{"fields":[{"name":"key","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"limits","kind":"scalar","type":"Json"},{"name":"featureKeys","kind":"scalar","type":"String","dbName":"feature_keys"},{"name":"prices","kind":"scalar","type":"Json"},{"name":"visibility","kind":"scalar","type":"String"},{"name":"effectiveFrom","kind":"scalar","type":"DateTime","dbName":"effective_from"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"version","kind":"scalar","type":"Int"}],"dbName":"addons","schema":"platform"},"IndustryTemplate":{"fields":[{"name":"key","kind":"scalar","type":"String"},{"name":"version","kind":"scalar","type":"String"},{"name":"status","kind":"scalar","type":"String"},{"name":"definition","kind":"scalar","type":"Json"},{"name":"publishedAt","kind":"scalar","type":"DateTime","dbName":"published_at"},{"name":"publishedBy","kind":"scalar","type":"String","dbName":"published_by"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"revision","kind":"scalar","type":"Int"}],"dbName":"industry_templates","schema":"platform"},"CountryPack":{"fields":[{"name":"country","kind":"scalar","type":"String"},{"name":"version","kind":"scalar","type":"String"},{"name":"status","kind":"scalar","type":"String"},{"name":"effectiveFrom","kind":"scalar","type":"DateTime","dbName":"effective_from"},{"name":"data","kind":"scalar","type":"Json"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"publishedAt","kind":"scalar","type":"DateTime","dbName":"published_at"},{"name":"publishedBy","kind":"scalar","type":"String","dbName":"published_by"},{"name":"revision","kind":"scalar","type":"Int"}],"dbName":"country_packs","schema":"platform"},"StaffApproval":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"action","kind":"scalar","type":"String"},{"name":"targetType","kind":"scalar","type":"String","dbName":"target_type"},{"name":"targetId","kind":"scalar","type":"String","dbName":"target_id"},{"name":"payload","kind":"scalar","type":"Json"},{"name":"reason","kind":"scalar","type":"String"},{"name":"status","kind":"scalar","type":"String"},{"name":"requestedBy","kind":"scalar","type":"String","dbName":"requested_by"},{"name":"requestedAt","kind":"scalar","type":"DateTime","dbName":"requested_at"},{"name":"expiresAt","kind":"scalar","type":"DateTime","dbName":"expires_at"},{"name":"decidedBy","kind":"scalar","type":"String","dbName":"decided_by"},{"name":"decidedAt","kind":"scalar","type":"DateTime","dbName":"decided_at"},{"name":"decisionNote","kind":"scalar","type":"String","dbName":"decision_note"},{"name":"executedAt","kind":"scalar","type":"DateTime","dbName":"executed_at"},{"name":"result","kind":"scalar","type":"Json"},{"name":"requester","kind":"object","type":"StaffUser","relationName":"ApprovalRequester"},{"name":"decider","kind":"object","type":"StaffUser","relationName":"ApprovalDecider"}],"dbName":"staff_approvals","schema":"platform"},"TenantEntitlement":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"featureKey","kind":"scalar","type":"String","dbName":"feature_key"},{"name":"state","kind":"scalar","type":"String"},{"name":"source","kind":"scalar","type":"String"},{"name":"limits","kind":"scalar","type":"Json"},{"name":"validFrom","kind":"scalar","type":"DateTime","dbName":"valid_from"},{"name":"validTo","kind":"scalar","type":"DateTime","dbName":"valid_to"},{"name":"reason","kind":"scalar","type":"String"},{"name":"changedBy","kind":"scalar","type":"String","dbName":"changed_by"},{"name":"changedAt","kind":"scalar","type":"DateTime","dbName":"changed_at"},{"name":"tenant","kind":"object","type":"Tenant","relationName":"TenantToTenantEntitlement"}],"dbName":"tenant_entitlements","schema":"platform"},"TenantLimit":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"limitKey","kind":"scalar","type":"String","dbName":"limit_key"},{"name":"value","kind":"scalar","type":"BigInt"},{"name":"source","kind":"scalar","type":"String"},{"name":"validTo","kind":"scalar","type":"DateTime","dbName":"valid_to"},{"name":"reason","kind":"scalar","type":"String"},{"name":"changedBy","kind":"scalar","type":"String","dbName":"changed_by"},{"name":"changedAt","kind":"scalar","type":"DateTime","dbName":"changed_at"},{"name":"tenant","kind":"object","type":"Tenant","relationName":"TenantToTenantLimit"}],"dbName":"tenant_limits","schema":"platform"},"EntitlementChangeSet":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"items","kind":"scalar","type":"Json"},{"name":"mode","kind":"scalar","type":"String"},{"name":"effectiveAt","kind":"scalar","type":"DateTime","dbName":"effective_at"},{"name":"reason","kind":"scalar","type":"String"},{"name":"requestedBy","kind":"scalar","type":"String","dbName":"requested_by"},{"name":"approvedBy","kind":"scalar","type":"String","dbName":"approved_by"},{"name":"appliedAt","kind":"scalar","type":"DateTime","dbName":"applied_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"}],"dbName":"entitlement_change_sets","schema":"platform"},"StaffUser":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"emailNormalized","kind":"scalar","type":"String","dbName":"email_normalized"},{"name":"name","kind":"scalar","type":"String"},{"name":"status","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"lastSignInAt","kind":"scalar","type":"DateTime","dbName":"last_sign_in_at"},{"name":"version","kind":"scalar","type":"Int"},{"name":"roles","kind":"object","type":"StaffRoleAssignment","relationName":"StaffRoleAssignmentToStaffUser"},{"name":"credentials","kind":"object","type":"StaffCredential","relationName":"StaffCredentialToStaffUser"},{"name":"mfaFactors","kind":"object","type":"StaffMfaFactor","relationName":"StaffMfaFactorToStaffUser"},{"name":"recoveryCodes","kind":"object","type":"StaffRecoveryCode","relationName":"StaffRecoveryCodeToStaffUser"},{"name":"sessions","kind":"object","type":"StaffSession","relationName":"StaffSessionToStaffUser"},{"name":"setupTokens","kind":"object","type":"StaffSetupToken","relationName":"StaffSetupTokenToStaffUser"},{"name":"requested","kind":"object","type":"StaffApproval","relationName":"ApprovalRequester"},{"name":"decided","kind":"object","type":"StaffApproval","relationName":"ApprovalDecider"}],"dbName":"staff_users","schema":"platform"},"StaffRole":{"fields":[{"name":"key","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"assignments","kind":"object","type":"StaffRoleAssignment","relationName":"StaffRoleToStaffRoleAssignment"}],"dbName":"staff_roles","schema":"platform"},"StaffRoleAssignment":{"fields":[{"name":"staffUserId","kind":"scalar","type":"String","dbName":"staff_user_id"},{"name":"roleKey","kind":"scalar","type":"String","dbName":"role_key"},{"name":"assignedBy","kind":"scalar","type":"String","dbName":"assigned_by"},{"name":"assignedAt","kind":"scalar","type":"DateTime","dbName":"assigned_at"},{"name":"staffUser","kind":"object","type":"StaffUser","relationName":"StaffRoleAssignmentToStaffUser"},{"name":"role","kind":"object","type":"StaffRole","relationName":"StaffRoleToStaffRoleAssignment"}],"dbName":"staff_role_assignments","schema":"platform"},"PlatformAuditLog":{"fields":[{"name":"seq","kind":"scalar","type":"BigInt"},{"name":"id","kind":"scalar","type":"String"},{"name":"at","kind":"scalar","type":"DateTime"},{"name":"actorStaffId","kind":"scalar","type":"String","dbName":"actor_staff_id"},{"name":"action","kind":"scalar","type":"String"},{"name":"targetTenantId","kind":"scalar","type":"String","dbName":"target_tenant_id"},{"name":"targetType","kind":"scalar","type":"String","dbName":"target_type"},{"name":"targetId","kind":"scalar","type":"String","dbName":"target_id"},{"name":"before","kind":"scalar","type":"Json"},{"name":"after","kind":"scalar","type":"Json"},{"name":"reason","kind":"scalar","type":"String"},{"name":"correlationId","kind":"scalar","type":"String","dbName":"correlation_id"},{"name":"result","kind":"scalar","type":"String"},{"name":"prevHash","kind":"scalar","type":"Bytes","dbName":"prev_hash"},{"name":"hash","kind":"scalar","type":"Bytes"}],"dbName":"platform_audit_log","schema":"platform"},"StaffCredential":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"staff_user_id"},{"name":"kind","kind":"scalar","type":"String"},{"name":"hash","kind":"scalar","type":"String"},{"name":"algorithm","kind":"scalar","type":"String"},{"name":"params","kind":"scalar","type":"Json"},{"name":"singleFactorOk","kind":"scalar","type":"Boolean","dbName":"single_factor_ok"},{"name":"changedAt","kind":"scalar","type":"DateTime","dbName":"changed_at"},{"name":"user","kind":"object","type":"StaffUser","relationName":"StaffCredentialToStaffUser"}],"dbName":"staff_credentials","schema":"platform"},"StaffMfaFactor":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"staff_user_id"},{"name":"kind","kind":"scalar","type":"String"},{"name":"secret","kind":"scalar","type":"Bytes"},{"name":"publicKey","kind":"scalar","type":"Bytes","dbName":"public_key"},{"name":"label","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"lastUsedAt","kind":"scalar","type":"DateTime","dbName":"last_used_at"},{"name":"confirmedAt","kind":"scalar","type":"DateTime","dbName":"confirmed_at"},{"name":"lastUsedStep","kind":"scalar","type":"BigInt","dbName":"last_used_step"},{"name":"disabledAt","kind":"scalar","type":"DateTime","dbName":"disabled_at"},{"name":"user","kind":"object","type":"StaffUser","relationName":"StaffMfaFactorToStaffUser"}],"dbName":"staff_mfa_factors","schema":"platform"},"StaffRecoveryCode":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"staff_user_id"},{"name":"codeHash","kind":"scalar","type":"String","dbName":"code_hash"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"usedAt","kind":"scalar","type":"DateTime","dbName":"used_at"},{"name":"user","kind":"object","type":"StaffUser","relationName":"StaffRecoveryCodeToStaffUser"}],"dbName":"staff_recovery_codes","schema":"platform"},"StaffSession":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"staff_user_id"},{"name":"client","kind":"scalar","type":"String"},{"name":"ip","kind":"scalar","type":"String"},{"name":"userAgent","kind":"scalar","type":"String","dbName":"user_agent"},{"name":"deviceHash","kind":"scalar","type":"String","dbName":"device_hash"},{"name":"amr","kind":"scalar","type":"String"},{"name":"mfaVerifiedAt","kind":"scalar","type":"DateTime","dbName":"mfa_verified_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"lastSeenAt","kind":"scalar","type":"DateTime","dbName":"last_seen_at"},{"name":"expiresAt","kind":"scalar","type":"DateTime","dbName":"expires_at"},{"name":"revokedAt","kind":"scalar","type":"DateTime","dbName":"revoked_at"},{"name":"revokeReason","kind":"scalar","type":"String","dbName":"revoke_reason"},{"name":"user","kind":"object","type":"StaffUser","relationName":"StaffSessionToStaffUser"},{"name":"refreshTokens","kind":"object","type":"StaffRefreshToken","relationName":"StaffRefreshTokenToStaffSession"}],"dbName":"staff_sessions","schema":"platform"},"StaffRefreshToken":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"sessionId","kind":"scalar","type":"String","dbName":"session_id"},{"name":"familyId","kind":"scalar","type":"String","dbName":"family_id"},{"name":"tokenHash","kind":"scalar","type":"String","dbName":"token_hash"},{"name":"issuedAt","kind":"scalar","type":"DateTime","dbName":"issued_at"},{"name":"expiresAt","kind":"scalar","type":"DateTime","dbName":"expires_at"},{"name":"usedAt","kind":"scalar","type":"DateTime","dbName":"used_at"},{"name":"revokedAt","kind":"scalar","type":"DateTime","dbName":"revoked_at"},{"name":"session","kind":"object","type":"StaffSession","relationName":"StaffRefreshTokenToStaffSession"}],"dbName":"staff_refresh_tokens","schema":"platform"},"StaffSetupToken":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"staff_user_id"},{"name":"kind","kind":"scalar","type":"String"},{"name":"tokenHash","kind":"scalar","type":"String","dbName":"token_hash"},{"name":"expiresAt","kind":"scalar","type":"DateTime","dbName":"expires_at"},{"name":"usedAt","kind":"scalar","type":"DateTime","dbName":"used_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"user","kind":"object","type":"StaffUser","relationName":"StaffSetupTokenToStaffUser"}],"dbName":"staff_setup_tokens","schema":"platform"},"StaffLoginAttempt":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"emailNormalized","kind":"scalar","type":"String","dbName":"email_normalized"},{"name":"ip","kind":"scalar","type":"String"},{"name":"at","kind":"scalar","type":"DateTime"},{"name":"success","kind":"scalar","type":"Boolean"},{"name":"reason","kind":"scalar","type":"String"}],"dbName":"staff_login_attempts","schema":"platform"},"FeatureFlag":{"fields":[{"name":"key","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"enabled","kind":"scalar","type":"Boolean"},{"name":"rules","kind":"scalar","type":"Json"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"}],"dbName":"feature_flags","schema":"platform"},"User":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"emailNormalized","kind":"scalar","type":"String","dbName":"email_normalized"},{"name":"accountKind","kind":"scalar","type":"String","dbName":"account_kind"},{"name":"name","kind":"scalar","type":"String"},{"name":"locale","kind":"scalar","type":"String"},{"name":"status","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"lastSignInAt","kind":"scalar","type":"DateTime","dbName":"last_sign_in_at"},{"name":"version","kind":"scalar","type":"Int"},{"name":"credentials","kind":"object","type":"Credential","relationName":"CredentialToUser"},{"name":"mfaFactors","kind":"object","type":"MfaFactor","relationName":"MfaFactorToUser"},{"name":"recoveryCodes","kind":"object","type":"RecoveryCode","relationName":"RecoveryCodeToUser"},{"name":"sessions","kind":"object","type":"Session","relationName":"SessionToUser"},{"name":"passwordResets","kind":"object","type":"PasswordReset","relationName":"PasswordResetToUser"},{"name":"emailChanges","kind":"object","type":"EmailChange","relationName":"EmailChangeToUser"},{"name":"memberships","kind":"object","type":"Membership","relationName":"MembershipToUser"}],"dbName":"users","schema":"identity"},"Credential":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"user_id"},{"name":"kind","kind":"scalar","type":"String"},{"name":"hash","kind":"scalar","type":"String"},{"name":"algorithm","kind":"scalar","type":"String"},{"name":"params","kind":"scalar","type":"Json"},{"name":"singleFactorOk","kind":"scalar","type":"Boolean","dbName":"single_factor_ok"},{"name":"changedAt","kind":"scalar","type":"DateTime","dbName":"changed_at"},{"name":"user","kind":"object","type":"User","relationName":"CredentialToUser"}],"dbName":"credentials","schema":"identity"},"MfaFactor":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"user_id"},{"name":"kind","kind":"scalar","type":"String"},{"name":"secret","kind":"scalar","type":"Bytes"},{"name":"publicKey","kind":"scalar","type":"Bytes","dbName":"public_key"},{"name":"label","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"lastUsedAt","kind":"scalar","type":"DateTime","dbName":"last_used_at"},{"name":"confirmedAt","kind":"scalar","type":"DateTime","dbName":"confirmed_at"},{"name":"lastUsedStep","kind":"scalar","type":"BigInt","dbName":"last_used_step"},{"name":"disabledAt","kind":"scalar","type":"DateTime","dbName":"disabled_at"},{"name":"user","kind":"object","type":"User","relationName":"MfaFactorToUser"}],"dbName":"mfa_factors","schema":"identity"},"RecoveryCode":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"user_id"},{"name":"codeHash","kind":"scalar","type":"String","dbName":"code_hash"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"usedAt","kind":"scalar","type":"DateTime","dbName":"used_at"},{"name":"user","kind":"object","type":"User","relationName":"RecoveryCodeToUser"}],"dbName":"recovery_codes","schema":"identity"},"Session":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"user_id"},{"name":"audience","kind":"scalar","type":"String"},{"name":"membershipId","kind":"scalar","type":"String","dbName":"membership_id"},{"name":"deviceLabel","kind":"scalar","type":"String","dbName":"device_label"},{"name":"client","kind":"scalar","type":"String"},{"name":"ip","kind":"scalar","type":"String"},{"name":"userAgent","kind":"scalar","type":"String","dbName":"user_agent"},{"name":"deviceHash","kind":"scalar","type":"String","dbName":"device_hash"},{"name":"amr","kind":"scalar","type":"String"},{"name":"mfaVerifiedAt","kind":"scalar","type":"DateTime","dbName":"mfa_verified_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"lastSeenAt","kind":"scalar","type":"DateTime","dbName":"last_seen_at"},{"name":"expiresAt","kind":"scalar","type":"DateTime","dbName":"expires_at"},{"name":"revokedAt","kind":"scalar","type":"DateTime","dbName":"revoked_at"},{"name":"revokeReason","kind":"scalar","type":"String","dbName":"revoke_reason"},{"name":"user","kind":"object","type":"User","relationName":"SessionToUser"},{"name":"refreshTokens","kind":"object","type":"RefreshToken","relationName":"RefreshTokenToSession"}],"dbName":"sessions","schema":"identity"},"RefreshToken":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"sessionId","kind":"scalar","type":"String","dbName":"session_id"},{"name":"familyId","kind":"scalar","type":"String","dbName":"family_id"},{"name":"tokenHash","kind":"scalar","type":"String","dbName":"token_hash"},{"name":"issuedAt","kind":"scalar","type":"DateTime","dbName":"issued_at"},{"name":"expiresAt","kind":"scalar","type":"DateTime","dbName":"expires_at"},{"name":"usedAt","kind":"scalar","type":"DateTime","dbName":"used_at"},{"name":"revokedAt","kind":"scalar","type":"DateTime","dbName":"revoked_at"},{"name":"session","kind":"object","type":"Session","relationName":"RefreshTokenToSession"}],"dbName":"refresh_tokens","schema":"identity"},"Invitation":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"membershipId","kind":"scalar","type":"String","dbName":"membership_id"},{"name":"email","kind":"scalar","type":"String"},{"name":"kind","kind":"scalar","type":"String"},{"name":"tokenHash","kind":"scalar","type":"String","dbName":"token_hash"},{"name":"expiresAt","kind":"scalar","type":"DateTime","dbName":"expires_at"},{"name":"sentCount","kind":"scalar","type":"Int","dbName":"sent_count"},{"name":"acceptedAt","kind":"scalar","type":"DateTime","dbName":"accepted_at"},{"name":"revokedAt","kind":"scalar","type":"DateTime","dbName":"revoked_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"membership","kind":"object","type":"Membership","relationName":"InvitationToMembership"}],"dbName":"invitations","schema":"identity"},"PasswordReset":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"user_id"},{"name":"kind","kind":"scalar","type":"String"},{"name":"tokenHash","kind":"scalar","type":"String","dbName":"token_hash"},{"name":"expiresAt","kind":"scalar","type":"DateTime","dbName":"expires_at"},{"name":"usedAt","kind":"scalar","type":"DateTime","dbName":"used_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"user","kind":"object","type":"User","relationName":"PasswordResetToUser"}],"dbName":"password_resets","schema":"identity"},"EmailChange":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String","dbName":"user_id"},{"name":"newEmail","kind":"scalar","type":"String","dbName":"new_email"},{"name":"newEmailNormalized","kind":"scalar","type":"String","dbName":"new_email_normalized"},{"name":"tokenHash","kind":"scalar","type":"String","dbName":"token_hash"},{"name":"expiresAt","kind":"scalar","type":"DateTime","dbName":"expires_at"},{"name":"usedAt","kind":"scalar","type":"DateTime","dbName":"used_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"user","kind":"object","type":"User","relationName":"EmailChangeToUser"}],"dbName":"email_changes","schema":"identity"},"LoginAttempt":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"emailNormalized","kind":"scalar","type":"String","dbName":"email_normalized"},{"name":"ip","kind":"scalar","type":"String"},{"name":"at","kind":"scalar","type":"DateTime"},{"name":"success","kind":"scalar","type":"Boolean"},{"name":"reason","kind":"scalar","type":"String"}],"dbName":"login_attempts","schema":"identity"},"Membership":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"userId","kind":"scalar","type":"String","dbName":"user_id"},{"name":"kind","kind":"scalar","type":"String"},{"name":"displayName","kind":"scalar","type":"String","dbName":"display_name"},{"name":"status","kind":"scalar","type":"String"},{"name":"primaryBranchId","kind":"scalar","type":"String","dbName":"primary_branch_id"},{"name":"departmentId","kind":"scalar","type":"String","dbName":"department_id"},{"name":"employeeId","kind":"scalar","type":"String","dbName":"employee_id"},{"name":"startsOn","kind":"scalar","type":"DateTime","dbName":"starts_on"},{"name":"endsOn","kind":"scalar","type":"DateTime","dbName":"ends_on"},{"name":"permissionsVersion","kind":"scalar","type":"Int","dbName":"permissions_version"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"user","kind":"object","type":"User","relationName":"MembershipToUser"},{"name":"roles","kind":"object","type":"MembershipRole","relationName":"MembershipToMembershipRole"},{"name":"exceptions","kind":"object","type":"MembershipException","relationName":"MembershipToMembershipException"},{"name":"teams","kind":"object","type":"TeamMember","relationName":"MembershipToTeamMember"},{"name":"invitations","kind":"object","type":"Invitation","relationName":"InvitationToMembership"}],"dbName":"memberships","schema":"app"},"Role":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"key","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"origin","kind":"scalar","type":"String"},{"name":"templateKey","kind":"scalar","type":"String","dbName":"template_key"},{"name":"isCustomised","kind":"scalar","type":"Boolean","dbName":"is_customised"},{"name":"isProtected","kind":"scalar","type":"Boolean","dbName":"is_protected"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"grants","kind":"object","type":"RoleGrant","relationName":"RoleToRoleGrant"},{"name":"members","kind":"object","type":"MembershipRole","relationName":"MembershipRoleToRole"}],"dbName":"roles","schema":"app"},"RoleGrant":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"roleId","kind":"scalar","type":"String","dbName":"role_id"},{"name":"permissionKey","kind":"scalar","type":"String","dbName":"permission_key"},{"name":"scopeType","kind":"scalar","type":"String","dbName":"scope_type"},{"name":"thresholds","kind":"scalar","type":"Json"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"role","kind":"object","type":"Role","relationName":"RoleToRoleGrant"}],"dbName":"role_grants","schema":"app"},"MembershipRole":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"membershipId","kind":"scalar","type":"String","dbName":"membership_id"},{"name":"roleId","kind":"scalar","type":"String","dbName":"role_id"},{"name":"scopeValues","kind":"scalar","type":"Json","dbName":"scope_values"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"membership","kind":"object","type":"Membership","relationName":"MembershipToMembershipRole"},{"name":"role","kind":"object","type":"Role","relationName":"MembershipRoleToRole"}],"dbName":"membership_roles","schema":"app"},"MembershipException":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"membershipId","kind":"scalar","type":"String","dbName":"membership_id"},{"name":"permissionKey","kind":"scalar","type":"String","dbName":"permission_key"},{"name":"effect","kind":"scalar","type":"String"},{"name":"scopeType","kind":"scalar","type":"String","dbName":"scope_type"},{"name":"scopeValues","kind":"scalar","type":"Json","dbName":"scope_values"},{"name":"expiresAt","kind":"scalar","type":"DateTime","dbName":"expires_at"},{"name":"reason","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"membership","kind":"object","type":"Membership","relationName":"MembershipToMembershipException"}],"dbName":"membership_exceptions","schema":"app"},"LegalEntity":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"legalName","kind":"scalar","type":"String","dbName":"legal_name"},{"name":"taxIds","kind":"scalar","type":"Json","dbName":"tax_ids"},{"name":"baseCurrency","kind":"scalar","type":"String","dbName":"base_currency"},{"name":"fiscalYearStartMonth","kind":"scalar","type":"Int","dbName":"fiscal_year_start_month"},{"name":"address","kind":"scalar","type":"Json"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"branches","kind":"object","type":"Branch","relationName":"BranchToLegalEntity"}],"dbName":"legal_entities","schema":"app"},"Branch":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"legalEntityId","kind":"scalar","type":"String","dbName":"legal_entity_id"},{"name":"name","kind":"scalar","type":"String"},{"name":"code","kind":"scalar","type":"String"},{"name":"type","kind":"scalar","type":"String"},{"name":"address","kind":"scalar","type":"Json"},{"name":"phone","kind":"scalar","type":"String"},{"name":"timeZone","kind":"scalar","type":"String","dbName":"time_zone"},{"name":"status","kind":"scalar","type":"String"},{"name":"managerMembershipId","kind":"scalar","type":"String","dbName":"manager_membership_id"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"legalEntity","kind":"object","type":"LegalEntity","relationName":"BranchToLegalEntity"}],"dbName":"branches","schema":"app"},"Department":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"name","kind":"scalar","type":"String"},{"name":"code","kind":"scalar","type":"String"},{"name":"parentId","kind":"scalar","type":"String","dbName":"parent_id"},{"name":"headMembershipId","kind":"scalar","type":"String","dbName":"head_membership_id"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"budgetProposals","kind":"object","type":"BudgetProposal","relationName":"BudgetProposalToDepartment"},{"name":"annualBudgetLines","kind":"object","type":"AnnualBudgetLine","relationName":"AnnualBudgetLineToDepartment"}],"dbName":"departments","schema":"app"},"Team":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"name","kind":"scalar","type":"String"},{"name":"leadMembershipId","kind":"scalar","type":"String","dbName":"lead_membership_id"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"members","kind":"object","type":"TeamMember","relationName":"TeamToTeamMember"}],"dbName":"teams","schema":"app"},"TeamMember":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"teamId","kind":"scalar","type":"String","dbName":"team_id"},{"name":"membershipId","kind":"scalar","type":"String","dbName":"membership_id"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"team","kind":"object","type":"Team","relationName":"TeamToTeamMember"},{"name":"membership","kind":"object","type":"Membership","relationName":"MembershipToTeamMember"}],"dbName":"team_members","schema":"app"},"Position":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"title","kind":"scalar","type":"String"},{"name":"grade","kind":"scalar","type":"String"},{"name":"departmentId","kind":"scalar","type":"String","dbName":"department_id"},{"name":"reportsToPositionId","kind":"scalar","type":"String","dbName":"reports_to_position_id"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"}],"dbName":"positions","schema":"app"},"Setting":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"scopeType","kind":"scalar","type":"String","dbName":"scope_type"},{"name":"scopeId","kind":"scalar","type":"String","dbName":"scope_id"},{"name":"moduleKey","kind":"scalar","type":"String","dbName":"module_key"},{"name":"key","kind":"scalar","type":"String"},{"name":"value","kind":"scalar","type":"Json"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"}],"dbName":"settings","schema":"app"},"AuditLog":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"at","kind":"scalar","type":"DateTime"},{"name":"actorMembershipId","kind":"scalar","type":"String","dbName":"actor_membership_id"},{"name":"actorStaffId","kind":"scalar","type":"String","dbName":"actor_staff_id"},{"name":"supportGrantId","kind":"scalar","type":"String","dbName":"support_grant_id"},{"name":"action","kind":"scalar","type":"String"},{"name":"recordType","kind":"scalar","type":"String","dbName":"record_type"},{"name":"recordId","kind":"scalar","type":"String","dbName":"record_id"},{"name":"before","kind":"scalar","type":"Json"},{"name":"after","kind":"scalar","type":"Json"},{"name":"ip","kind":"scalar","type":"String"},{"name":"deviceId","kind":"scalar","type":"String","dbName":"device_id"},{"name":"correlationId","kind":"scalar","type":"String","dbName":"correlation_id"}],"dbName":"audit_log","schema":"app"},"OutboxEvent":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"type","kind":"scalar","type":"String"},{"name":"aggregateType","kind":"scalar","type":"String","dbName":"aggregate_type"},{"name":"aggregateId","kind":"scalar","type":"String","dbName":"aggregate_id"},{"name":"payload","kind":"scalar","type":"Json"},{"name":"occurredAt","kind":"scalar","type":"DateTime","dbName":"occurred_at"},{"name":"dispatchedAt","kind":"scalar","type":"DateTime","dbName":"dispatched_at"},{"name":"attempts","kind":"scalar","type":"Int"},{"name":"lastError","kind":"scalar","type":"String","dbName":"last_error"}],"dbName":"outbox","schema":"app"},"ProcessedEvent":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"consumer","kind":"scalar","type":"String"},{"name":"eventId","kind":"scalar","type":"String","dbName":"event_id"},{"name":"processedAt","kind":"scalar","type":"DateTime","dbName":"processed_at"}],"dbName":"processed_events","schema":"app"},"Party":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"code","kind":"scalar","type":"String"},{"name":"kind","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"otherName","kind":"scalar","type":"String","dbName":"other_name"},{"name":"status","kind":"scalar","type":"String"},{"name":"nationalIdEncrypted","kind":"scalar","type":"Bytes","dbName":"national_id_encrypted"},{"name":"nationalIdHash","kind":"scalar","type":"String","dbName":"national_id_hash"},{"name":"ntn","kind":"scalar","type":"String"},{"name":"strn","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"phone","kind":"scalar","type":"String"},{"name":"mobile","kind":"scalar","type":"String"},{"name":"whatsapp","kind":"scalar","type":"String"},{"name":"phoneKeys","kind":"scalar","type":"String","dbName":"phone_keys"},{"name":"website","kind":"scalar","type":"String"},{"name":"tags","kind":"scalar","type":"String"},{"name":"ownerMembershipId","kind":"scalar","type":"String","dbName":"owner_membership_id"},{"name":"notes","kind":"scalar","type":"String"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"roles","kind":"object","type":"PartyRole","relationName":"PartyToPartyRole"},{"name":"contacts","kind":"object","type":"PartyContact","relationName":"PartyToPartyContact"},{"name":"addresses","kind":"object","type":"PartyAddress","relationName":"PartyToPartyAddress"},{"name":"catalogNumbers","kind":"object","type":"SupplierCatalogNumber","relationName":"PartyToSupplierCatalogNumber"},{"name":"specialPrices","kind":"object","type":"SpecialPrice","relationName":"PartyToSpecialPrice"},{"name":"customerProfile","kind":"object","type":"CustomerProfile","relationName":"CustomerProfileToParty"},{"name":"supplierProfile","kind":"object","type":"SupplierProfile","relationName":"PartyToSupplierProfile"}],"dbName":"parties","schema":"app"},"PartyRole":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"partyId","kind":"scalar","type":"String","dbName":"party_id"},{"name":"role","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"party","kind":"object","type":"Party","relationName":"PartyToPartyRole"}],"dbName":"party_roles","schema":"app"},"PartyContact":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"partyId","kind":"scalar","type":"String","dbName":"party_id"},{"name":"name","kind":"scalar","type":"String"},{"name":"position","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"phone","kind":"scalar","type":"String"},{"name":"mobile","kind":"scalar","type":"String"},{"name":"isPrimary","kind":"scalar","type":"Boolean","dbName":"is_primary"},{"name":"notes","kind":"scalar","type":"String"},{"name":"sortOrder","kind":"scalar","type":"Int","dbName":"sort_order"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"party","kind":"object","type":"Party","relationName":"PartyToPartyContact"}],"dbName":"party_contacts","schema":"app"},"PartyAddress":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"partyId","kind":"scalar","type":"String","dbName":"party_id"},{"name":"kind","kind":"scalar","type":"String"},{"name":"label","kind":"scalar","type":"String"},{"name":"line1","kind":"scalar","type":"String"},{"name":"line2","kind":"scalar","type":"String"},{"name":"city","kind":"scalar","type":"String"},{"name":"region","kind":"scalar","type":"String"},{"name":"postalCode","kind":"scalar","type":"String","dbName":"postal_code"},{"name":"country","kind":"scalar","type":"String"},{"name":"isDefault","kind":"scalar","type":"Boolean","dbName":"is_default"},{"name":"sortOrder","kind":"scalar","type":"Int","dbName":"sort_order"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"party","kind":"object","type":"Party","relationName":"PartyToPartyAddress"}],"dbName":"party_addresses","schema":"app"},"CustomerProfile":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"partyId","kind":"scalar","type":"String","dbName":"party_id"},{"name":"customerGroup","kind":"scalar","type":"String","dbName":"customer_group"},{"name":"currency","kind":"scalar","type":"String"},{"name":"paymentTermsDays","kind":"scalar","type":"Int","dbName":"payment_terms_days"},{"name":"creditLimit","kind":"scalar","type":"Decimal","dbName":"credit_limit"},{"name":"creditHold","kind":"scalar","type":"Boolean","dbName":"credit_hold"},{"name":"discountPct","kind":"scalar","type":"Decimal","dbName":"discount_pct"},{"name":"salesRepMembershipId","kind":"scalar","type":"String","dbName":"sales_rep_membership_id"},{"name":"priceListId","kind":"scalar","type":"String","dbName":"price_list_id"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"party","kind":"object","type":"Party","relationName":"CustomerProfileToParty"}],"dbName":"customer_profiles","schema":"app"},"SupplierProfile":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"partyId","kind":"scalar","type":"String","dbName":"party_id"},{"name":"supplierGroup","kind":"scalar","type":"String","dbName":"supplier_group"},{"name":"currency","kind":"scalar","type":"String"},{"name":"paymentTermsDays","kind":"scalar","type":"Int","dbName":"payment_terms_days"},{"name":"leadTimeDays","kind":"scalar","type":"Int","dbName":"lead_time_days"},{"name":"rating","kind":"scalar","type":"Int"},{"name":"withholdingProfile","kind":"scalar","type":"String","dbName":"withholding_profile"},{"name":"bankName","kind":"scalar","type":"String","dbName":"bank_name"},{"name":"bankAccountTitle","kind":"scalar","type":"String","dbName":"bank_account_title"},{"name":"bankAccountEncrypted","kind":"scalar","type":"Bytes","dbName":"bank_account_encrypted"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"party","kind":"object","type":"Party","relationName":"PartyToSupplierProfile"}],"dbName":"supplier_profiles","schema":"app"},"CostCentre":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"code","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"departmentId","kind":"scalar","type":"String","dbName":"department_id"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"}],"dbName":"cost_centres","schema":"app"},"BudgetHead":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"code","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"kind","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"proposalLines","kind":"object","type":"BudgetProposalLine","relationName":"BudgetHeadToBudgetProposalLine"},{"name":"annualLines","kind":"object","type":"AnnualBudgetLine","relationName":"AnnualBudgetLineToBudgetHead"},{"name":"scenarioLines","kind":"object","type":"BudgetScenarioLine","relationName":"BudgetHeadToBudgetScenarioLine"}],"dbName":"budget_heads","schema":"app"},"BudgetProposal":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"fiscalYear","kind":"scalar","type":"Int","dbName":"fiscal_year"},{"name":"departmentId","kind":"scalar","type":"String","dbName":"department_id"},{"name":"title","kind":"scalar","type":"String"},{"name":"notes","kind":"scalar","type":"String"},{"name":"status","kind":"scalar","type":"String"},{"name":"total","kind":"scalar","type":"Decimal"},{"name":"submittedAt","kind":"scalar","type":"DateTime","dbName":"submitted_at"},{"name":"submittedBy","kind":"scalar","type":"String","dbName":"submitted_by"},{"name":"decidedAt","kind":"scalar","type":"DateTime","dbName":"decided_at"},{"name":"decidedBy","kind":"scalar","type":"String","dbName":"decided_by"},{"name":"decisionRemark","kind":"scalar","type":"String","dbName":"decision_remark"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"department","kind":"object","type":"Department","relationName":"BudgetProposalToDepartment"},{"name":"lines","kind":"object","type":"BudgetProposalLine","relationName":"BudgetProposalToBudgetProposalLine"},{"name":"annualLines","kind":"object","type":"AnnualBudgetLine","relationName":"AnnualBudgetLineToBudgetProposal"}],"dbName":"budget_proposals","schema":"app"},"BudgetProposalLine":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"proposalId","kind":"scalar","type":"String","dbName":"proposal_id"},{"name":"budgetHeadId","kind":"scalar","type":"String","dbName":"budget_head_id"},{"name":"costCentreId","kind":"scalar","type":"String","dbName":"cost_centre_id"},{"name":"amount","kind":"scalar","type":"Decimal"},{"name":"justification","kind":"scalar","type":"String"},{"name":"sortOrder","kind":"scalar","type":"Int","dbName":"sort_order"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"proposal","kind":"object","type":"BudgetProposal","relationName":"BudgetProposalToBudgetProposalLine"},{"name":"budgetHead","kind":"object","type":"BudgetHead","relationName":"BudgetHeadToBudgetProposalLine"}],"dbName":"budget_proposal_lines","schema":"app"},"AnnualBudget":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"fiscalYear","kind":"scalar","type":"Int","dbName":"fiscal_year"},{"name":"title","kind":"scalar","type":"String"},{"name":"notes","kind":"scalar","type":"String"},{"name":"status","kind":"scalar","type":"String"},{"name":"total","kind":"scalar","type":"Decimal"},{"name":"submittedAt","kind":"scalar","type":"DateTime","dbName":"submitted_at"},{"name":"submittedBy","kind":"scalar","type":"String","dbName":"submitted_by"},{"name":"approvedAt","kind":"scalar","type":"DateTime","dbName":"approved_at"},{"name":"approvedBy","kind":"scalar","type":"String","dbName":"approved_by"},{"name":"remark","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"lines","kind":"object","type":"AnnualBudgetLine","relationName":"AnnualBudgetToAnnualBudgetLine"}],"dbName":"annual_budgets","schema":"app"},"AnnualBudgetLine":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"annualBudgetId","kind":"scalar","type":"String","dbName":"annual_budget_id"},{"name":"proposalId","kind":"scalar","type":"String","dbName":"proposal_id"},{"name":"departmentId","kind":"scalar","type":"String","dbName":"department_id"},{"name":"budgetHeadId","kind":"scalar","type":"String","dbName":"budget_head_id"},{"name":"amount","kind":"scalar","type":"Decimal"},{"name":"annualBudget","kind":"object","type":"AnnualBudget","relationName":"AnnualBudgetToAnnualBudgetLine"},{"name":"proposal","kind":"object","type":"BudgetProposal","relationName":"AnnualBudgetLineToBudgetProposal"},{"name":"department","kind":"object","type":"Department","relationName":"AnnualBudgetLineToDepartment"},{"name":"budgetHead","kind":"object","type":"BudgetHead","relationName":"AnnualBudgetLineToBudgetHead"}],"dbName":"annual_budget_lines","schema":"app"},"BudgetDistributionMethod":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"code","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"ratios","kind":"scalar","type":"Decimal"},{"name":"description","kind":"scalar","type":"String"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"}],"dbName":"budget_distribution_methods","schema":"app"},"BudgetScenario":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"code","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"fiscalYear","kind":"scalar","type":"Int","dbName":"fiscal_year"},{"name":"basedOnId","kind":"scalar","type":"String","dbName":"based_on_id"},{"name":"ratio","kind":"scalar","type":"Decimal"},{"name":"isMain","kind":"scalar","type":"Boolean","dbName":"is_main"},{"name":"notes","kind":"scalar","type":"String"},{"name":"total","kind":"scalar","type":"Decimal"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"lines","kind":"object","type":"BudgetScenarioLine","relationName":"BudgetScenarioToBudgetScenarioLine"}],"dbName":"budget_scenarios","schema":"app"},"BudgetScenarioLine":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"scenarioId","kind":"scalar","type":"String","dbName":"scenario_id"},{"name":"budgetHeadId","kind":"scalar","type":"String","dbName":"budget_head_id"},{"name":"departmentId","kind":"scalar","type":"String","dbName":"department_id"},{"name":"costCentreId","kind":"scalar","type":"String","dbName":"cost_centre_id"},{"name":"distributionMethodId","kind":"scalar","type":"String","dbName":"distribution_method_id"},{"name":"amount","kind":"scalar","type":"Decimal"},{"name":"months","kind":"scalar","type":"Decimal"},{"name":"notes","kind":"scalar","type":"String"},{"name":"sortOrder","kind":"scalar","type":"Int","dbName":"sort_order"},{"name":"scenario","kind":"object","type":"BudgetScenario","relationName":"BudgetScenarioToBudgetScenarioLine"},{"name":"budgetHead","kind":"object","type":"BudgetHead","relationName":"BudgetHeadToBudgetScenarioLine"}],"dbName":"budget_scenario_lines","schema":"app"},"PriceList":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"code","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"currency","kind":"scalar","type":"String"},{"name":"basePriceListId","kind":"scalar","type":"String","dbName":"base_price_list_id"},{"name":"factor","kind":"scalar","type":"Decimal"},{"name":"rounding","kind":"scalar","type":"String"},{"name":"pricesIncludeTax","kind":"scalar","type":"Boolean","dbName":"prices_include_tax"},{"name":"isDefault","kind":"scalar","type":"Boolean","dbName":"is_default"},{"name":"validFrom","kind":"scalar","type":"DateTime","dbName":"valid_from"},{"name":"validTo","kind":"scalar","type":"DateTime","dbName":"valid_to"},{"name":"description","kind":"scalar","type":"String"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"items","kind":"object","type":"PriceListItem","relationName":"PriceListToPriceListItem"}],"dbName":"price_lists","schema":"app"},"PriceListItem":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"priceListId","kind":"scalar","type":"String","dbName":"price_list_id"},{"name":"itemId","kind":"scalar","type":"String","dbName":"item_id"},{"name":"unitId","kind":"scalar","type":"String","dbName":"unit_id"},{"name":"minQuantity","kind":"scalar","type":"Decimal","dbName":"min_quantity"},{"name":"price","kind":"scalar","type":"Decimal"},{"name":"validFrom","kind":"scalar","type":"DateTime","dbName":"valid_from"},{"name":"validTo","kind":"scalar","type":"DateTime","dbName":"valid_to"},{"name":"priceList","kind":"object","type":"PriceList","relationName":"PriceListToPriceListItem"},{"name":"item","kind":"object","type":"Item","relationName":"ItemToPriceListItem"},{"name":"unit","kind":"object","type":"Unit","relationName":"PriceListItemToUnit"}],"dbName":"price_list_items","schema":"app"},"SpecialPrice":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"partyId","kind":"scalar","type":"String","dbName":"party_id"},{"name":"itemId","kind":"scalar","type":"String","dbName":"item_id"},{"name":"unitId","kind":"scalar","type":"String","dbName":"unit_id"},{"name":"minQuantity","kind":"scalar","type":"Decimal","dbName":"min_quantity"},{"name":"price","kind":"scalar","type":"Decimal"},{"name":"discountPct","kind":"scalar","type":"Decimal","dbName":"discount_pct"},{"name":"validFrom","kind":"scalar","type":"DateTime","dbName":"valid_from"},{"name":"validTo","kind":"scalar","type":"DateTime","dbName":"valid_to"},{"name":"party","kind":"object","type":"Party","relationName":"PartyToSpecialPrice"},{"name":"item","kind":"object","type":"Item","relationName":"ItemToSpecialPrice"},{"name":"unit","kind":"object","type":"Unit","relationName":"SpecialPriceToUnit"}],"dbName":"special_prices","schema":"app"},"Unit":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"code","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"decimals","kind":"scalar","type":"Int"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"items","kind":"object","type":"Item","relationName":"ItemToUnit"},{"name":"itemUnits","kind":"object","type":"ItemUnit","relationName":"ItemUnitToUnit"},{"name":"stockLines","kind":"object","type":"StockDocumentLine","relationName":"StockDocumentLineToUnit"},{"name":"prices","kind":"object","type":"PriceListItem","relationName":"PriceListItemToUnit"},{"name":"specialPrices","kind":"object","type":"SpecialPrice","relationName":"SpecialPriceToUnit"}],"dbName":"units","schema":"app"},"ItemCategory":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"code","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"parentId","kind":"scalar","type":"String","dbName":"parent_id"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"}],"dbName":"item_categories","schema":"app"},"Item":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"code","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"type","kind":"scalar","type":"String"},{"name":"categoryId","kind":"scalar","type":"String","dbName":"category_id"},{"name":"unitId","kind":"scalar","type":"String","dbName":"unit_id"},{"name":"otherName","kind":"scalar","type":"String","dbName":"other_name"},{"name":"status","kind":"scalar","type":"String"},{"name":"manufacturer","kind":"scalar","type":"String"},{"name":"purchaseUnitId","kind":"scalar","type":"String","dbName":"purchase_unit_id"},{"name":"salesUnitId","kind":"scalar","type":"String","dbName":"sales_unit_id"},{"name":"preferredSupplierId","kind":"scalar","type":"String","dbName":"preferred_supplier_id"},{"name":"purchasePrice","kind":"scalar","type":"Decimal","dbName":"purchase_price"},{"name":"salesPrice","kind":"scalar","type":"Decimal","dbName":"sales_price"},{"name":"weightKg","kind":"scalar","type":"Decimal","dbName":"weight_kg"},{"name":"description","kind":"scalar","type":"String"},{"name":"reorderLevel","kind":"scalar","type":"Decimal","dbName":"reorder_level"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"unit","kind":"object","type":"Unit","relationName":"ItemToUnit"},{"name":"moves","kind":"object","type":"StockMove","relationName":"ItemToStockMove"},{"name":"balances","kind":"object","type":"StockBalance","relationName":"ItemToStockBalance"},{"name":"units","kind":"object","type":"ItemUnit","relationName":"ItemToItemUnit"},{"name":"barcodes","kind":"object","type":"ItemBarcode","relationName":"ItemToItemBarcode"},{"name":"warehouseLevels","kind":"object","type":"ItemWarehouse","relationName":"ItemToItemWarehouse"},{"name":"alternatives","kind":"object","type":"ItemAlternative","relationName":"ItemAlternatives"},{"name":"alternativeOf","kind":"object","type":"ItemAlternative","relationName":"AlternativeItem"},{"name":"catalogNumbers","kind":"object","type":"SupplierCatalogNumber","relationName":"ItemToSupplierCatalogNumber"},{"name":"stockLines","kind":"object","type":"StockDocumentLine","relationName":"ItemToStockDocumentLine"},{"name":"prices","kind":"object","type":"PriceListItem","relationName":"ItemToPriceListItem"},{"name":"specialPrices","kind":"object","type":"SpecialPrice","relationName":"ItemToSpecialPrice"}],"dbName":"items","schema":"app"},"ItemUnit":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"itemId","kind":"scalar","type":"String","dbName":"item_id"},{"name":"unitId","kind":"scalar","type":"String","dbName":"unit_id"},{"name":"factor","kind":"scalar","type":"Decimal"},{"name":"item","kind":"object","type":"Item","relationName":"ItemToItemUnit"},{"name":"unit","kind":"object","type":"Unit","relationName":"ItemUnitToUnit"}],"dbName":"item_units","schema":"app"},"ItemBarcode":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"itemId","kind":"scalar","type":"String","dbName":"item_id"},{"name":"barcode","kind":"scalar","type":"String"},{"name":"unitId","kind":"scalar","type":"String","dbName":"unit_id"},{"name":"item","kind":"object","type":"Item","relationName":"ItemToItemBarcode"}],"dbName":"item_barcodes","schema":"app"},"ItemWarehouse":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"itemId","kind":"scalar","type":"String","dbName":"item_id"},{"name":"warehouseId","kind":"scalar","type":"String","dbName":"warehouse_id"},{"name":"minQty","kind":"scalar","type":"Decimal","dbName":"min_qty"},{"name":"maxQty","kind":"scalar","type":"Decimal","dbName":"max_qty"},{"name":"reorderPoint","kind":"scalar","type":"Decimal","dbName":"reorder_point"},{"name":"item","kind":"object","type":"Item","relationName":"ItemToItemWarehouse"},{"name":"warehouse","kind":"object","type":"Warehouse","relationName":"ItemWarehouseToWarehouse"}],"dbName":"item_warehouses","schema":"app"},"ItemAlternative":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"itemId","kind":"scalar","type":"String","dbName":"item_id"},{"name":"alternativeId","kind":"scalar","type":"String","dbName":"alternative_id"},{"name":"matchPct","kind":"scalar","type":"Int","dbName":"match_pct"},{"name":"remarks","kind":"scalar","type":"String"},{"name":"item","kind":"object","type":"Item","relationName":"ItemAlternatives"},{"name":"alternative","kind":"object","type":"Item","relationName":"AlternativeItem"}],"dbName":"item_alternatives","schema":"app"},"SupplierCatalogNumber":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"supplierId","kind":"scalar","type":"String","dbName":"supplier_id"},{"name":"itemId","kind":"scalar","type":"String","dbName":"item_id"},{"name":"catalogNumber","kind":"scalar","type":"String","dbName":"catalog_number"},{"name":"description","kind":"scalar","type":"String"},{"name":"supplier","kind":"object","type":"Party","relationName":"PartyToSupplierCatalogNumber"},{"name":"item","kind":"object","type":"Item","relationName":"ItemToSupplierCatalogNumber"}],"dbName":"supplier_catalog_numbers","schema":"app"},"Warehouse":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"code","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"type","kind":"scalar","type":"String"},{"name":"branchId","kind":"scalar","type":"String","dbName":"branch_id"},{"name":"archivedAt","kind":"scalar","type":"DateTime","dbName":"archived_at"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"moves","kind":"object","type":"StockMove","relationName":"StockMoveToWarehouse"},{"name":"balances","kind":"object","type":"StockBalance","relationName":"StockBalanceToWarehouse"},{"name":"itemLevels","kind":"object","type":"ItemWarehouse","relationName":"ItemWarehouseToWarehouse"},{"name":"stockDocuments","kind":"object","type":"StockDocument","relationName":"StockDocumentToWarehouse"}],"dbName":"warehouses","schema":"app"},"StockDocument":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"kind","kind":"scalar","type":"String"},{"name":"number","kind":"scalar","type":"String"},{"name":"status","kind":"scalar","type":"String"},{"name":"warehouseId","kind":"scalar","type":"String","dbName":"warehouse_id"},{"name":"toWarehouseId","kind":"scalar","type":"String","dbName":"to_warehouse_id"},{"name":"reason","kind":"scalar","type":"String"},{"name":"countScope","kind":"scalar","type":"String","dbName":"count_scope"},{"name":"blind","kind":"scalar","type":"Boolean"},{"name":"reference","kind":"scalar","type":"String"},{"name":"note","kind":"scalar","type":"String"},{"name":"value","kind":"scalar","type":"Decimal"},{"name":"decisionRemark","kind":"scalar","type":"String","dbName":"decision_remark"},{"name":"submittedAt","kind":"scalar","type":"DateTime","dbName":"submitted_at"},{"name":"submittedBy","kind":"scalar","type":"String","dbName":"submitted_by"},{"name":"approvedAt","kind":"scalar","type":"DateTime","dbName":"approved_at"},{"name":"approvedBy","kind":"scalar","type":"String","dbName":"approved_by"},{"name":"dispatchedAt","kind":"scalar","type":"DateTime","dbName":"dispatched_at"},{"name":"dispatchedBy","kind":"scalar","type":"String","dbName":"dispatched_by"},{"name":"receivedAt","kind":"scalar","type":"DateTime","dbName":"received_at"},{"name":"receivedBy","kind":"scalar","type":"String","dbName":"received_by"},{"name":"postedAt","kind":"scalar","type":"DateTime","dbName":"posted_at"},{"name":"postedBy","kind":"scalar","type":"String","dbName":"posted_by"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"updatedBy","kind":"scalar","type":"String","dbName":"updated_by"},{"name":"version","kind":"scalar","type":"Int"},{"name":"warehouse","kind":"object","type":"Warehouse","relationName":"StockDocumentToWarehouse"},{"name":"lines","kind":"object","type":"StockDocumentLine","relationName":"StockDocumentToStockDocumentLine"},{"name":"moves","kind":"object","type":"StockMove","relationName":"StockDocumentToStockMove"}],"dbName":"stock_documents","schema":"app"},"StockDocumentLine":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"documentId","kind":"scalar","type":"String","dbName":"document_id"},{"name":"itemId","kind":"scalar","type":"String","dbName":"item_id"},{"name":"unitId","kind":"scalar","type":"String","dbName":"unit_id"},{"name":"factor","kind":"scalar","type":"Decimal"},{"name":"quantity","kind":"scalar","type":"Decimal"},{"name":"baseQuantity","kind":"scalar","type":"Decimal","dbName":"base_quantity"},{"name":"unitCost","kind":"scalar","type":"Decimal","dbName":"unit_cost"},{"name":"receivedQuantity","kind":"scalar","type":"Decimal","dbName":"received_quantity"},{"name":"expectedQuantity","kind":"scalar","type":"Decimal","dbName":"expected_quantity"},{"name":"countedQuantity","kind":"scalar","type":"Decimal","dbName":"counted_quantity"},{"name":"note","kind":"scalar","type":"String"},{"name":"sortOrder","kind":"scalar","type":"Int","dbName":"sort_order"},{"name":"document","kind":"object","type":"StockDocument","relationName":"StockDocumentToStockDocumentLine"},{"name":"item","kind":"object","type":"Item","relationName":"ItemToStockDocumentLine"},{"name":"unit","kind":"object","type":"Unit","relationName":"StockDocumentLineToUnit"}],"dbName":"stock_document_lines","schema":"app"},"DocumentCounter":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"series","kind":"scalar","type":"String"},{"name":"last","kind":"scalar","type":"Int"}],"dbName":"document_counters","schema":"app"},"StockMove":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"documentId","kind":"scalar","type":"String","dbName":"document_id"},{"name":"kind","kind":"scalar","type":"String"},{"name":"itemId","kind":"scalar","type":"String","dbName":"item_id"},{"name":"warehouseId","kind":"scalar","type":"String","dbName":"warehouse_id"},{"name":"quantity","kind":"scalar","type":"Decimal"},{"name":"unitCost","kind":"scalar","type":"Decimal","dbName":"unit_cost"},{"name":"reference","kind":"scalar","type":"String"},{"name":"note","kind":"scalar","type":"String"},{"name":"movedAt","kind":"scalar","type":"DateTime","dbName":"moved_at"},{"name":"createdBy","kind":"scalar","type":"String","dbName":"created_by"},{"name":"item","kind":"object","type":"Item","relationName":"ItemToStockMove"},{"name":"warehouse","kind":"object","type":"Warehouse","relationName":"StockMoveToWarehouse"},{"name":"document","kind":"object","type":"StockDocument","relationName":"StockDocumentToStockMove"}],"dbName":"stock_moves","schema":"app"},"StockBalance":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"itemId","kind":"scalar","type":"String","dbName":"item_id"},{"name":"warehouseId","kind":"scalar","type":"String","dbName":"warehouse_id"},{"name":"quantity","kind":"scalar","type":"Decimal"},{"name":"averageCost","kind":"scalar","type":"Decimal","dbName":"average_cost"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"},{"name":"item","kind":"object","type":"Item","relationName":"ItemToStockBalance"},{"name":"warehouse","kind":"object","type":"Warehouse","relationName":"StockBalanceToWarehouse"}],"dbName":"stock_balances","schema":"app"},"TenantModuleState":{"fields":[{"name":"tenantId","kind":"scalar","type":"String","dbName":"tenant_id"},{"name":"moduleKey","kind":"scalar","type":"String","dbName":"module_key"},{"name":"status","kind":"scalar","type":"String"},{"name":"version","kind":"scalar","type":"String"},{"name":"lastRunAt","kind":"scalar","type":"DateTime","dbName":"last_run_at"},{"name":"error","kind":"scalar","type":"String"}],"dbName":"tenant_module_state","schema":"app"}},"enums":{},"types":{}}');
config.parameterizationSchema = {
  strings: JSON.parse('["where","orderBy","cursor","tenant","domains","entitlements","limits","_count","Tenant.findUnique","Tenant.findUniqueOrThrow","Tenant.findFirst","Tenant.findFirstOrThrow","Tenant.findMany","data","Tenant.createOne","Tenant.createMany","Tenant.createManyAndReturn","Tenant.updateOne","Tenant.updateMany","Tenant.updateManyAndReturn","create","update","Tenant.upsertOne","Tenant.deleteOne","Tenant.deleteMany","having","_avg","_sum","_min","_max","Tenant.groupBy","Tenant.aggregate","TenantDomain.findUnique","TenantDomain.findUniqueOrThrow","TenantDomain.findFirst","TenantDomain.findFirstOrThrow","TenantDomain.findMany","TenantDomain.createOne","TenantDomain.createMany","TenantDomain.createManyAndReturn","TenantDomain.updateOne","TenantDomain.updateMany","TenantDomain.updateManyAndReturn","TenantDomain.upsertOne","TenantDomain.deleteOne","TenantDomain.deleteMany","TenantDomain.groupBy","TenantDomain.aggregate","module","features","CatalogueModule.findUnique","CatalogueModule.findUniqueOrThrow","CatalogueModule.findFirst","CatalogueModule.findFirstOrThrow","CatalogueModule.findMany","CatalogueModule.createOne","CatalogueModule.createMany","CatalogueModule.createManyAndReturn","CatalogueModule.updateOne","CatalogueModule.updateMany","CatalogueModule.updateManyAndReturn","CatalogueModule.upsertOne","CatalogueModule.deleteOne","CatalogueModule.deleteMany","CatalogueModule.groupBy","CatalogueModule.aggregate","CatalogueFeature.findUnique","CatalogueFeature.findUniqueOrThrow","CatalogueFeature.findFirst","CatalogueFeature.findFirstOrThrow","CatalogueFeature.findMany","CatalogueFeature.createOne","CatalogueFeature.createMany","CatalogueFeature.createManyAndReturn","CatalogueFeature.updateOne","CatalogueFeature.updateMany","CatalogueFeature.updateManyAndReturn","CatalogueFeature.upsertOne","CatalogueFeature.deleteOne","CatalogueFeature.deleteMany","CatalogueFeature.groupBy","CatalogueFeature.aggregate","CataloguePermission.findUnique","CataloguePermission.findUniqueOrThrow","CataloguePermission.findFirst","CataloguePermission.findFirstOrThrow","CataloguePermission.findMany","CataloguePermission.createOne","CataloguePermission.createMany","CataloguePermission.createManyAndReturn","CataloguePermission.updateOne","CataloguePermission.updateMany","CataloguePermission.updateManyAndReturn","CataloguePermission.upsertOne","CataloguePermission.deleteOne","CataloguePermission.deleteMany","CataloguePermission.groupBy","CataloguePermission.aggregate","Plan.findUnique","Plan.findUniqueOrThrow","Plan.findFirst","Plan.findFirstOrThrow","Plan.findMany","Plan.createOne","Plan.createMany","Plan.createManyAndReturn","Plan.updateOne","Plan.updateMany","Plan.updateManyAndReturn","Plan.upsertOne","Plan.deleteOne","Plan.deleteMany","Plan.groupBy","Plan.aggregate","Addon.findUnique","Addon.findUniqueOrThrow","Addon.findFirst","Addon.findFirstOrThrow","Addon.findMany","Addon.createOne","Addon.createMany","Addon.createManyAndReturn","Addon.updateOne","Addon.updateMany","Addon.updateManyAndReturn","Addon.upsertOne","Addon.deleteOne","Addon.deleteMany","Addon.groupBy","Addon.aggregate","IndustryTemplate.findUnique","IndustryTemplate.findUniqueOrThrow","IndustryTemplate.findFirst","IndustryTemplate.findFirstOrThrow","IndustryTemplate.findMany","IndustryTemplate.createOne","IndustryTemplate.createMany","IndustryTemplate.createManyAndReturn","IndustryTemplate.updateOne","IndustryTemplate.updateMany","IndustryTemplate.updateManyAndReturn","IndustryTemplate.upsertOne","IndustryTemplate.deleteOne","IndustryTemplate.deleteMany","IndustryTemplate.groupBy","IndustryTemplate.aggregate","CountryPack.findUnique","CountryPack.findUniqueOrThrow","CountryPack.findFirst","CountryPack.findFirstOrThrow","CountryPack.findMany","CountryPack.createOne","CountryPack.createMany","CountryPack.createManyAndReturn","CountryPack.updateOne","CountryPack.updateMany","CountryPack.updateManyAndReturn","CountryPack.upsertOne","CountryPack.deleteOne","CountryPack.deleteMany","CountryPack.groupBy","CountryPack.aggregate","staffUser","assignments","role","roles","user","credentials","mfaFactors","recoveryCodes","session","refreshTokens","sessions","setupTokens","requested","decided","requester","decider","StaffApproval.findUnique","StaffApproval.findUniqueOrThrow","StaffApproval.findFirst","StaffApproval.findFirstOrThrow","StaffApproval.findMany","StaffApproval.createOne","StaffApproval.createMany","StaffApproval.createManyAndReturn","StaffApproval.updateOne","StaffApproval.updateMany","StaffApproval.updateManyAndReturn","StaffApproval.upsertOne","StaffApproval.deleteOne","StaffApproval.deleteMany","StaffApproval.groupBy","StaffApproval.aggregate","TenantEntitlement.findUnique","TenantEntitlement.findUniqueOrThrow","TenantEntitlement.findFirst","TenantEntitlement.findFirstOrThrow","TenantEntitlement.findMany","TenantEntitlement.createOne","TenantEntitlement.createMany","TenantEntitlement.createManyAndReturn","TenantEntitlement.updateOne","TenantEntitlement.updateMany","TenantEntitlement.updateManyAndReturn","TenantEntitlement.upsertOne","TenantEntitlement.deleteOne","TenantEntitlement.deleteMany","TenantEntitlement.groupBy","TenantEntitlement.aggregate","TenantLimit.findUnique","TenantLimit.findUniqueOrThrow","TenantLimit.findFirst","TenantLimit.findFirstOrThrow","TenantLimit.findMany","TenantLimit.createOne","TenantLimit.createMany","TenantLimit.createManyAndReturn","TenantLimit.updateOne","TenantLimit.updateMany","TenantLimit.updateManyAndReturn","TenantLimit.upsertOne","TenantLimit.deleteOne","TenantLimit.deleteMany","TenantLimit.groupBy","TenantLimit.aggregate","EntitlementChangeSet.findUnique","EntitlementChangeSet.findUniqueOrThrow","EntitlementChangeSet.findFirst","EntitlementChangeSet.findFirstOrThrow","EntitlementChangeSet.findMany","EntitlementChangeSet.createOne","EntitlementChangeSet.createMany","EntitlementChangeSet.createManyAndReturn","EntitlementChangeSet.updateOne","EntitlementChangeSet.updateMany","EntitlementChangeSet.updateManyAndReturn","EntitlementChangeSet.upsertOne","EntitlementChangeSet.deleteOne","EntitlementChangeSet.deleteMany","EntitlementChangeSet.groupBy","EntitlementChangeSet.aggregate","StaffUser.findUnique","StaffUser.findUniqueOrThrow","StaffUser.findFirst","StaffUser.findFirstOrThrow","StaffUser.findMany","StaffUser.createOne","StaffUser.createMany","StaffUser.createManyAndReturn","StaffUser.updateOne","StaffUser.updateMany","StaffUser.updateManyAndReturn","StaffUser.upsertOne","StaffUser.deleteOne","StaffUser.deleteMany","StaffUser.groupBy","StaffUser.aggregate","StaffRole.findUnique","StaffRole.findUniqueOrThrow","StaffRole.findFirst","StaffRole.findFirstOrThrow","StaffRole.findMany","StaffRole.createOne","StaffRole.createMany","StaffRole.createManyAndReturn","StaffRole.updateOne","StaffRole.updateMany","StaffRole.updateManyAndReturn","StaffRole.upsertOne","StaffRole.deleteOne","StaffRole.deleteMany","StaffRole.groupBy","StaffRole.aggregate","StaffRoleAssignment.findUnique","StaffRoleAssignment.findUniqueOrThrow","StaffRoleAssignment.findFirst","StaffRoleAssignment.findFirstOrThrow","StaffRoleAssignment.findMany","StaffRoleAssignment.createOne","StaffRoleAssignment.createMany","StaffRoleAssignment.createManyAndReturn","StaffRoleAssignment.updateOne","StaffRoleAssignment.updateMany","StaffRoleAssignment.updateManyAndReturn","StaffRoleAssignment.upsertOne","StaffRoleAssignment.deleteOne","StaffRoleAssignment.deleteMany","StaffRoleAssignment.groupBy","StaffRoleAssignment.aggregate","PlatformAuditLog.findUnique","PlatformAuditLog.findUniqueOrThrow","PlatformAuditLog.findFirst","PlatformAuditLog.findFirstOrThrow","PlatformAuditLog.findMany","PlatformAuditLog.createOne","PlatformAuditLog.createMany","PlatformAuditLog.createManyAndReturn","PlatformAuditLog.updateOne","PlatformAuditLog.updateMany","PlatformAuditLog.updateManyAndReturn","PlatformAuditLog.upsertOne","PlatformAuditLog.deleteOne","PlatformAuditLog.deleteMany","PlatformAuditLog.groupBy","PlatformAuditLog.aggregate","StaffCredential.findUnique","StaffCredential.findUniqueOrThrow","StaffCredential.findFirst","StaffCredential.findFirstOrThrow","StaffCredential.findMany","StaffCredential.createOne","StaffCredential.createMany","StaffCredential.createManyAndReturn","StaffCredential.updateOne","StaffCredential.updateMany","StaffCredential.updateManyAndReturn","StaffCredential.upsertOne","StaffCredential.deleteOne","StaffCredential.deleteMany","StaffCredential.groupBy","StaffCredential.aggregate","StaffMfaFactor.findUnique","StaffMfaFactor.findUniqueOrThrow","StaffMfaFactor.findFirst","StaffMfaFactor.findFirstOrThrow","StaffMfaFactor.findMany","StaffMfaFactor.createOne","StaffMfaFactor.createMany","StaffMfaFactor.createManyAndReturn","StaffMfaFactor.updateOne","StaffMfaFactor.updateMany","StaffMfaFactor.updateManyAndReturn","StaffMfaFactor.upsertOne","StaffMfaFactor.deleteOne","StaffMfaFactor.deleteMany","StaffMfaFactor.groupBy","StaffMfaFactor.aggregate","StaffRecoveryCode.findUnique","StaffRecoveryCode.findUniqueOrThrow","StaffRecoveryCode.findFirst","StaffRecoveryCode.findFirstOrThrow","StaffRecoveryCode.findMany","StaffRecoveryCode.createOne","StaffRecoveryCode.createMany","StaffRecoveryCode.createManyAndReturn","StaffRecoveryCode.updateOne","StaffRecoveryCode.updateMany","StaffRecoveryCode.updateManyAndReturn","StaffRecoveryCode.upsertOne","StaffRecoveryCode.deleteOne","StaffRecoveryCode.deleteMany","StaffRecoveryCode.groupBy","StaffRecoveryCode.aggregate","StaffSession.findUnique","StaffSession.findUniqueOrThrow","StaffSession.findFirst","StaffSession.findFirstOrThrow","StaffSession.findMany","StaffSession.createOne","StaffSession.createMany","StaffSession.createManyAndReturn","StaffSession.updateOne","StaffSession.updateMany","StaffSession.updateManyAndReturn","StaffSession.upsertOne","StaffSession.deleteOne","StaffSession.deleteMany","StaffSession.groupBy","StaffSession.aggregate","StaffRefreshToken.findUnique","StaffRefreshToken.findUniqueOrThrow","StaffRefreshToken.findFirst","StaffRefreshToken.findFirstOrThrow","StaffRefreshToken.findMany","StaffRefreshToken.createOne","StaffRefreshToken.createMany","StaffRefreshToken.createManyAndReturn","StaffRefreshToken.updateOne","StaffRefreshToken.updateMany","StaffRefreshToken.updateManyAndReturn","StaffRefreshToken.upsertOne","StaffRefreshToken.deleteOne","StaffRefreshToken.deleteMany","StaffRefreshToken.groupBy","StaffRefreshToken.aggregate","StaffSetupToken.findUnique","StaffSetupToken.findUniqueOrThrow","StaffSetupToken.findFirst","StaffSetupToken.findFirstOrThrow","StaffSetupToken.findMany","StaffSetupToken.createOne","StaffSetupToken.createMany","StaffSetupToken.createManyAndReturn","StaffSetupToken.updateOne","StaffSetupToken.updateMany","StaffSetupToken.updateManyAndReturn","StaffSetupToken.upsertOne","StaffSetupToken.deleteOne","StaffSetupToken.deleteMany","StaffSetupToken.groupBy","StaffSetupToken.aggregate","StaffLoginAttempt.findUnique","StaffLoginAttempt.findUniqueOrThrow","StaffLoginAttempt.findFirst","StaffLoginAttempt.findFirstOrThrow","StaffLoginAttempt.findMany","StaffLoginAttempt.createOne","StaffLoginAttempt.createMany","StaffLoginAttempt.createManyAndReturn","StaffLoginAttempt.updateOne","StaffLoginAttempt.updateMany","StaffLoginAttempt.updateManyAndReturn","StaffLoginAttempt.upsertOne","StaffLoginAttempt.deleteOne","StaffLoginAttempt.deleteMany","StaffLoginAttempt.groupBy","StaffLoginAttempt.aggregate","FeatureFlag.findUnique","FeatureFlag.findUniqueOrThrow","FeatureFlag.findFirst","FeatureFlag.findFirstOrThrow","FeatureFlag.findMany","FeatureFlag.createOne","FeatureFlag.createMany","FeatureFlag.createManyAndReturn","FeatureFlag.updateOne","FeatureFlag.updateMany","FeatureFlag.updateManyAndReturn","FeatureFlag.upsertOne","FeatureFlag.deleteOne","FeatureFlag.deleteMany","FeatureFlag.groupBy","FeatureFlag.aggregate","passwordResets","emailChanges","membership","grants","members","exceptions","team","teams","invitations","memberships","User.findUnique","User.findUniqueOrThrow","User.findFirst","User.findFirstOrThrow","User.findMany","User.createOne","User.createMany","User.createManyAndReturn","User.updateOne","User.updateMany","User.updateManyAndReturn","User.upsertOne","User.deleteOne","User.deleteMany","User.groupBy","User.aggregate","Credential.findUnique","Credential.findUniqueOrThrow","Credential.findFirst","Credential.findFirstOrThrow","Credential.findMany","Credential.createOne","Credential.createMany","Credential.createManyAndReturn","Credential.updateOne","Credential.updateMany","Credential.updateManyAndReturn","Credential.upsertOne","Credential.deleteOne","Credential.deleteMany","Credential.groupBy","Credential.aggregate","MfaFactor.findUnique","MfaFactor.findUniqueOrThrow","MfaFactor.findFirst","MfaFactor.findFirstOrThrow","MfaFactor.findMany","MfaFactor.createOne","MfaFactor.createMany","MfaFactor.createManyAndReturn","MfaFactor.updateOne","MfaFactor.updateMany","MfaFactor.updateManyAndReturn","MfaFactor.upsertOne","MfaFactor.deleteOne","MfaFactor.deleteMany","MfaFactor.groupBy","MfaFactor.aggregate","RecoveryCode.findUnique","RecoveryCode.findUniqueOrThrow","RecoveryCode.findFirst","RecoveryCode.findFirstOrThrow","RecoveryCode.findMany","RecoveryCode.createOne","RecoveryCode.createMany","RecoveryCode.createManyAndReturn","RecoveryCode.updateOne","RecoveryCode.updateMany","RecoveryCode.updateManyAndReturn","RecoveryCode.upsertOne","RecoveryCode.deleteOne","RecoveryCode.deleteMany","RecoveryCode.groupBy","RecoveryCode.aggregate","Session.findUnique","Session.findUniqueOrThrow","Session.findFirst","Session.findFirstOrThrow","Session.findMany","Session.createOne","Session.createMany","Session.createManyAndReturn","Session.updateOne","Session.updateMany","Session.updateManyAndReturn","Session.upsertOne","Session.deleteOne","Session.deleteMany","Session.groupBy","Session.aggregate","RefreshToken.findUnique","RefreshToken.findUniqueOrThrow","RefreshToken.findFirst","RefreshToken.findFirstOrThrow","RefreshToken.findMany","RefreshToken.createOne","RefreshToken.createMany","RefreshToken.createManyAndReturn","RefreshToken.updateOne","RefreshToken.updateMany","RefreshToken.updateManyAndReturn","RefreshToken.upsertOne","RefreshToken.deleteOne","RefreshToken.deleteMany","RefreshToken.groupBy","RefreshToken.aggregate","Invitation.findUnique","Invitation.findUniqueOrThrow","Invitation.findFirst","Invitation.findFirstOrThrow","Invitation.findMany","Invitation.createOne","Invitation.createMany","Invitation.createManyAndReturn","Invitation.updateOne","Invitation.updateMany","Invitation.updateManyAndReturn","Invitation.upsertOne","Invitation.deleteOne","Invitation.deleteMany","Invitation.groupBy","Invitation.aggregate","PasswordReset.findUnique","PasswordReset.findUniqueOrThrow","PasswordReset.findFirst","PasswordReset.findFirstOrThrow","PasswordReset.findMany","PasswordReset.createOne","PasswordReset.createMany","PasswordReset.createManyAndReturn","PasswordReset.updateOne","PasswordReset.updateMany","PasswordReset.updateManyAndReturn","PasswordReset.upsertOne","PasswordReset.deleteOne","PasswordReset.deleteMany","PasswordReset.groupBy","PasswordReset.aggregate","EmailChange.findUnique","EmailChange.findUniqueOrThrow","EmailChange.findFirst","EmailChange.findFirstOrThrow","EmailChange.findMany","EmailChange.createOne","EmailChange.createMany","EmailChange.createManyAndReturn","EmailChange.updateOne","EmailChange.updateMany","EmailChange.updateManyAndReturn","EmailChange.upsertOne","EmailChange.deleteOne","EmailChange.deleteMany","EmailChange.groupBy","EmailChange.aggregate","LoginAttempt.findUnique","LoginAttempt.findUniqueOrThrow","LoginAttempt.findFirst","LoginAttempt.findFirstOrThrow","LoginAttempt.findMany","LoginAttempt.createOne","LoginAttempt.createMany","LoginAttempt.createManyAndReturn","LoginAttempt.updateOne","LoginAttempt.updateMany","LoginAttempt.updateManyAndReturn","LoginAttempt.upsertOne","LoginAttempt.deleteOne","LoginAttempt.deleteMany","LoginAttempt.groupBy","LoginAttempt.aggregate","Membership.findUnique","Membership.findUniqueOrThrow","Membership.findFirst","Membership.findFirstOrThrow","Membership.findMany","Membership.createOne","Membership.createMany","Membership.createManyAndReturn","Membership.updateOne","Membership.updateMany","Membership.updateManyAndReturn","Membership.upsertOne","Membership.deleteOne","Membership.deleteMany","Membership.groupBy","Membership.aggregate","Role.findUnique","Role.findUniqueOrThrow","Role.findFirst","Role.findFirstOrThrow","Role.findMany","Role.createOne","Role.createMany","Role.createManyAndReturn","Role.updateOne","Role.updateMany","Role.updateManyAndReturn","Role.upsertOne","Role.deleteOne","Role.deleteMany","Role.groupBy","Role.aggregate","RoleGrant.findUnique","RoleGrant.findUniqueOrThrow","RoleGrant.findFirst","RoleGrant.findFirstOrThrow","RoleGrant.findMany","RoleGrant.createOne","RoleGrant.createMany","RoleGrant.createManyAndReturn","RoleGrant.updateOne","RoleGrant.updateMany","RoleGrant.updateManyAndReturn","RoleGrant.upsertOne","RoleGrant.deleteOne","RoleGrant.deleteMany","RoleGrant.groupBy","RoleGrant.aggregate","MembershipRole.findUnique","MembershipRole.findUniqueOrThrow","MembershipRole.findFirst","MembershipRole.findFirstOrThrow","MembershipRole.findMany","MembershipRole.createOne","MembershipRole.createMany","MembershipRole.createManyAndReturn","MembershipRole.updateOne","MembershipRole.updateMany","MembershipRole.updateManyAndReturn","MembershipRole.upsertOne","MembershipRole.deleteOne","MembershipRole.deleteMany","MembershipRole.groupBy","MembershipRole.aggregate","MembershipException.findUnique","MembershipException.findUniqueOrThrow","MembershipException.findFirst","MembershipException.findFirstOrThrow","MembershipException.findMany","MembershipException.createOne","MembershipException.createMany","MembershipException.createManyAndReturn","MembershipException.updateOne","MembershipException.updateMany","MembershipException.updateManyAndReturn","MembershipException.upsertOne","MembershipException.deleteOne","MembershipException.deleteMany","MembershipException.groupBy","MembershipException.aggregate","legalEntity","branches","LegalEntity.findUnique","LegalEntity.findUniqueOrThrow","LegalEntity.findFirst","LegalEntity.findFirstOrThrow","LegalEntity.findMany","LegalEntity.createOne","LegalEntity.createMany","LegalEntity.createManyAndReturn","LegalEntity.updateOne","LegalEntity.updateMany","LegalEntity.updateManyAndReturn","LegalEntity.upsertOne","LegalEntity.deleteOne","LegalEntity.deleteMany","LegalEntity.groupBy","LegalEntity.aggregate","Branch.findUnique","Branch.findUniqueOrThrow","Branch.findFirst","Branch.findFirstOrThrow","Branch.findMany","Branch.createOne","Branch.createMany","Branch.createManyAndReturn","Branch.updateOne","Branch.updateMany","Branch.updateManyAndReturn","Branch.upsertOne","Branch.deleteOne","Branch.deleteMany","Branch.groupBy","Branch.aggregate","department","proposal","proposalLines","lines","annualBudget","budgetHead","annualLines","scenario","scenarioLines","budgetProposals","annualBudgetLines","Department.findUnique","Department.findUniqueOrThrow","Department.findFirst","Department.findFirstOrThrow","Department.findMany","Department.createOne","Department.createMany","Department.createManyAndReturn","Department.updateOne","Department.updateMany","Department.updateManyAndReturn","Department.upsertOne","Department.deleteOne","Department.deleteMany","Department.groupBy","Department.aggregate","Team.findUnique","Team.findUniqueOrThrow","Team.findFirst","Team.findFirstOrThrow","Team.findMany","Team.createOne","Team.createMany","Team.createManyAndReturn","Team.updateOne","Team.updateMany","Team.updateManyAndReturn","Team.upsertOne","Team.deleteOne","Team.deleteMany","Team.groupBy","Team.aggregate","TeamMember.findUnique","TeamMember.findUniqueOrThrow","TeamMember.findFirst","TeamMember.findFirstOrThrow","TeamMember.findMany","TeamMember.createOne","TeamMember.createMany","TeamMember.createManyAndReturn","TeamMember.updateOne","TeamMember.updateMany","TeamMember.updateManyAndReturn","TeamMember.upsertOne","TeamMember.deleteOne","TeamMember.deleteMany","TeamMember.groupBy","TeamMember.aggregate","Position.findUnique","Position.findUniqueOrThrow","Position.findFirst","Position.findFirstOrThrow","Position.findMany","Position.createOne","Position.createMany","Position.createManyAndReturn","Position.updateOne","Position.updateMany","Position.updateManyAndReturn","Position.upsertOne","Position.deleteOne","Position.deleteMany","Position.groupBy","Position.aggregate","Setting.findUnique","Setting.findUniqueOrThrow","Setting.findFirst","Setting.findFirstOrThrow","Setting.findMany","Setting.createOne","Setting.createMany","Setting.createManyAndReturn","Setting.updateOne","Setting.updateMany","Setting.updateManyAndReturn","Setting.upsertOne","Setting.deleteOne","Setting.deleteMany","Setting.groupBy","Setting.aggregate","AuditLog.findUnique","AuditLog.findUniqueOrThrow","AuditLog.findFirst","AuditLog.findFirstOrThrow","AuditLog.findMany","AuditLog.createOne","AuditLog.createMany","AuditLog.createManyAndReturn","AuditLog.updateOne","AuditLog.updateMany","AuditLog.updateManyAndReturn","AuditLog.upsertOne","AuditLog.deleteOne","AuditLog.deleteMany","AuditLog.groupBy","AuditLog.aggregate","OutboxEvent.findUnique","OutboxEvent.findUniqueOrThrow","OutboxEvent.findFirst","OutboxEvent.findFirstOrThrow","OutboxEvent.findMany","OutboxEvent.createOne","OutboxEvent.createMany","OutboxEvent.createManyAndReturn","OutboxEvent.updateOne","OutboxEvent.updateMany","OutboxEvent.updateManyAndReturn","OutboxEvent.upsertOne","OutboxEvent.deleteOne","OutboxEvent.deleteMany","OutboxEvent.groupBy","OutboxEvent.aggregate","ProcessedEvent.findUnique","ProcessedEvent.findUniqueOrThrow","ProcessedEvent.findFirst","ProcessedEvent.findFirstOrThrow","ProcessedEvent.findMany","ProcessedEvent.createOne","ProcessedEvent.createMany","ProcessedEvent.createManyAndReturn","ProcessedEvent.updateOne","ProcessedEvent.updateMany","ProcessedEvent.updateManyAndReturn","ProcessedEvent.upsertOne","ProcessedEvent.deleteOne","ProcessedEvent.deleteMany","ProcessedEvent.groupBy","ProcessedEvent.aggregate","party","contacts","addresses","supplier","items","item","unit","itemUnits","warehouse","document","moves","balances","itemLevels","stockDocuments","stockLines","priceList","prices","specialPrices","units","barcodes","warehouseLevels","alternative","alternatives","alternativeOf","catalogNumbers","customerProfile","supplierProfile","Party.findUnique","Party.findUniqueOrThrow","Party.findFirst","Party.findFirstOrThrow","Party.findMany","Party.createOne","Party.createMany","Party.createManyAndReturn","Party.updateOne","Party.updateMany","Party.updateManyAndReturn","Party.upsertOne","Party.deleteOne","Party.deleteMany","Party.groupBy","Party.aggregate","PartyRole.findUnique","PartyRole.findUniqueOrThrow","PartyRole.findFirst","PartyRole.findFirstOrThrow","PartyRole.findMany","PartyRole.createOne","PartyRole.createMany","PartyRole.createManyAndReturn","PartyRole.updateOne","PartyRole.updateMany","PartyRole.updateManyAndReturn","PartyRole.upsertOne","PartyRole.deleteOne","PartyRole.deleteMany","PartyRole.groupBy","PartyRole.aggregate","PartyContact.findUnique","PartyContact.findUniqueOrThrow","PartyContact.findFirst","PartyContact.findFirstOrThrow","PartyContact.findMany","PartyContact.createOne","PartyContact.createMany","PartyContact.createManyAndReturn","PartyContact.updateOne","PartyContact.updateMany","PartyContact.updateManyAndReturn","PartyContact.upsertOne","PartyContact.deleteOne","PartyContact.deleteMany","PartyContact.groupBy","PartyContact.aggregate","PartyAddress.findUnique","PartyAddress.findUniqueOrThrow","PartyAddress.findFirst","PartyAddress.findFirstOrThrow","PartyAddress.findMany","PartyAddress.createOne","PartyAddress.createMany","PartyAddress.createManyAndReturn","PartyAddress.updateOne","PartyAddress.updateMany","PartyAddress.updateManyAndReturn","PartyAddress.upsertOne","PartyAddress.deleteOne","PartyAddress.deleteMany","PartyAddress.groupBy","PartyAddress.aggregate","CustomerProfile.findUnique","CustomerProfile.findUniqueOrThrow","CustomerProfile.findFirst","CustomerProfile.findFirstOrThrow","CustomerProfile.findMany","CustomerProfile.createOne","CustomerProfile.createMany","CustomerProfile.createManyAndReturn","CustomerProfile.updateOne","CustomerProfile.updateMany","CustomerProfile.updateManyAndReturn","CustomerProfile.upsertOne","CustomerProfile.deleteOne","CustomerProfile.deleteMany","CustomerProfile.groupBy","CustomerProfile.aggregate","SupplierProfile.findUnique","SupplierProfile.findUniqueOrThrow","SupplierProfile.findFirst","SupplierProfile.findFirstOrThrow","SupplierProfile.findMany","SupplierProfile.createOne","SupplierProfile.createMany","SupplierProfile.createManyAndReturn","SupplierProfile.updateOne","SupplierProfile.updateMany","SupplierProfile.updateManyAndReturn","SupplierProfile.upsertOne","SupplierProfile.deleteOne","SupplierProfile.deleteMany","SupplierProfile.groupBy","SupplierProfile.aggregate","CostCentre.findUnique","CostCentre.findUniqueOrThrow","CostCentre.findFirst","CostCentre.findFirstOrThrow","CostCentre.findMany","CostCentre.createOne","CostCentre.createMany","CostCentre.createManyAndReturn","CostCentre.updateOne","CostCentre.updateMany","CostCentre.updateManyAndReturn","CostCentre.upsertOne","CostCentre.deleteOne","CostCentre.deleteMany","CostCentre.groupBy","CostCentre.aggregate","BudgetHead.findUnique","BudgetHead.findUniqueOrThrow","BudgetHead.findFirst","BudgetHead.findFirstOrThrow","BudgetHead.findMany","BudgetHead.createOne","BudgetHead.createMany","BudgetHead.createManyAndReturn","BudgetHead.updateOne","BudgetHead.updateMany","BudgetHead.updateManyAndReturn","BudgetHead.upsertOne","BudgetHead.deleteOne","BudgetHead.deleteMany","BudgetHead.groupBy","BudgetHead.aggregate","BudgetProposal.findUnique","BudgetProposal.findUniqueOrThrow","BudgetProposal.findFirst","BudgetProposal.findFirstOrThrow","BudgetProposal.findMany","BudgetProposal.createOne","BudgetProposal.createMany","BudgetProposal.createManyAndReturn","BudgetProposal.updateOne","BudgetProposal.updateMany","BudgetProposal.updateManyAndReturn","BudgetProposal.upsertOne","BudgetProposal.deleteOne","BudgetProposal.deleteMany","BudgetProposal.groupBy","BudgetProposal.aggregate","BudgetProposalLine.findUnique","BudgetProposalLine.findUniqueOrThrow","BudgetProposalLine.findFirst","BudgetProposalLine.findFirstOrThrow","BudgetProposalLine.findMany","BudgetProposalLine.createOne","BudgetProposalLine.createMany","BudgetProposalLine.createManyAndReturn","BudgetProposalLine.updateOne","BudgetProposalLine.updateMany","BudgetProposalLine.updateManyAndReturn","BudgetProposalLine.upsertOne","BudgetProposalLine.deleteOne","BudgetProposalLine.deleteMany","BudgetProposalLine.groupBy","BudgetProposalLine.aggregate","AnnualBudget.findUnique","AnnualBudget.findUniqueOrThrow","AnnualBudget.findFirst","AnnualBudget.findFirstOrThrow","AnnualBudget.findMany","AnnualBudget.createOne","AnnualBudget.createMany","AnnualBudget.createManyAndReturn","AnnualBudget.updateOne","AnnualBudget.updateMany","AnnualBudget.updateManyAndReturn","AnnualBudget.upsertOne","AnnualBudget.deleteOne","AnnualBudget.deleteMany","AnnualBudget.groupBy","AnnualBudget.aggregate","AnnualBudgetLine.findUnique","AnnualBudgetLine.findUniqueOrThrow","AnnualBudgetLine.findFirst","AnnualBudgetLine.findFirstOrThrow","AnnualBudgetLine.findMany","AnnualBudgetLine.createOne","AnnualBudgetLine.createMany","AnnualBudgetLine.createManyAndReturn","AnnualBudgetLine.updateOne","AnnualBudgetLine.updateMany","AnnualBudgetLine.updateManyAndReturn","AnnualBudgetLine.upsertOne","AnnualBudgetLine.deleteOne","AnnualBudgetLine.deleteMany","AnnualBudgetLine.groupBy","AnnualBudgetLine.aggregate","BudgetDistributionMethod.findUnique","BudgetDistributionMethod.findUniqueOrThrow","BudgetDistributionMethod.findFirst","BudgetDistributionMethod.findFirstOrThrow","BudgetDistributionMethod.findMany","BudgetDistributionMethod.createOne","BudgetDistributionMethod.createMany","BudgetDistributionMethod.createManyAndReturn","BudgetDistributionMethod.updateOne","BudgetDistributionMethod.updateMany","BudgetDistributionMethod.updateManyAndReturn","BudgetDistributionMethod.upsertOne","BudgetDistributionMethod.deleteOne","BudgetDistributionMethod.deleteMany","BudgetDistributionMethod.groupBy","BudgetDistributionMethod.aggregate","BudgetScenario.findUnique","BudgetScenario.findUniqueOrThrow","BudgetScenario.findFirst","BudgetScenario.findFirstOrThrow","BudgetScenario.findMany","BudgetScenario.createOne","BudgetScenario.createMany","BudgetScenario.createManyAndReturn","BudgetScenario.updateOne","BudgetScenario.updateMany","BudgetScenario.updateManyAndReturn","BudgetScenario.upsertOne","BudgetScenario.deleteOne","BudgetScenario.deleteMany","BudgetScenario.groupBy","BudgetScenario.aggregate","BudgetScenarioLine.findUnique","BudgetScenarioLine.findUniqueOrThrow","BudgetScenarioLine.findFirst","BudgetScenarioLine.findFirstOrThrow","BudgetScenarioLine.findMany","BudgetScenarioLine.createOne","BudgetScenarioLine.createMany","BudgetScenarioLine.createManyAndReturn","BudgetScenarioLine.updateOne","BudgetScenarioLine.updateMany","BudgetScenarioLine.updateManyAndReturn","BudgetScenarioLine.upsertOne","BudgetScenarioLine.deleteOne","BudgetScenarioLine.deleteMany","BudgetScenarioLine.groupBy","BudgetScenarioLine.aggregate","PriceList.findUnique","PriceList.findUniqueOrThrow","PriceList.findFirst","PriceList.findFirstOrThrow","PriceList.findMany","PriceList.createOne","PriceList.createMany","PriceList.createManyAndReturn","PriceList.updateOne","PriceList.updateMany","PriceList.updateManyAndReturn","PriceList.upsertOne","PriceList.deleteOne","PriceList.deleteMany","PriceList.groupBy","PriceList.aggregate","PriceListItem.findUnique","PriceListItem.findUniqueOrThrow","PriceListItem.findFirst","PriceListItem.findFirstOrThrow","PriceListItem.findMany","PriceListItem.createOne","PriceListItem.createMany","PriceListItem.createManyAndReturn","PriceListItem.updateOne","PriceListItem.updateMany","PriceListItem.updateManyAndReturn","PriceListItem.upsertOne","PriceListItem.deleteOne","PriceListItem.deleteMany","PriceListItem.groupBy","PriceListItem.aggregate","SpecialPrice.findUnique","SpecialPrice.findUniqueOrThrow","SpecialPrice.findFirst","SpecialPrice.findFirstOrThrow","SpecialPrice.findMany","SpecialPrice.createOne","SpecialPrice.createMany","SpecialPrice.createManyAndReturn","SpecialPrice.updateOne","SpecialPrice.updateMany","SpecialPrice.updateManyAndReturn","SpecialPrice.upsertOne","SpecialPrice.deleteOne","SpecialPrice.deleteMany","SpecialPrice.groupBy","SpecialPrice.aggregate","Unit.findUnique","Unit.findUniqueOrThrow","Unit.findFirst","Unit.findFirstOrThrow","Unit.findMany","Unit.createOne","Unit.createMany","Unit.createManyAndReturn","Unit.updateOne","Unit.updateMany","Unit.updateManyAndReturn","Unit.upsertOne","Unit.deleteOne","Unit.deleteMany","Unit.groupBy","Unit.aggregate","ItemCategory.findUnique","ItemCategory.findUniqueOrThrow","ItemCategory.findFirst","ItemCategory.findFirstOrThrow","ItemCategory.findMany","ItemCategory.createOne","ItemCategory.createMany","ItemCategory.createManyAndReturn","ItemCategory.updateOne","ItemCategory.updateMany","ItemCategory.updateManyAndReturn","ItemCategory.upsertOne","ItemCategory.deleteOne","ItemCategory.deleteMany","ItemCategory.groupBy","ItemCategory.aggregate","Item.findUnique","Item.findUniqueOrThrow","Item.findFirst","Item.findFirstOrThrow","Item.findMany","Item.createOne","Item.createMany","Item.createManyAndReturn","Item.updateOne","Item.updateMany","Item.updateManyAndReturn","Item.upsertOne","Item.deleteOne","Item.deleteMany","Item.groupBy","Item.aggregate","ItemUnit.findUnique","ItemUnit.findUniqueOrThrow","ItemUnit.findFirst","ItemUnit.findFirstOrThrow","ItemUnit.findMany","ItemUnit.createOne","ItemUnit.createMany","ItemUnit.createManyAndReturn","ItemUnit.updateOne","ItemUnit.updateMany","ItemUnit.updateManyAndReturn","ItemUnit.upsertOne","ItemUnit.deleteOne","ItemUnit.deleteMany","ItemUnit.groupBy","ItemUnit.aggregate","ItemBarcode.findUnique","ItemBarcode.findUniqueOrThrow","ItemBarcode.findFirst","ItemBarcode.findFirstOrThrow","ItemBarcode.findMany","ItemBarcode.createOne","ItemBarcode.createMany","ItemBarcode.createManyAndReturn","ItemBarcode.updateOne","ItemBarcode.updateMany","ItemBarcode.updateManyAndReturn","ItemBarcode.upsertOne","ItemBarcode.deleteOne","ItemBarcode.deleteMany","ItemBarcode.groupBy","ItemBarcode.aggregate","ItemWarehouse.findUnique","ItemWarehouse.findUniqueOrThrow","ItemWarehouse.findFirst","ItemWarehouse.findFirstOrThrow","ItemWarehouse.findMany","ItemWarehouse.createOne","ItemWarehouse.createMany","ItemWarehouse.createManyAndReturn","ItemWarehouse.updateOne","ItemWarehouse.updateMany","ItemWarehouse.updateManyAndReturn","ItemWarehouse.upsertOne","ItemWarehouse.deleteOne","ItemWarehouse.deleteMany","ItemWarehouse.groupBy","ItemWarehouse.aggregate","ItemAlternative.findUnique","ItemAlternative.findUniqueOrThrow","ItemAlternative.findFirst","ItemAlternative.findFirstOrThrow","ItemAlternative.findMany","ItemAlternative.createOne","ItemAlternative.createMany","ItemAlternative.createManyAndReturn","ItemAlternative.updateOne","ItemAlternative.updateMany","ItemAlternative.updateManyAndReturn","ItemAlternative.upsertOne","ItemAlternative.deleteOne","ItemAlternative.deleteMany","ItemAlternative.groupBy","ItemAlternative.aggregate","SupplierCatalogNumber.findUnique","SupplierCatalogNumber.findUniqueOrThrow","SupplierCatalogNumber.findFirst","SupplierCatalogNumber.findFirstOrThrow","SupplierCatalogNumber.findMany","SupplierCatalogNumber.createOne","SupplierCatalogNumber.createMany","SupplierCatalogNumber.createManyAndReturn","SupplierCatalogNumber.updateOne","SupplierCatalogNumber.updateMany","SupplierCatalogNumber.updateManyAndReturn","SupplierCatalogNumber.upsertOne","SupplierCatalogNumber.deleteOne","SupplierCatalogNumber.deleteMany","SupplierCatalogNumber.groupBy","SupplierCatalogNumber.aggregate","Warehouse.findUnique","Warehouse.findUniqueOrThrow","Warehouse.findFirst","Warehouse.findFirstOrThrow","Warehouse.findMany","Warehouse.createOne","Warehouse.createMany","Warehouse.createManyAndReturn","Warehouse.updateOne","Warehouse.updateMany","Warehouse.updateManyAndReturn","Warehouse.upsertOne","Warehouse.deleteOne","Warehouse.deleteMany","Warehouse.groupBy","Warehouse.aggregate","StockDocument.findUnique","StockDocument.findUniqueOrThrow","StockDocument.findFirst","StockDocument.findFirstOrThrow","StockDocument.findMany","StockDocument.createOne","StockDocument.createMany","StockDocument.createManyAndReturn","StockDocument.updateOne","StockDocument.updateMany","StockDocument.updateManyAndReturn","StockDocument.upsertOne","StockDocument.deleteOne","StockDocument.deleteMany","StockDocument.groupBy","StockDocument.aggregate","StockDocumentLine.findUnique","StockDocumentLine.findUniqueOrThrow","StockDocumentLine.findFirst","StockDocumentLine.findFirstOrThrow","StockDocumentLine.findMany","StockDocumentLine.createOne","StockDocumentLine.createMany","StockDocumentLine.createManyAndReturn","StockDocumentLine.updateOne","StockDocumentLine.updateMany","StockDocumentLine.updateManyAndReturn","StockDocumentLine.upsertOne","StockDocumentLine.deleteOne","StockDocumentLine.deleteMany","StockDocumentLine.groupBy","StockDocumentLine.aggregate","DocumentCounter.findUnique","DocumentCounter.findUniqueOrThrow","DocumentCounter.findFirst","DocumentCounter.findFirstOrThrow","DocumentCounter.findMany","DocumentCounter.createOne","DocumentCounter.createMany","DocumentCounter.createManyAndReturn","DocumentCounter.updateOne","DocumentCounter.updateMany","DocumentCounter.updateManyAndReturn","DocumentCounter.upsertOne","DocumentCounter.deleteOne","DocumentCounter.deleteMany","DocumentCounter.groupBy","DocumentCounter.aggregate","StockMove.findUnique","StockMove.findUniqueOrThrow","StockMove.findFirst","StockMove.findFirstOrThrow","StockMove.findMany","StockMove.createOne","StockMove.createMany","StockMove.createManyAndReturn","StockMove.updateOne","StockMove.updateMany","StockMove.updateManyAndReturn","StockMove.upsertOne","StockMove.deleteOne","StockMove.deleteMany","StockMove.groupBy","StockMove.aggregate","StockBalance.findUnique","StockBalance.findUniqueOrThrow","StockBalance.findFirst","StockBalance.findFirstOrThrow","StockBalance.findMany","StockBalance.createOne","StockBalance.createMany","StockBalance.createManyAndReturn","StockBalance.updateOne","StockBalance.updateMany","StockBalance.updateManyAndReturn","StockBalance.upsertOne","StockBalance.deleteOne","StockBalance.deleteMany","StockBalance.groupBy","StockBalance.aggregate","TenantModuleState.findUnique","TenantModuleState.findUniqueOrThrow","TenantModuleState.findFirst","TenantModuleState.findFirstOrThrow","TenantModuleState.findMany","TenantModuleState.createOne","TenantModuleState.createMany","TenantModuleState.createManyAndReturn","TenantModuleState.updateOne","TenantModuleState.updateMany","TenantModuleState.updateManyAndReturn","TenantModuleState.upsertOne","TenantModuleState.deleteOne","TenantModuleState.deleteMany","TenantModuleState.groupBy","TenantModuleState.aggregate","AND","OR","NOT","tenantId","moduleKey","status","version","lastRunAt","error","equals","in","notIn","lt","lte","gt","gte","contains","startsWith","endsWith","not","tenantId_moduleKey","itemId","warehouseId","quantity","averageCost","updatedAt","id","documentId","kind","unitCost","reference","note","movedAt","createdBy","series","last","tenantId_series","unitId","factor","baseQuantity","receivedQuantity","expectedQuantity","countedQuantity","sortOrder","number","toWarehouseId","reason","countScope","blind","value","decisionRemark","submittedAt","submittedBy","approvedAt","approvedBy","dispatchedAt","dispatchedBy","receivedAt","receivedBy","postedAt","postedBy","createdAt","updatedBy","code","name","type","branchId","archivedAt","every","some","none","tenantId_id","tenantId_code","supplierId","catalogNumber","description","alternativeId","matchPct","remarks","minQty","maxQty","reorderPoint","barcode","categoryId","otherName","manufacturer","purchaseUnitId","salesUnitId","preferredSupplierId","purchasePrice","salesPrice","weightKg","reorderLevel","parentId","decimals","partyId","minQuantity","price","discountPct","validFrom","validTo","priceListId","currency","basePriceListId","rounding","pricesIncludeTax","isDefault","scenarioId","budgetHeadId","departmentId","costCentreId","distributionMethodId","amount","months","notes","has","hasEvery","hasSome","fiscalYear","basedOnId","ratio","isMain","total","ratios","annualBudgetId","proposalId","title","remark","tenantId_fiscalYear","justification","decidedAt","decidedBy","supplierGroup","paymentTermsDays","leadTimeDays","rating","withholdingProfile","bankName","bankAccountTitle","bankAccountEncrypted","tenantId_partyId","customerGroup","creditLimit","creditHold","salesRepMembershipId","label","line1","line2","city","region","postalCode","country","position","email","phone","mobile","isPrimary","nationalIdEncrypted","nationalIdHash","ntn","strn","whatsapp","phoneKeys","website","tags","ownerMembershipId","tenantId_itemId_alternativeId","tenantId_barcode","tenantId_number","tenantId_itemId_warehouseId","tenantId_itemId_unitId","tenantId_supplierId_itemId","tenantId_supplierId_catalogNumber","tenantId_partyId_role","consumer","eventId","processedAt","tenantId_consumer_eventId","aggregateType","aggregateId","payload","occurredAt","attempts","lastError","string_contains","string_starts_with","string_ends_with","array_starts_with","array_ends_with","array_contains","at","actorMembershipId","actorStaffId","supportGrantId","action","recordType","recordId","before","after","ip","deviceId","correlationId","scopeType","scopeId","key","tenantId_scopeType_scopeId_moduleKey_key","grade","reportsToPositionId","teamId","membershipId","leadMembershipId","headMembershipId","tenantId_fiscalYear_departmentId","legalEntityId","address","timeZone","managerMembershipId","legalName","taxIds","baseCurrency","fiscalYearStartMonth","permissionKey","effect","scopeValues","expiresAt","roleId","thresholds","origin","templateKey","isCustomised","isProtected","tenantId_key","userId","displayName","primaryBranchId","employeeId","startsOn","endsOn","permissionsVersion","emailNormalized","success","newEmail","newEmailNormalized","tokenHash","usedAt","sentCount","acceptedAt","revokedAt","sessionId","familyId","issuedAt","audience","deviceLabel","client","userAgent","deviceHash","amr","mfaVerifiedAt","lastSeenAt","revokeReason","codeHash","secret","publicKey","lastUsedAt","confirmedAt","lastUsedStep","disabledAt","hash","algorithm","params","singleFactorOk","changedAt","accountKind","locale","lastSignInAt","tenantId_teamId_membershipId","tenantId_roleId_permissionKey","tenantId_membershipId_roleId","tenantId_userId","userId_kind","emailNormalized_accountKind","enabled","rules","seq","targetTenantId","targetType","targetId","result","prevHash","staffUserId","roleKey","assignedBy","assignedAt","mode","effectiveAt","requestedBy","appliedAt","limitKey","source","changedBy","featureKey","state","requestedAt","decisionNote","executedAt","staffUserId_roleKey","effectiveFrom","publishedAt","publishedBy","revision","country_version","definition","key_version","featureKeys","visibility","tier","resource","sensitive","removedAt","syncedAt","release","alwaysOn","requires","requiresAnyOf","recommends","conflicts","scopes","menu","icon","displayOrder","countries","statusOverride","category","groupName","domain","verifiedAt","certificateStatus","retiredAt","redirectsUntil","reusableAfter","slug","timezone","industryKey","templateVersion","isolationModel","databaseRef","ownerUserId","activatedAt","suspendedAt","terminatedAt","entitlementsVersion","tenantId_limitKey_source","tenantId_featureKey_source","is","isNot","connectOrCreate","upsert","createMany","set","disconnect","delete","connect","updateMany","deleteMany","push","increment","decrement","multiply","divide"]'),
  graph: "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_ACASMQAAmRQAIIQLAACYFAAwhQsAAEcAEIYLAACYFAAwiQsBALoRACGdC0AAuxEAIa8LAgDOEQAhwgsBANoRACHECwEAuhEAIc8LAQC8EQAh0AwBALoRACHtDAEAvBEAIcINQAC7EQAhww1AANsRACHMDQEAvBEAIc0NAgCkEgAh0A0BALoRACHRDQEAuhEAIQgxAADCHwAgnQsAAKgUACDCCwAAqBQAIM8LAACoFAAg7QwAAKgUACDCDQAAqBQAIMwNAACoFAAgzQ0AAKgUACADAAAARwAgAQAASAAwAgAAPwAgAwAAAEcAIAEAAEgAMAIAAD8AIAMAAABHACABAABIADACAAA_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_R4AIBoAAP4eACAbAACBHwAgHAAAgB8AIB0AAP8eACClCwAAqBQAIMILAACoFAAgtw0AAKgUACC4DQAAqBQAIA8NAADoEgAghAsAAIoUADCFCwAA7QEAEIYLAACKFAAwiQsBAKwRACGKCwEArBEAIZ0LQADBEQAhpQsBAMcRACHBC0AAwREAIcILAQDHEQAhmwwBAKwRACG2DUAAwREAIbcNQACtEQAhuA0BAMcRACG5DQIAyhEAIQMAAADaAQAgAQAA7AEAMBkAAO0BACADAAAA2gEAIAEAANsBADACAADXAQAgFLABAAD8EwAgsQEAAP0TACCECwAA-xMAMIULAACRAgAQhgsAAPsTADCJCwEAuhEAIZ4LAQAAAAGyCwEAuhEAIYYMQAC7EQAhhwwBANoRACG4DAAA6xIAIMYMAQC6EQAh5AxAANsRACGhDQEAuhEAIaINAQC6EQAhow0AAPASACCrDQEAuREAIbINQADbEQAhsw0BALwRACG0DUAAuxEAIQEAAADwAQAgCaIBAAD8EwAgpAEAAIkUACCECwAAiBQAMIULAADyAQAQhgsAAIgUADClDQEAuREAIaYNAQC6EQAhpw0BANoRACGoDUAA2xEAIQOiAQAA-R4AIKQBAAD8HgAgpw0AAKgUACAKogEAAPwTACCkAQAAiRQAIIQLAACIFAAwhQsAAPIBABCGCwAAiBQAMKUNAQC5EQAhpg0BALoRACGnDQEA2hEAIagNQADbEQAhtQ0AAIcUACADAAAA8gEAIAEAAPMBADACAAD0AQAgAwAAAPIBACABAADzAQAwAgAA9AEAIAEAAADyAQAgDKYBAAD8EwAghAsAAIYUADCFCwAA-AEAEIYLAACGFAAwngsBALkRACGgCwEAuhEAIewMAQC5EQAhjw0BALoRACGQDQEAuhEAIZENAADrEgAgkg0gAPsRACGTDUAA2xEAIQGmAQAA-R4AIA2mAQAA_BMAIIQLAACGFAAwhQsAAPgBABCGCwAAhhQAMJ4LAQAAAAGgCwEAuhEAIewMAQC5EQAhjw0BALoRACGQDQEAuhEAIZENAADrEgAgkg0gAPsRACGTDUAA2xEAIZsNAACFFAAgAwAAAPgBACABAAD5AQAwAgAA-gEAIA-mAQAA_BMAIIQLAACEFAAwhQsAAPwBABCGCwAAhBQAMJ4LAQC5EQAhoAsBALoRACHBC0AA2xEAIZUMAQC8EQAh7AwBALkRACGJDQABpRIAIYoNAAGlEgAhiw1AALsRACGMDUAAuxEAIY0NBADSEwAhjg1AALsRACEIpgEAAPkeACCVDAAAqBQAIIkNAACoFAAgig0AAKgUACCLDQAAqBQAIIwNAACoFAAgjQ0AAKgUACCODQAAqBQAIA-mAQAA_BMAIIQLAACEFAAwhQsAAPwBABCGCwAAhBQAMJ4LAQAAAAGgCwEAuhEAIcELQADbEQAhlQwBALwRACHsDAEAuREAIYkNAAGlEgAhig0AAaUSACGLDUAAuxEAIYwNQAC7EQAhjQ0EANITACGODUAAuxEAIQMAAAD8AQAgAQAA_QEAMAIAAP4BACAJpgEAAPwTACCECwAAgxQAMIULAACAAgAQhgsAAIMUADCeCwEAuREAIcELQADbEQAh7AwBALkRACH4DEAAuxEAIYgNAQC6EQAhAqYBAAD5HgAg-AwAAKgUACAJpgEAAPwTACCECwAAgxQAMIULAACAAgAQhgsAAIMUADCeCwEAAAABwQtAANsRACHsDAEAuREAIfgMQAC7EQAhiA0BALoRACEDAAAAgAIAIAEAAIECADACAACCAgAgEqYBAAD8EwAgqwEAAIIUACCECwAAgRQAMIULAACEAgAQhgsAAIEUADCeCwEAuREAIcELQADbEQAhywwBALwRACHkDEAA2xEAIewMAQC5EQAh-wxAALsRACGBDQEAuhEAIYINAQC8EQAhgw0BALwRACGEDQAAsBIAIIUNQAC7EQAhhg1AANsRACGHDQEAvBEAIQimAQAA-R4AIKsBAAD7HgAgywwAAKgUACD7DAAAqBQAIIINAACoFAAggw0AAKgUACCFDQAAqBQAIIcNAACoFAAgEqYBAAD8EwAgqwEAAIIUACCECwAAgRQAMIULAACEAgAQhgsAAIEUADCeCwEAAAABwQtAANsRACHLDAEAvBEAIeQMQADbEQAh7AwBALkRACH7DEAAuxEAIYENAQC6EQAhgg0BALwRACGDDQEAvBEAIYQNAACwEgAghQ1AALsRACGGDUAA2xEAIYcNAQC8EQAhAwAAAIQCACABAACFAgAwAgAAhgIAIAyqAQAAgBQAIIQLAAD_EwAwhQsAAIgCABCGCwAA_xMAMJ4LAQC5EQAh5AxAANsRACH3DAEAuhEAIfgMQAC7EQAh-wxAALsRACH8DAEAuREAIf0MAQC5EQAh_gxAANsRACEDqgEAAPoeACD4DAAAqBQAIPsMAACoFAAgDKoBAACAFAAghAsAAP8TADCFCwAAiAIAEIYLAAD_EwAwngsBAAAAAeQMQADbEQAh9wwBAAAAAfgMQAC7EQAh-wxAALsRACH8DAEAuREAIf0MAQC5EQAh_gxAANsRACEDAAAAiAIAIAEAAIkCADACAACKAgAgAQAAAIgCACALpgEAAPwTACCECwAA_hMAMIULAACNAgAQhgsAAP4TADCeCwEAuREAIaALAQC6EQAhwQtAANsRACHkDEAA2xEAIewMAQC5EQAh9wwBALoRACH4DEAAuxEAIQKmAQAA-R4AIPgMAACoFAAgC6YBAAD8EwAghAsAAP4TADCFCwAAjQIAEIYLAAD-EwAwngsBAAAAAaALAQC6EQAhwQtAANsRACHkDEAA2xEAIewMAQC5EQAh9wwBAAAAAfgMQAC7EQAhAwAAAI0CACABAACOAgAwAgAAjwIAIBSwAQAA_BMAILEBAAD9EwAghAsAAPsTADCFCwAAkQIAEIYLAAD7EwAwiQsBALoRACGeCwEAuREAIbILAQC6EQAhhgxAALsRACGHDAEA2hEAIbgMAADrEgAgxgwBALoRACHkDEAA2xEAIaENAQC6EQAhog0BALoRACGjDQAA8BIAIKsNAQC5EQAhsg1AANsRACGzDQEAvBEAIbQNQAC7EQAhB7ABAAD5HgAgsQEAAPkeACCGDAAAqBQAIIcMAACoFAAgow0AAKgUACCzDQAAqBQAILQNAACoFAAgAwAAAJECACABAACSAgAwAgAA8AEAIAMAAACRAgAgAQAAkgIAMAIAAPABACABAAAA8gEAIAEAAAD4AQAgAQAAAPwBACABAAAAgAIAIAEAAACEAgAgAQAAAI0CACABAAAAkQIAIAEAAACRAgAgFKUBAADtEwAgpwEAAPATACCoAQAA8RMAIKkBAADyEwAgrAEAAPMTACCtAQAA9BMAIK4BAAD1EwAgrwEAAPUTACCECwAA7xMAMIULAACdAgAQhgsAAO8TADCJCwEAuhEAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIcELQADbEQAhxAsBALoRACGdDAEAuhEAIfMMAQC6EQAhlg1AALsRACEBAAAAnQIAIAEAAADwAQAgAwAAAJECACABAACSAgAwAgAA8AEAIAMAAACRAgAgAQAAkgIAMAIAAPABACADAAAAkQIAIAEAAJICADACAADwAQAgEbABAACIHgAgsQEAAJMeACCJCwEAAAABngsBAAAAAbILAQAAAAGGDEAAAAABhwwBAAAAAbgMgAAAAAHGDAEAAAAB5AxAAAAAAaENAQAAAAGiDQEAAAABow2AAAAAAasNAQAAAAGyDUAAAAABsw0BAAAAAbQNQAAAAAEBDQAAowIAIA-JCwEAAAABngsBAAAAAbILAQAAAAGGDEAAAAABhwwBAAAAAbgMgAAAAAHGDAEAAAAB5AxAAAAAAaENAQAAAAGiDQEAAAABow2AAAAAAasNAQAAAAGyDUAAAAABsw0BAAAAAbQNQAAAAAEBDQAApQIAMAENAAClAgAwAQAAAJ0CACARsAEAAIYeACCxAQAAkR4AIIkLAQCsFAAhngsBAKwUACGyCwEArBQAIYYMQACtFAAhhwwBAK4UACG4DIAAAAABxgwBAKwUACHkDEAAtRQAIaENAQCsFAAhog0BAKwUACGjDYAAAAABqw0BAKwUACGyDUAAtRQAIbMNAQCuFAAhtA1AAK0UACECAAAA8AEAIA0AAKkCACAPiQsBAKwUACGeCwEArBQAIbILAQCsFAAhhgxAAK0UACGHDAEArhQAIbgMgAAAAAHGDAEArBQAIeQMQAC1FAAhoQ0BAKwUACGiDQEArBQAIaMNgAAAAAGrDQEArBQAIbINQAC1FAAhsw0BAK4UACG0DUAArRQAIQIAAACRAgAgDQAAqwIAIAIAAACRAgAgDQAAqwIAIAEAAACdAgAgAwAAAPABACAUAACjAgAgFQAAqQIAIAEAAADwAQAgAQAAAJECACAIBwAA9h4AIBwAAPgeACAdAAD3HgAghgwAAKgUACCHDAAAqBQAIKMNAACoFAAgsw0AAKgUACC0DQAAqBQAIBKECwAA-hMAMIULAACzAgAQhgsAAPoTADCJCwEArBEAIZ4LAQCrEQAhsgsBAKwRACGGDEAArREAIYcMAQDHEQAhuAwAAOgSACDGDAEArBEAIeQMQADBEQAhoQ0BAKwRACGiDQEArBEAIaMNAADtEgAgqw0BAKsRACGyDUAAwREAIbMNAQCuEQAhtA1AAK0RACEDAAAAkQIAIAEAALICADAZAACzAgAgAwAAAJECACABAACSAgAwAgAA8AEAIAEAAAAJACABAAAACQAgAwAAAAcAIAEAAAgAMAIAAAkAIAMAAAAHACABAAAIADACAAAJACADAAAABwAgAQAACAAwAgAACQAgCwMAAPUeACAGgAAAAAGHCwEAAAABsgsBAAAAAecLQAAAAAHoC0AAAAABkw1AAAAAAa4NAQAAAAGvDQEAAAABsA0BAAAAAbENAQAAAAEBDQAAuwIAIAoGgAAAAAGHCwEAAAABsgsBAAAAAecLQAAAAAHoC0AAAAABkw1AAAAAAa4NAQAAAAGvDQEAAAABsA0BAAAAAbENAQAAAAEBDQAAvQIAMAENAAC9AgAwCwMAAPQeACAGgAAAAAGHCwEArBQAIbILAQCuFAAh5wtAALUUACHoC0AArRQAIZMNQAC1FAAhrg0BAKwUACGvDQEArBQAIbANAQCsFAAhsQ0BAKwUACECAAAACQAgDQAAwAIAIAoGgAAAAAGHCwEArBQAIbILAQCuFAAh5wtAALUUACHoC0AArRQAIZMNQAC1FAAhrg0BAKwUACGvDQEArBQAIbANAQCsFAAhsQ0BAKwUACECAAAABwAgDQAAwgIAIAIAAAAHACANAADCAgAgAwAAAAkAIBQAALsCACAVAADAAgAgAQAAAAkAIAEAAAAHACAFBwAA8R4AIBwAAPMeACAdAADyHgAgsgsAAKgUACDoCwAAqBQAIA0GAADoEgAghAsAAPkTADCFCwAAyQIAEIYLAAD5EwAwhwsBAKsRACGyCwEArhEAIecLQADBEQAh6AtAAK0RACGTDUAAwREAIa4NAQCsEQAhrw0BAKsRACGwDQEArBEAIbENAQCsEQAhAwAAAAcAIAEAAMgCADAZAADJAgAgAwAAAAcAIAEAAAgAMAIAAAkAIAEAAAANACABAAAADQAgAwAAAAsAIAEAAAwAMAIAAA0AIAMAAAALACABAAAMADACAAANACADAAAACwAgAQAADAAwAgAADQAgCQMAAPAeACCHCwEAAAABsgsBAAAAAbULBAAAAAHoC0AAAAABkw1AAAAAAa0NAQAAAAGuDQEAAAABrw0BAAAAAQENAADRAgAgCIcLAQAAAAGyCwEAAAABtQsEAAAAAegLQAAAAAGTDUAAAAABrQ0BAAAAAa4NAQAAAAGvDQEAAAABAQ0AANMCADABDQAA0wIAMAkDAADvHgAghwsBAKwUACGyCwEArhQAIbULBADTHQAh6AtAAK0UACGTDUAAtRQAIa0NAQCsFAAhrg0BAKwUACGvDQEArBQAIQIAAAANACANAADWAgAgCIcLAQCsFAAhsgsBAK4UACG1CwQA0x0AIegLQACtFAAhkw1AALUUACGtDQEArBQAIa4NAQCsFAAhrw0BAKwUACECAAAACwAgDQAA2AIAIAIAAAALACANAADYAgAgAwAAAA0AIBQAANECACAVAADWAgAgAQAAAA0AIAEAAAALACAHBwAA6h4AIBoAAOseACAbAADuHgAgHAAA7R4AIB0AAOweACCyCwAAqBQAIOgLAACoFAAgC4QLAAD4EwAwhQsAAN8CABCGCwAA-BMAMIcLAQCrEQAhsgsBAK4RACG1CwQA4RMAIegLQACtEQAhkw1AAMERACGtDQEArBEAIa4NAQCsEQAhrw0BAKsRACEDAAAACwAgAQAA3gIAMBkAAN8CACADAAAACwAgAQAADAAwAgAADQAgDd0GAADrEgAghAsAAPcTADCFCwAA5QIAEIYLAAD3EwAwhwsBALkRACGeCwEAAAABsgsBALoRACG6CwEA2hEAIcELQADbEQAhqQ0BALoRACGqDUAA2xEAIasNAQC5EQAhrA1AALsRACEBAAAA4gIAIAEAAADiAgAgDd0GAADrEgAghAsAAPcTADCFCwAA5QIAEIYLAAD3EwAwhwsBALkRACGeCwEAuREAIbILAQC6EQAhugsBANoRACHBC0AA2xEAIakNAQC6EQAhqg1AANsRACGrDQEAuREAIawNQAC7EQAhAroLAACoFAAgrA0AAKgUACADAAAA5QIAIAEAAOYCADACAADiAgAgAwAAAOUCACABAADmAgAwAgAA4gIAIAMAAADlAgAgAQAA5gIAMAIAAOICACAK3QaAAAAAAYcLAQAAAAGeCwEAAAABsgsBAAAAAboLAQAAAAHBC0AAAAABqQ0BAAAAAaoNQAAAAAGrDQEAAAABrA1AAAAAAQENAADqAgAgCt0GgAAAAAGHCwEAAAABngsBAAAAAbILAQAAAAG6CwEAAAABwQtAAAAAAakNAQAAAAGqDUAAAAABqw0BAAAAAawNQAAAAAEBDQAA7AIAMAENAADsAgAwCt0GgAAAAAGHCwEArBQAIZ4LAQCsFAAhsgsBAKwUACG6CwEArhQAIcELQAC1FAAhqQ0BAKwUACGqDUAAtRQAIasNAQCsFAAhrA1AAK0UACECAAAA4gIAIA0AAO8CACAK3QaAAAAAAYcLAQCsFAAhngsBAKwUACGyCwEArBQAIboLAQCuFAAhwQtAALUUACGpDQEArBQAIaoNQAC1FAAhqw0BAKwUACGsDUAArRQAIQIAAADlAgAgDQAA8QIAIAIAAADlAgAgDQAA8QIAIAMAAADiAgAgFAAA6gIAIBUAAO8CACABAAAA4gIAIAEAAADlAgAgBQcAAOceACAcAADpHgAgHQAA6B4AILoLAACoFAAgrA0AAKgUACAN3QYAAOgSACCECwAA9hMAMIULAAD4AgAQhgsAAPYTADCHCwEAqxEAIZ4LAQCrEQAhsgsBAKwRACG6CwEAxxEAIcELQADBEQAhqQ0BAKwRACGqDUAAwREAIasNAQCrEQAhrA1AAK0RACEDAAAA5QIAIAEAAPcCADAZAAD4AgAgAwAAAOUCACABAADmAgAwAgAA4gIAIBSlAQAA7RMAIKcBAADwEwAgqAEAAPETACCpAQAA8hMAIKwBAADzEwAgrQEAAPQTACCuAQAA9RMAIK8BAAD1EwAghAsAAO8TADCFCwAAnQIAEIYLAADvEwAwiQsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBAAAAAcELQADbEQAhxAsBALoRACGdDAEAuhEAIfMMAQAAAAGWDUAAuxEAIQEAAAD7AgAgAQAAAPsCACAJpQEAAO0dACCnAQAA4R4AIKgBAADiHgAgqQEAAOMeACCsAQAA5B4AIK0BAADlHgAgrgEAAOYeACCvAQAA5h4AIJYNAACoFAAgAwAAAJ0CACABAAD-AgAwAgAA-wIAIAMAAACdAgAgAQAA_gIAMAIAAPsCACADAAAAnQIAIAEAAP4CADACAAD7AgAgEaUBAADZHgAgpwEAANoeACCoAQAA2x4AIKkBAADcHgAgrAEAAN0eACCtAQAA3h4AIK4BAADfHgAgrwEAAOAeACCJCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABwQtAAAAAAcQLAQAAAAGdDAEAAAAB8wwBAAAAAZYNQAAAAAEBDQAAggMAIAmJCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABwQtAAAAAAcQLAQAAAAGdDAEAAAAB8wwBAAAAAZYNQAAAAAEBDQAAhAMAMAENAACEAwAwEaUBAADzHQAgpwEAAPQdACCoAQAA9R0AIKkBAAD2HQAgrAEAAPcdACCtAQAA-B0AIK4BAAD5HQAgrwEAAPodACCJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIcELQAC1FAAhxAsBAKwUACGdDAEArBQAIfMMAQCsFAAhlg1AAK0UACECAAAA-wIAIA0AAIcDACAJiQsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACHBC0AAtRQAIcQLAQCsFAAhnQwBAKwUACHzDAEArBQAIZYNQACtFAAhAgAAAJ0CACANAACJAwAgAgAAAJ0CACANAACJAwAgAwAAAPsCACAUAACCAwAgFQAAhwMAIAEAAAD7AgAgAQAAAJ0CACAGBwAA7h0AIBoAAO8dACAbAADyHQAgHAAA8R0AIB0AAPAdACCWDQAAqBQAIAyECwAA7hMAMIULAACQAwAQhgsAAO4TADCJCwEArBEAIYoLAgDKEQAhnQtAAMERACGeCwEAqxEAIcELQADBEQAhxAsBAKwRACGdDAEArBEAIfMMAQCsEQAhlg1AAK0RACEDAAAAnQIAIAEAAI8DADAZAACQAwAgAwAAAJ0CACABAAD-AgAwAgAA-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-gEAIAMAAAD4AQAgAQAA-QEAMAIAAPoBACADAAAA-AEAIAEAAPkBADACAAD6AQAgAwAAAPgBACABAAD5AQAwAgAA-gEAIAmmAQAAzR0AIJ4LAQAAAAGgCwEAAAAB7AwBAAAAAY8NAQAAAAGQDQEAAAABkQ2AAAAAAZINIAAAAAGTDUAAAAABAQ0AAOADACAIngsBAAAAAaALAQAAAAHsDAEAAAABjw0BAAAAAZANAQAAAAGRDYAAAAABkg0gAAAAAZMNQAAAAAEBDQAA4gMAMAENAADiAwAwCaYBAADMHQAgngsBAKwUACGgCwEArBQAIewMAQCsFAAhjw0BAKwUACGQDQEArBQAIZENgAAAAAGSDSAA3BQAIZMNQAC1FAAhAgAAAPoBACANAADlAwAgCJ4LAQCsFAAhoAsBAKwUACHsDAEArBQAIY8NAQCsFAAhkA0BAKwUACGRDYAAAAABkg0gANwUACGTDUAAtRQAIQIAAAD4AQAgDQAA5wMAIAIAAAD4AQAgDQAA5wMAIAMAAAD6AQAgFAAA4AMAIBUAAOUDACABAAAA-gEAIAEAAAD4AQAgAwcAAMkdACAcAADLHQAgHQAAyh0AIAuECwAA3xMAMIULAADuAwAQhgsAAN8TADCeCwEAqxEAIaALAQCsEQAh7AwBAKsRACGPDQEArBEAIZANAQCsEQAhkQ0AAOgSACCSDSAA1REAIZMNQADBEQAhAwAAAPgBACABAADtAwAwGQAA7gMAIAMAAAD4AQAgAQAA-QEAMAIAAPoBACABAAAA_gEAIAEAAAD-AQAgAwAAAPwBACABAAD9AQAwAgAA_gEAIAMAAAD8AQAgAQAA_QEAMAIAAP4BACADAAAA_AEAIAEAAP0BADACAAD-AQAgDKYBAADIHQAgngsBAAAAAaALAQAAAAHBC0AAAAABlQwBAAAAAewMAQAAAAGJDQABAAABig0AAQAAAYsNQAAAAAGMDUAAAAABjQ0EAAAAAY4NQAAAAAEBDQAA9gMAIAueCwEAAAABoAsBAAAAAcELQAAAAAGVDAEAAAAB7AwBAAAAAYkNAAEAAAGKDQABAAABiw1AAAAAAYwNQAAAAAGNDQQAAAABjg1AAAAAAQENAAD4AwAwAQ0AAPgDADAMpgEAAMcdACCeCwEArBQAIaALAQCsFAAhwQtAALUUACGVDAEArhQAIewMAQCsFAAhiQ0AAYMZACGKDQABgxkAIYsNQACtFAAhjA1AAK0UACGNDQQAmhwAIY4NQACtFAAhAgAAAP4BACANAAD7AwAgC54LAQCsFAAhoAsBAKwUACHBC0AAtRQAIZUMAQCuFAAh7AwBAKwUACGJDQABgxkAIYoNAAGDGQAhiw1AAK0UACGMDUAArRQAIY0NBACaHAAhjg1AAK0UACECAAAA_AEAIA0AAP0DACACAAAA_AEAIA0AAP0DACADAAAA_gEAIBQAAPYDACAVAAD7AwAgAQAAAP4BACABAAAA_AEAIAwHAADCHQAgGgAAwx0AIBsAAMYdACAcAADFHQAgHQAAxB0AIJUMAACoFAAgiQ0AAKgUACCKDQAAqBQAIIsNAACoFAAgjA0AAKgUACCNDQAAqBQAII4NAACoFAAgDoQLAADeEwAwhQsAAIQEABCGCwAA3hMAMJ4LAQCrEQAhoAsBAKwRACHBC0AAwREAIZUMAQCuEQAh7AwBAKsRACGJDQABnBIAIYoNAAGcEgAhiw1AAK0RACGMDUAArREAIY0NBACrEwAhjg1AAK0RACEDAAAA_AEAIAEAAIMEADAZAACEBAAgAwAAAPwBACABAAD9AQAwAgAA_gEAIAEAAACCAgAgAQAAAIICACADAAAAgAIAIAEAAIECADACAACCAgAgAwAAAIACACABAACBAgAwAgAAggIAIAMAAACAAgAgAQAAgQIAMAIAAIICACAGpgEAAMEdACCeCwEAAAABwQtAAAAAAewMAQAAAAH4DEAAAAABiA0BAAAAAQENAACMBAAgBZ4LAQAAAAHBC0AAAAAB7AwBAAAAAfgMQAAAAAGIDQEAAAABAQ0AAI4EADABDQAAjgQAMAamAQAAwB0AIJ4LAQCsFAAhwQtAALUUACHsDAEArBQAIfgMQACtFAAhiA0BAKwUACECAAAAggIAIA0AAJEEACAFngsBAKwUACHBC0AAtRQAIewMAQCsFAAh-AxAAK0UACGIDQEArBQAIQIAAACAAgAgDQAAkwQAIAIAAACAAgAgDQAAkwQAIAMAAACCAgAgFAAAjAQAIBUAAJEEACABAAAAggIAIAEAAACAAgAgBAcAAL0dACAcAAC_HQAgHQAAvh0AIPgMAACoFAAgCIQLAADdEwAwhQsAAJoEABCGCwAA3RMAMJ4LAQCrEQAhwQtAAMERACHsDAEAqxEAIfgMQACtEQAhiA0BAKwRACEDAAAAgAIAIAEAAJkEADAZAACaBAAgAwAAAIACACABAACBAgAwAgAAggIAIAEAAACGAgAgAQAAAIYCACADAAAAhAIAIAEAAIUCADACAACGAgAgAwAAAIQCACABAACFAgAwAgAAhgIAIAMAAACEAgAgAQAAhQIAMAIAAIYCACAPpgEAALsdACCrAQAAvB0AIJ4LAQAAAAHBC0AAAAABywwBAAAAAeQMQAAAAAHsDAEAAAAB-wxAAAAAAYENAQAAAAGCDQEAAAABgw0BAAAAAYQNAAC6HQAghQ1AAAAAAYYNQAAAAAGHDQEAAAABAQ0AAKIEACANngsBAAAAAcELQAAAAAHLDAEAAAAB5AxAAAAAAewMAQAAAAH7DEAAAAABgQ0BAAAAAYINAQAAAAGDDQEAAAABhA0AALodACCFDUAAAAABhg1AAAAAAYcNAQAAAAEBDQAApAQAMAENAACkBAAwD6YBAACsHQAgqwEAAK0dACCeCwEArBQAIcELQAC1FAAhywwBAK4UACHkDEAAtRQAIewMAQCsFAAh-wxAAK0UACGBDQEArBQAIYINAQCuFAAhgw0BAK4UACGEDQAAqx0AIIUNQACtFAAhhg1AALUUACGHDQEArhQAIQIAAACGAgAgDQAApwQAIA2eCwEArBQAIcELQAC1FAAhywwBAK4UACHkDEAAtRQAIewMAQCsFAAh-wxAAK0UACGBDQEArBQAIYINAQCuFAAhgw0BAK4UACGEDQAAqx0AIIUNQACtFAAhhg1AALUUACGHDQEArhQAIQIAAACEAgAgDQAAqQQAIAIAAACEAgAgDQAAqQQAIAMAAACGAgAgFAAAogQAIBUAAKcEACABAAAAhgIAIAEAAACEAgAgCQcAAKgdACAcAACqHQAgHQAAqR0AIMsMAACoFAAg-wwAAKgUACCCDQAAqBQAIIMNAACoFAAghQ0AAKgUACCHDQAAqBQAIBCECwAA3BMAMIULAACwBAAQhgsAANwTADCeCwEAqxEAIcELQADBEQAhywwBAK4RACHkDEAAwREAIewMAQCrEQAh-wxAAK0RACGBDQEArBEAIYINAQCuEQAhgw0BAK4RACGEDQAAsBIAIIUNQACtEQAhhg1AAMERACGHDQEArhEAIQMAAACEAgAgAQAArwQAMBkAALAEACADAAAAhAIAIAEAAIUCADACAACGAgAgAQAAAIoCACABAAAAigIAIAMAAACIAgAgAQAAiQIAMAIAAIoCACADAAAAiAIAIAEAAIkCADACAACKAgAgAwAAAIgCACABAACJAgAwAgAAigIAIAmqAQAApx0AIJ4LAQAAAAHkDEAAAAAB9wwBAAAAAfgMQAAAAAH7DEAAAAAB_AwBAAAAAf0MAQAAAAH-DEAAAAABAQ0AALgEACAIngsBAAAAAeQMQAAAAAH3DAEAAAAB-AxAAAAAAfsMQAAAAAH8DAEAAAAB_QwBAAAAAf4MQAAAAAEBDQAAugQAMAENAAC6BAAwCaoBAACmHQAgngsBAKwUACHkDEAAtRQAIfcMAQCsFAAh-AxAAK0UACH7DEAArRQAIfwMAQCsFAAh_QwBAKwUACH-DEAAtRQAIQIAAACKAgAgDQAAvQQAIAieCwEArBQAIeQMQAC1FAAh9wwBAKwUACH4DEAArRQAIfsMQACtFAAh_AwBAKwUACH9DAEArBQAIf4MQAC1FAAhAgAAAIgCACANAAC_BAAgAgAAAIgCACANAAC_BAAgAwAAAIoCACAUAAC4BAAgFQAAvQQAIAEAAACKAgAgAQAAAIgCACAFBwAAox0AIBwAAKUdACAdAACkHQAg-AwAAKgUACD7DAAAqBQAIAuECwAA2xMAMIULAADGBAAQhgsAANsTADCeCwEAqxEAIeQMQADBEQAh9wwBAKwRACH4DEAArREAIfsMQACtEQAh_AwBAKsRACH9DAEAqxEAIf4MQADBEQAhAwAAAIgCACABAADFBAAwGQAAxgQAIAMAAACIAgAgAQAAiQIAMAIAAIoCACABAAAAjwIAIAEAAACPAgAgAwAAAI0CACABAACOAgAwAgAAjwIAIAMAAACNAgAgAQAAjgIAMAIAAI8CACADAAAAjQIAIAEAAI4CADACAACPAgAgCKYBAACiHQAgngsBAAAAAaALAQAAAAHBC0AAAAAB5AxAAAAAAewMAQAAAAH3DAEAAAAB-AxAAAAAAQENAADOBAAgB54LAQAAAAGgCwEAAAABwQtAAAAAAeQMQAAAAAHsDAEAAAAB9wwBAAAAAfgMQAAAAAEBDQAA0AQAMAENAADQBAAwCKYBAAChHQAgngsBAKwUACGgCwEArBQAIcELQAC1FAAh5AxAALUUACHsDAEArBQAIfcMAQCsFAAh-AxAAK0UACECAAAAjwIAIA0AANMEACAHngsBAKwUACGgCwEArBQAIcELQAC1FAAh5AxAALUUACHsDAEArBQAIfcMAQCsFAAh-AxAAK0UACECAAAAjQIAIA0AANUEACACAAAAjQIAIA0AANUEACADAAAAjwIAIBQAAM4EACAVAADTBAAgAQAAAI8CACABAAAAjQIAIAQHAACeHQAgHAAAoB0AIB0AAJ8dACD4DAAAqBQAIAqECwAA2hMAMIULAADcBAAQhgsAANoTADCeCwEAqxEAIaALAQCsEQAhwQtAAMERACHkDEAAwREAIewMAQCrEQAh9wwBAKwRACH4DEAArREAIQMAAACNAgAgAQAA2wQAMBkAANwEACADAAAAjQIAIAEAAI4CADACAACPAgAgCYQLAADZEwAwhQsAAOIEABCGCwAA2RMAMJ4LAQAAAAGyCwEAvBEAIcIMQADbEQAhywwBALwRACHzDAEAuhEAIfQMIAD7EQAhAQAAAN8EACABAAAA3wQAIAmECwAA2RMAMIULAADiBAAQhgsAANkTADCeCwEAuREAIbILAQC8EQAhwgxAANsRACHLDAEAvBEAIfMMAQC6EQAh9AwgAPsRACECsgsAAKgUACDLDAAAqBQAIAMAAADiBAAgAQAA4wQAMAIAAN8EACADAAAA4gQAIAEAAOMEADACAADfBAAgAwAAAOIEACABAADjBAAwAgAA3wQAIAaeCwEAAAABsgsBAAAAAcIMQAAAAAHLDAEAAAAB8wwBAAAAAfQMIAAAAAEBDQAA5wQAIAaeCwEAAAABsgsBAAAAAcIMQAAAAAHLDAEAAAAB8wwBAAAAAfQMIAAAAAEBDQAA6QQAMAENAADpBAAwBp4LAQCsFAAhsgsBAK4UACHCDEAAtRQAIcsMAQCuFAAh8wwBAKwUACH0DCAA3BQAIQIAAADfBAAgDQAA7AQAIAaeCwEArBQAIbILAQCuFAAhwgxAALUUACHLDAEArhQAIfMMAQCsFAAh9AwgANwUACECAAAA4gQAIA0AAO4EACACAAAA4gQAIA0AAO4EACADAAAA3wQAIBQAAOcEACAVAADsBAAgAQAAAN8EACABAAAA4gQAIAUHAACbHQAgHAAAnR0AIB0AAJwdACCyCwAAqBQAIMsMAACoFAAgCYQLAADYEwAwhQsAAPUEABCGCwAA2BMAMJ4LAQCrEQAhsgsBAK4RACHCDEAAwREAIcsMAQCuEQAh8wwBAKwRACH0DCAA1REAIQMAAADiBAAgAQAA9AQAMBkAAPUEACADAAAA4gQAIAEAAOMEADACAADfBAAgCYQLAADXEwAwhQsAAPsEABCGCwAA1xMAMJ0LQADbEQAhwgsBANoRACHPCwEAuhEAIdAMAQAAAAGdDSAA-xEAIZ4NAADrEgAgAQAAAPgEACABAAAA-AQAIAmECwAA1xMAMIULAAD7BAAQhgsAANcTADCdC0AA2xEAIcILAQDaEQAhzwsBALoRACHQDAEAuhEAIZ0NIAD7EQAhng0AAOsSACABwgsAAKgUACADAAAA-wQAIAEAAPwEADACAAD4BAAgAwAAAPsEACABAAD8BAAwAgAA-AQAIAMAAAD7BAAgAQAA_AQAMAIAAPgEACAGnQtAAAAAAcILAQAAAAHPCwEAAAAB0AwBAAAAAZ0NIAAAAAGeDYAAAAABAQ0AAIAFACAGnQtAAAAAAcILAQAAAAHPCwEAAAAB0AwBAAAAAZ0NIAAAAAGeDYAAAAABAQ0AAIIFADABDQAAggUAMAadC0AAtRQAIcILAQCuFAAhzwsBAKwUACHQDAEArBQAIZ0NIADcFAAhng2AAAAAAQIAAAD4BAAgDQAAhQUAIAadC0AAtRQAIcILAQCuFAAhzwsBAKwUACHQDAEArBQAIZ0NIADcFAAhng2AAAAAAQIAAAD7BAAgDQAAhwUAIAIAAAD7BAAgDQAAhwUAIAMAAAD4BAAgFAAAgAUAIBUAAIUFACABAAAA-AQAIAEAAAD7BAAgBAcAAJgdACAcAACaHQAgHQAAmR0AIMILAACoFAAgCYQLAADWEwAwhQsAAI4FABCGCwAA1hMAMJ0LQADBEQAhwgsBAMcRACHPCwEArBEAIdAMAQCsEQAhnQ0gANURACGeDQAA6BIAIAMAAAD7BAAgAQAAjQUAMBkAAI4FACADAAAA-wQAIAEAAPwEADACAAD4BAAgFqcBAAC8EwAgqAEAAL0TACCpAQAAvhMAIKwBAAC_EwAgsgMAAMATACCzAwAAwRMAILsDAADCEwAghAsAALsTADCFCwAAtAUAEIYLAAC7EwAwiQsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBAAAAAcELQADbEQAhxAsBALoRACGdDAEAuhEAIfMMAQC6EQAhlA0BALoRACGVDQEAuhEAIZYNQAC7EQAhnA0AANUTACABAAAAkQUAIAymAQAAyhMAIIQLAADUEwAwhQsAAJMFABCGCwAA1BMAMJ4LAQC5EQAhoAsBALoRACHsDAEAuREAIY8NAQC6EQAhkA0BALoRACGRDQAA6xIAIJINIAD7EQAhkw1AANsRACEBpgEAAJMdACANpgEAAMoTACCECwAA1BMAMIULAACTBQAQhgsAANQTADCeCwEAAAABoAsBALoRACHsDAEAuREAIY8NAQC6EQAhkA0BALoRACGRDQAA6xIAIJINIAD7EQAhkw1AANsRACGbDQAA0xMAIAMAAACTBQAgAQAAlAUAMAIAAJUFACAPpgEAAMoTACCECwAA0RMAMIULAACXBQAQhgsAANETADCeCwEAuREAIaALAQC6EQAhwQtAANsRACGVDAEAvBEAIewMAQC5EQAhiQ0AAaUSACGKDQABpRIAIYsNQAC7EQAhjA1AALsRACGNDQQA0hMAIY4NQAC7EQAhCKYBAACTHQAglQwAAKgUACCJDQAAqBQAIIoNAACoFAAgiw0AAKgUACCMDQAAqBQAII0NAACoFAAgjg0AAKgUACAPpgEAAMoTACCECwAA0RMAMIULAACXBQAQhgsAANETADCeCwEAAAABoAsBALoRACHBC0AA2xEAIZUMAQC8EQAh7AwBALkRACGJDQABpRIAIYoNAAGlEgAhiw1AALsRACGMDUAAuxEAIY0NBADSEwAhjg1AALsRACEDAAAAlwUAIAEAAJgFADACAACZBQAgCaYBAADKEwAghAsAANATADCFCwAAmwUAEIYLAADQEwAwngsBALkRACHBC0AA2xEAIewMAQC5EQAh-AxAALsRACGIDQEAuhEAIQKmAQAAkx0AIPgMAACoFAAgCaYBAADKEwAghAsAANATADCFCwAAmwUAEIYLAADQEwAwngsBAAAAAcELQADbEQAh7AwBALkRACH4DEAAuxEAIYgNAQC6EQAhAwAAAJsFACABAACcBQAwAgAAnQUAIBWmAQAAyhMAIKsBAADPEwAghAsAAM4TADCFCwAAnwUAEIYLAADOEwAwngsBALkRACHBC0AA2xEAIcsMAQC8EQAh1QwBANoRACHkDEAA2xEAIewMAQC5EQAh-wxAALsRACH_DAEAuhEAIYANAQC8EQAhgQ0BALoRACGCDQEAvBEAIYMNAQC8EQAhhA0AALASACCFDUAAuxEAIYYNQADbEQAhhw0BALwRACEKpgEAAJMdACCrAQAAlx0AIMsMAACoFAAg1QwAAKgUACD7DAAAqBQAIIANAACoFAAggg0AAKgUACCDDQAAqBQAIIUNAACoFAAghw0AAKgUACAVpgEAAMoTACCrAQAAzxMAIIQLAADOEwAwhQsAAJ8FABCGCwAAzhMAMJ4LAQAAAAHBC0AA2xEAIcsMAQC8EQAh1QwBANoRACHkDEAA2xEAIewMAQC5EQAh-wxAALsRACH_DAEAuhEAIYANAQC8EQAhgQ0BALoRACGCDQEAvBEAIYMNAQC8EQAhhA0AALASACCFDUAAuxEAIYYNQADbEQAhhw0BALwRACEDAAAAnwUAIAEAAKAFADACAAChBQAgDKoBAADNEwAghAsAAMwTADCFCwAAowUAEIYLAADMEwAwngsBALkRACHkDEAA2xEAIfcMAQC6EQAh-AxAALsRACH7DEAAuxEAIfwMAQC5EQAh_QwBALkRACH-DEAA2xEAIQOqAQAAlh0AIPgMAACoFAAg-wwAAKgUACAMqgEAAM0TACCECwAAzBMAMIULAACjBQAQhgsAAMwTADCeCwEAAAAB5AxAANsRACH3DAEAAAAB-AxAALsRACH7DEAAuxEAIfwMAQC5EQAh_QwBALkRACH-DEAA2xEAIQMAAACjBQAgAQAApAUAMAIAAKUFACABAAAAowUAIAumAQAAyhMAIIQLAADLEwAwhQsAAKgFABCGCwAAyxMAMJ4LAQC5EQAhoAsBALoRACHBC0AA2xEAIeQMQADbEQAh7AwBALkRACH3DAEAuhEAIfgMQAC7EQAhAqYBAACTHQAg-AwAAKgUACALpgEAAMoTACCECwAAyxMAMIULAACoBQAQhgsAAMsTADCeCwEAAAABoAsBALoRACHBC0AA2xEAIeQMQADbEQAh7AwBALkRACH3DAEAAAAB-AxAALsRACEDAAAAqAUAIAEAAKkFADACAACqBQAgDKYBAADKEwAghAsAAMkTADCFCwAArAUAEIYLAADJEwAwngsBALkRACHBC0AA2xEAIeQMQADbEQAh7AwBALkRACH1DAEAuhEAIfYMAQC6EQAh9wwBALoRACH4DEAAuxEAIQKmAQAAkx0AIPgMAACoFAAgDKYBAADKEwAghAsAAMkTADCFCwAArAUAEIYLAADJEwAwngsBAAAAAcELQADbEQAh5AxAANsRACHsDAEAuREAIfUMAQC6EQAh9gwBALoRACH3DAEAAAAB-AxAALsRACEDAAAArAUAIAEAAK0FADACAACuBQAgGaUBAACeEwAgpgEAAMYTACC3AwAAxxMAILkDAAD6EgAgugMAAMgTACCECwAAxRMAMIULAACwBQAQhgsAAMUTADCHCwEAuREAIYkLAQC6EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhoAsBALoRACGlCwEA2hEAIcELQADbEQAhwgsBANoRACHxCwEA2hEAIewMAQDaEQAh7QwBALoRACHuDAEA2hEAIe8MAQDaEQAh8AxAALsRACHxDEAAuxEAIfIMAgDOEQAhDaUBAACoGwAgpgEAAJMdACC3AwAAlB0AILkDAAC0GgAgugMAAJUdACClCwAAqBQAIMILAACoFAAg8QsAAKgUACDsDAAAqBQAIO4MAACoFAAg7wwAAKgUACDwDAAAqBQAIPEMAACoFAAgG6UBAACeEwAgpgEAAMYTACC3AwAAxxMAILkDAAD6EgAgugMAAMgTACCECwAAxRMAMIULAACwBQAQhgsAAMUTADCHCwEAuREAIYkLAQC6EQAhigsCAM4RACGdC0AA2xEAIZ4LAQAAAAGgCwEAuhEAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIcsLAADDEwAg8QsBANoRACHsDAEA2hEAIe0MAQC6EQAh7gwBANoRACHvDAEA2hEAIfAMQAC7EQAh8QxAALsRACHyDAIAzhEAIZoNAADEEwAgAwAAALAFACABAACxBQAwAgAAsgUAIBWnAQAAvBMAIKgBAAC9EwAgqQEAAL4TACCsAQAAvxMAILIDAADAEwAgswMAAMETACC7AwAAwhMAIIQLAAC7EwAwhQsAALQFABCGCwAAuxMAMIkLAQC6EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhwQtAANsRACHECwEAuhEAIZ0MAQC6EQAh8wwBALoRACGUDQEAuhEAIZUNAQC6EQAhlg1AALsRACEBAAAAtAUAIAukAQAAuBMAILQDAACxEwAghAsAALoTADCFCwAAtgUAEIYLAAC6EwAwhwsBALkRACGlCwEA2hEAIcELQADbEQAh1QwBALkRACHjDAAA6xIAIOUMAQC5EQAhA6QBAACSHQAgtAMAAJAdACClCwAAqBQAIAykAQAAuBMAILQDAACxEwAghAsAALoTADCFCwAAtgUAEIYLAAC6EwAwhwsBALkRACGlCwEA2hEAIcELQADbEQAh1QwBALkRACHjDAAA6xIAIOUMAQC5EQAhmQ0AALkTACADAAAAtgUAIAEAALcFADACAAC4BQAgC6QBAAC4EwAghAsAALcTADCFCwAAugUAEIYLAAC3EwAwhwsBALkRACGlCwEA2hEAIcELQADbEQAhzgwBALoRACHhDAEAuhEAIeUMAQC5EQAh5gwAAOsSACACpAEAAJIdACClCwAAqBQAIAykAQAAuBMAIIQLAAC3EwAwhQsAALoFABCGCwAAtxMAMIcLAQC5EQAhpQsBANoRACHBC0AA2xEAIc4MAQC6EQAh4QwBALoRACHlDAEAuREAIeYMAADrEgAgmA0AALYTACADAAAAugUAIAEAALsFADACAAC8BQAgAwAAALYFACABAAC3BQAwAgAAuAUAIAEAAAC6BQAgAQAAALYFACAPtAMAALETACCECwAAtRMAMIULAADBBQAQhgsAALUTADCHCwEAuREAIZ4LAQC5EQAhpQsBANoRACGyCwEAuhEAIcELQADbEQAhzgwBALwRACHVDAEAuREAIeEMAQC6EQAh4gwBALoRACHjDAAA6xIAIOQMQADbEQAhA7QDAACQHQAgpQsAAKgUACDODAAAqBQAIA-0AwAAsRMAIIQLAAC1EwAwhQsAAMEFABCGCwAAtRMAMIcLAQC5EQAhngsBAAAAAaULAQDaEQAhsgsBALoRACHBC0AA2xEAIc4MAQC8EQAh1QwBALkRACHhDAEAuhEAIeIMAQC6EQAh4wwAAOsSACDkDEAA2xEAIQMAAADBBQAgAQAAwgUAMAIAAMMFACAJtAMAALETACC4AwAAtBMAIIQLAACzEwAwhQsAAMUFABCGCwAAsxMAMIcLAQC5EQAhwQtAANsRACHUDAEAuREAIdUMAQC5EQAhArQDAACQHQAguAMAAJEdACAKtAMAALETACC4AwAAtBMAIIQLAACzEwAwhQsAAMUFABCGCwAAsxMAMIcLAQC5EQAhwQtAANsRACHUDAEAuREAIdUMAQC5EQAhlw0AALITACADAAAAxQUAIAEAAMYFADACAADHBQAgAwAAAMUFACABAADGBQAwAgAAxwUAIAEAAADFBQAgELQDAACxEwAghAsAALATADCFCwAAywUAEIYLAACwEwAwhwsBALkRACGeCwEAuREAIaALAQC6EQAhpQsBANoRACHBC0AA2xEAIZ0MAQC6EQAh1QwBALkRACHkDEAA2xEAIfcMAQC6EQAh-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_wwBAAAAAYANAQAAAAGBDQEAAAABgg0BAAAAAYMNAQAAAAGEDQAAjRwAIIUNQAAAAAGGDUAAAAABhw0BAAAAAQENAAC5BgAwAQ0AALkGADASpgEAAP8bACCrAQAAgBwAIJ4LAQCsFAAhwQtAALUUACHLDAEArhQAIdUMAQCuFAAh5AxAALUUACHsDAEArBQAIfsMQACtFAAh_wwBAKwUACGADQEArhQAIYENAQCsFAAhgg0BAK4UACGDDQEArhQAIYQNAAD-GwAghQ1AAK0UACGGDUAAtRQAIYcNAQCuFAAhAgAAAKEFACANAAC8BgAgEJ4LAQCsFAAhwQtAALUUACHLDAEArhQAIdUMAQCuFAAh5AxAALUUACHsDAEArBQAIfsMQACtFAAh_wwBAKwUACGADQEArhQAIYENAQCsFAAhgg0BAK4UACGDDQEArhQAIYQNAAD-GwAghQ1AAK0UACGGDUAAtRQAIYcNAQCuFAAhAgAAAJ8FACANAAC-BgAgAgAAAJ8FACANAAC-BgAgAwAAAKEFACAUAAC3BgAgFQAAvAYAIAEAAAChBQAgAQAAAJ8FACALBwAA-xsAIBwAAP0bACAdAAD8GwAgywwAAKgUACDVDAAAqBQAIPsMAACoFAAggA0AAKgUACCCDQAAqBQAIIMNAACoFAAghQ0AAKgUACCHDQAAqBQAIBOECwAAqBMAMIULAADFBgAQhgsAAKgTADCeCwEAqxEAIcELQADBEQAhywwBAK4RACHVDAEAxxEAIeQMQADBEQAh7AwBAKsRACH7DEAArREAIf8MAQCsEQAhgA0BAK4RACGBDQEArBEAIYINAQCuEQAhgw0BAK4RACGEDQAAsBIAIIUNQACtEQAhhg1AAMERACGHDQEArhEAIQMAAACfBQAgAQAAxAYAMBkAAMUGACADAAAAnwUAIAEAAKAFADACAAChBQAgAQAAAKUFACABAAAApQUAIAMAAACjBQAgAQAApAUAMAIAAKUFACADAAAAowUAIAEAAKQFADACAAClBQAgAwAAAKMFACABAACkBQAwAgAApQUAIAmqAQAA-hsAIJ4LAQAAAAHkDEAAAAAB9wwBAAAAAfgMQAAAAAH7DEAAAAAB_AwBAAAAAf0MAQAAAAH-DEAAAAABAQ0AAM0GACAIngsBAAAAAeQMQAAAAAH3DAEAAAAB-AxAAAAAAfsMQAAAAAH8DAEAAAAB_QwBAAAAAf4MQAAAAAEBDQAAzwYAMAENAADPBgAwCaoBAAD5GwAgngsBAKwUACHkDEAAtRQAIfcMAQCsFAAh-AxAAK0UACH7DEAArRQAIfwMAQCsFAAh_QwBAKwUACH-DEAAtRQAIQIAAAClBQAgDQAA0gYAIAieCwEArBQAIeQMQAC1FAAh9wwBAKwUACH4DEAArRQAIfsMQACtFAAh_AwBAKwUACH9DAEArBQAIf4MQAC1FAAhAgAAAKMFACANAADUBgAgAgAAAKMFACANAADUBgAgAwAAAKUFACAUAADNBgAgFQAA0gYAIAEAAAClBQAgAQAAAKMFACAFBwAA9hsAIBwAAPgbACAdAAD3GwAg-AwAAKgUACD7DAAAqBQAIAuECwAApxMAMIULAADbBgAQhgsAAKcTADCeCwEAqxEAIeQMQADBEQAh9wwBAKwRACH4DEAArREAIfsMQACtEQAh_AwBAKsRACH9DAEAqxEAIf4MQADBEQAhAwAAAKMFACABAADaBgAwGQAA2wYAIAMAAACjBQAgAQAApAUAMAIAAKUFACABAAAAzQUAIAEAAADNBQAgAwAAAMsFACABAADMBQAwAgAAzQUAIAMAAADLBQAgAQAAzAUAMAIAAM0FACADAAAAywUAIAEAAMwFADACAADNBQAgDbQDAAD1GwAghwsBAAAAAZ4LAQAAAAGgCwEAAAABpQsBAAAAAcELQAAAAAGdDAEAAAAB1QwBAAAAAeQMQAAAAAH3DAEAAAAB-QwCAAAAAfoMQAAAAAH7DEAAAAABAQ0AAOMGACAMhwsBAAAAAZ4LAQAAAAGgCwEAAAABpQsBAAAAAcELQAAAAAGdDAEAAAAB1QwBAAAAAeQMQAAAAAH3DAEAAAAB-QwCAAAAAfoMQAAAAAH7DEAAAAABAQ0AAOUGADABDQAA5QYAMA20AwAA9BsAIIcLAQCsFAAhngsBAKwUACGgCwEArBQAIaULAQCuFAAhwQtAALUUACGdDAEArBQAIdUMAQCsFAAh5AxAALUUACH3DAEArBQAIfkMAgDKFAAh-gxAAK0UACH7DEAArRQAIQIAAADNBQAgDQAA6AYAIAyHCwEArBQAIZ4LAQCsFAAhoAsBAKwUACGlCwEArhQAIcELQAC1FAAhnQwBAKwUACHVDAEArBQAIeQMQAC1FAAh9wwBAKwUACH5DAIAyhQAIfoMQACtFAAh-wxAAK0UACECAAAAywUAIA0AAOoGACACAAAAywUAIA0AAOoGACADAAAAzQUAIBQAAOMGACAVAADoBgAgAQAAAM0FACABAAAAywUAIAgHAADvGwAgGgAA8BsAIBsAAPMbACAcAADyGwAgHQAA8RsAIKULAACoFAAg-gwAAKgUACD7DAAAqBQAIA-ECwAAphMAMIULAADxBgAQhgsAAKYTADCHCwEAqxEAIZ4LAQCrEQAhoAsBAKwRACGlCwEAxxEAIcELQADBEQAhnQwBAKwRACHVDAEAqxEAIeQMQADBEQAh9wwBAKwRACH5DAIAyhEAIfoMQACtEQAh-wxAAK0RACEDAAAAywUAIAEAAPAGADAZAADxBgAgAwAAAMsFACABAADMBQAwAgAAzQUAIAEAAACqBQAgAQAAAKoFACADAAAAqAUAIAEAAKkFADACAACqBQAgAwAAAKgFACABAACpBQAwAgAAqgUAIAMAAACoBQAgAQAAqQUAMAIAAKoFACAIpgEAAO4bACCeCwEAAAABoAsBAAAAAcELQAAAAAHkDEAAAAAB7AwBAAAAAfcMAQAAAAH4DEAAAAABAQ0AAPkGACAHngsBAAAAAaALAQAAAAHBC0AAAAAB5AxAAAAAAewMAQAAAAH3DAEAAAAB-AxAAAAAAQENAAD7BgAwAQ0AAPsGADAIpgEAAO0bACCeCwEArBQAIaALAQCsFAAhwQtAALUUACHkDEAAtRQAIewMAQCsFAAh9wwBAKwUACH4DEAArRQAIQIAAACqBQAgDQAA_gYAIAeeCwEArBQAIaALAQCsFAAhwQtAALUUACHkDEAAtRQAIewMAQCsFAAh9wwBAKwUACH4DEAArRQAIQIAAACoBQAgDQAAgAcAIAIAAACoBQAgDQAAgAcAIAMAAACqBQAgFAAA-QYAIBUAAP4GACABAAAAqgUAIAEAAACoBQAgBAcAAOobACAcAADsGwAgHQAA6xsAIPgMAACoFAAgCoQLAAClEwAwhQsAAIcHABCGCwAApRMAMJ4LAQCrEQAhoAsBAKwRACHBC0AAwREAIeQMQADBEQAh7AwBAKsRACH3DAEArBEAIfgMQACtEQAhAwAAAKgFACABAACGBwAwGQAAhwcAIAMAAACoBQAgAQAAqQUAMAIAAKoFACABAAAArgUAIAEAAACuBQAgAwAAAKwFACABAACtBQAwAgAArgUAIAMAAACsBQAgAQAArQUAMAIAAK4FACADAAAArAUAIAEAAK0FADACAACuBQAgCaYBAADpGwAgngsBAAAAAcELQAAAAAHkDEAAAAAB7AwBAAAAAfUMAQAAAAH2DAEAAAAB9wwBAAAAAfgMQAAAAAEBDQAAjwcAIAieCwEAAAABwQtAAAAAAeQMQAAAAAHsDAEAAAAB9QwBAAAAAfYMAQAAAAH3DAEAAAAB-AxAAAAAAQENAACRBwAwAQ0AAJEHADAJpgEAAOgbACCeCwEArBQAIcELQAC1FAAh5AxAALUUACHsDAEArBQAIfUMAQCsFAAh9gwBAKwUACH3DAEArBQAIfgMQACtFAAhAgAAAK4FACANAACUBwAgCJ4LAQCsFAAhwQtAALUUACHkDEAAtRQAIewMAQCsFAAh9QwBAKwUACH2DAEArBQAIfcMAQCsFAAh-AxAAK0UACECAAAArAUAIA0AAJYHACACAAAArAUAIA0AAJYHACADAAAArgUAIBQAAI8HACAVAACUBwAgAQAAAK4FACABAAAArAUAIAQHAADlGwAgHAAA5xsAIB0AAOYbACD4DAAAqBQAIAuECwAApBMAMIULAACdBwAQhgsAAKQTADCeCwEAqxEAIcELQADBEQAh5AxAAMERACHsDAEAqxEAIfUMAQCsEQAh9gwBAKwRACH3DAEArBEAIfgMQACtEQAhAwAAAKwFACABAACcBwAwGQAAnQcAIAMAAACsBQAgAQAArQUAMAIAAK4FACAJhAsAAKMTADCFCwAAowcAEIYLAACjEwAwngsBAAAAAbILAQC8EQAhwgxAANsRACHLDAEAvBEAIfMMAQC6EQAh9AwgAPsRACEBAAAAoAcAIAEAAACgBwAgCYQLAACjEwAwhQsAAKMHABCGCwAAoxMAMJ4LAQC5EQAhsgsBALwRACHCDEAA2xEAIcsMAQC8EQAh8wwBALoRACH0DCAA-xEAIQKyCwAAqBQAIMsMAACoFAAgAwAAAKMHACABAACkBwAwAgAAoAcAIAMAAACjBwAgAQAApAcAMAIAAKAHACADAAAAowcAIAEAAKQHADACAACgBwAgBp4LAQAAAAGyCwEAAAABwgxAAAAAAcsMAQAAAAHzDAEAAAAB9AwgAAAAAQENAACoBwAgBp4LAQAAAAGyCwEAAAABwgxAAAAAAcsMAQAAAAHzDAEAAAAB9AwgAAAAAQENAACqBwAwAQ0AAKoHADAGngsBAKwUACGyCwEArhQAIcIMQAC1FAAhywwBAK4UACHzDAEArBQAIfQMIADcFAAhAgAAAKAHACANAACtBwAgBp4LAQCsFAAhsgsBAK4UACHCDEAAtRQAIcsMAQCuFAAh8wwBAKwUACH0DCAA3BQAIQIAAACjBwAgDQAArwcAIAIAAACjBwAgDQAArwcAIAMAAACgBwAgFAAAqAcAIBUAAK0HACABAAAAoAcAIAEAAACjBwAgBQcAAOIbACAcAADkGwAgHQAA4xsAILILAACoFAAgywwAAKgUACAJhAsAAKITADCFCwAAtgcAEIYLAACiEwAwngsBAKsRACGyCwEArhEAIcIMQADBEQAhywwBAK4RACHzDAEArBEAIfQMIADVEQAhAwAAAKMHACABAAC1BwAwGQAAtgcAIAMAAACjBwAgAQAApAcAMAIAAKAHACABAAAAsgUAIAEAAACyBQAgAwAAALAFACABAACxBQAwAgAAsgUAIAMAAACwBQAgAQAAsQUAMAIAALIFACADAAAAsAUAIAEAALEFADACAACyBQAgFqUBAADeGwAgpgEAAN0bACC3AwAA3xsAILkDAADgGwAgugMAAOEbACCHCwEAAAABiQsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaALAQAAAAGlCwEAAAABwQtAAAAAAcILAQAAAAHxCwEAAAAB7AwBAAAAAe0MAQAAAAHuDAEAAAAB7wwBAAAAAfAMQAAAAAHxDEAAAAAB8gwCAAAAAQENAAC-BwAgEYcLAQAAAAGJCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABoAsBAAAAAaULAQAAAAHBC0AAAAABwgsBAAAAAfELAQAAAAHsDAEAAAAB7QwBAAAAAe4MAQAAAAHvDAEAAAAB8AxAAAAAAfEMQAAAAAHyDAIAAAABAQ0AAMAHADABDQAAwAcAMAEAAAC0BQAgFqUBAACvGwAgpgEAAK4bACC3AwAAsBsAILkDAACxGwAgugMAALIbACCHCwEArBQAIYkLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhoAsBAKwUACGlCwEArhQAIcELQAC1FAAhwgsBAK4UACHxCwEArhQAIewMAQCuFAAh7QwBAKwUACHuDAEArhQAIe8MAQCuFAAh8AxAAK0UACHxDEAArRQAIfIMAgDKFAAhAgAAALIFACANAADEBwAgEYcLAQCsFAAhiQsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGgCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIfELAQCuFAAh7AwBAK4UACHtDAEArBQAIe4MAQCuFAAh7wwBAK4UACHwDEAArRQAIfEMQACtFAAh8gwCAMoUACECAAAAsAUAIA0AAMYHACACAAAAsAUAIA0AAMYHACABAAAAtAUAIAMAAACyBQAgFAAAvgcAIBUAAMQHACABAAAAsgUAIAEAAACwBQAgDQcAAKkbACAaAACqGwAgGwAArRsAIBwAAKwbACAdAACrGwAgpQsAAKgUACDCCwAAqBQAIPELAACoFAAg7AwAAKgUACDuDAAAqBQAIO8MAACoFAAg8AwAAKgUACDxDAAAqBQAIBSECwAAoRMAMIULAADOBwAQhgsAAKETADCHCwEAqxEAIYkLAQCsEQAhigsCAMoRACGdC0AAwREAIZ4LAQCrEQAhoAsBAKwRACGlCwEAxxEAIcELQADBEQAhwgsBAMcRACHxCwEAxxEAIewMAQDHEQAh7QwBAKwRACHuDAEAxxEAIe8MAQDHEQAh8AxAAK0RACHxDEAArREAIfIMAgDKEQAhAwAAALAFACABAADNBwAwGQAAzgcAIAMAAACwBQAgAQAAsQUAMAIAALIFACAWtQMAAJ0TACC2AwAAnhMAIIQLAACcEwAwhQsAANQHABCGCwAAnBMAMIcLAQC5EQAhigsCAM4RACGdC0AA2xEAIZ4LAQAAAAGlCwEA2hEAIcELQADbEQAhwgsBANoRACHECwEAuhEAIccLQAC7EQAhywsAAJ8TACDPCwEAvBEAIdAMAQC6EQAh5wwBALoRACHoDAEAvBEAIekMIAD7EQAh6gwgAPsRACHrDAAAoBMAIAEAAADRBwAgAQAAANEHACAUtQMAAJ0TACC2AwAAnhMAIIQLAACcEwAwhQsAANQHABCGCwAAnBMAMIcLAQC5EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhpQsBANoRACHBC0AA2xEAIcILAQDaEQAhxAsBALoRACHHC0AAuxEAIc8LAQC8EQAh0AwBALoRACHnDAEAuhEAIegMAQC8EQAh6QwgAPsRACHqDCAA-xEAIQe1AwAApxsAILYDAACoGwAgpQsAAKgUACDCCwAAqBQAIMcLAACoFAAgzwsAAKgUACDoDAAAqBQAIAMAAADUBwAgAQAA1QcAMAIAANEHACADAAAA1AcAIAEAANUHADACAADRBwAgAwAAANQHACABAADVBwAwAgAA0QcAIBG1AwAApRsAILYDAACmGwAghwsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaULAQAAAAHBC0AAAAABwgsBAAAAAcQLAQAAAAHHC0AAAAABzwsBAAAAAdAMAQAAAAHnDAEAAAAB6AwBAAAAAekMIAAAAAHqDCAAAAABAQ0AANkHACAPhwsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaULAQAAAAHBC0AAAAABwgsBAAAAAcQLAQAAAAHHC0AAAAABzwsBAAAAAdAMAQAAAAHnDAEAAAAB6AwBAAAAAekMIAAAAAHqDCAAAAABAQ0AANsHADABDQAA2wcAMBG1AwAAixsAILYDAACMGwAghwsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGlCwEArhQAIcELQAC1FAAhwgsBAK4UACHECwEArBQAIccLQACtFAAhzwsBAK4UACHQDAEArBQAIecMAQCsFAAh6AwBAK4UACHpDCAA3BQAIeoMIADcFAAhAgAAANEHACANAADeBwAgD4cLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACHBC0AAtRQAIcILAQCuFAAhxAsBAKwUACHHC0AArRQAIc8LAQCuFAAh0AwBAKwUACHnDAEArBQAIegMAQCuFAAh6QwgANwUACHqDCAA3BQAIQIAAADUBwAgDQAA4AcAIAIAAADUBwAgDQAA4AcAIAMAAADRBwAgFAAA2QcAIBUAAN4HACABAAAA0QcAIAEAAADUBwAgCgcAAIYbACAaAACHGwAgGwAAihsAIBwAAIkbACAdAACIGwAgpQsAAKgUACDCCwAAqBQAIMcLAACoFAAgzwsAAKgUACDoDAAAqBQAIBKECwAAmxMAMIULAADnBwAQhgsAAJsTADCHCwEAqxEAIYoLAgDKEQAhnQtAAMERACGeCwEAqxEAIaULAQDHEQAhwQtAAMERACHCCwEAxxEAIcQLAQCsEQAhxwtAAK0RACHPCwEArhEAIdAMAQCsEQAh5wwBAKwRACHoDAEArhEAIekMIADVEQAh6gwgANURACEDAAAA1AcAIAEAAOYHADAZAADnBwAgAwAAANQHACABAADVBwAwAgAA0QcAIAEAAAC8BQAgAQAAALwFACADAAAAugUAIAEAALsFADACAAC8BQAgAwAAALoFACABAAC7BQAwAgAAvAUAIAMAAAC6BQAgAQAAuwUAMAIAALwFACAIpAEAAIUbACCHCwEAAAABpQsBAAAAAcELQAAAAAHODAEAAAAB4QwBAAAAAeUMAQAAAAHmDIAAAAABAQ0AAO8HACAHhwsBAAAAAaULAQAAAAHBC0AAAAABzgwBAAAAAeEMAQAAAAHlDAEAAAAB5gyAAAAAAQENAADxBwAwAQ0AAPEHADAIpAEAAIQbACCHCwEArBQAIaULAQCuFAAhwQtAALUUACHODAEArBQAIeEMAQCsFAAh5QwBAKwUACHmDIAAAAABAgAAALwFACANAAD0BwAgB4cLAQCsFAAhpQsBAK4UACHBC0AAtRQAIc4MAQCsFAAh4QwBAKwUACHlDAEArBQAIeYMgAAAAAECAAAAugUAIA0AAPYHACACAAAAugUAIA0AAPYHACADAAAAvAUAIBQAAO8HACAVAAD0BwAgAQAAALwFACABAAAAugUAIAQHAACBGwAgHAAAgxsAIB0AAIIbACClCwAAqBQAIAqECwAAmhMAMIULAAD9BwAQhgsAAJoTADCHCwEAqxEAIaULAQDHEQAhwQtAAMERACHODAEArBEAIeEMAQCsEQAh5QwBAKsRACHmDAAA6BIAIAMAAAC6BQAgAQAA_AcAMBkAAP0HACADAAAAugUAIAEAALsFADACAAC8BQAgAQAAALgFACABAAAAuAUAIAMAAAC2BQAgAQAAtwUAMAIAALgFACADAAAAtgUAIAEAALcFADACAAC4BQAgAwAAALYFACABAAC3BQAwAgAAuAUAIAikAQAAgBsAILQDAAD_GgAghwsBAAAAAaULAQAAAAHBC0AAAAAB1QwBAAAAAeMMgAAAAAHlDAEAAAABAQ0AAIUIACAGhwsBAAAAAaULAQAAAAHBC0AAAAAB1QwBAAAAAeMMgAAAAAHlDAEAAAABAQ0AAIcIADABDQAAhwgAMAikAQAA_hoAILQDAAD9GgAghwsBAKwUACGlCwEArhQAIcELQAC1FAAh1QwBAKwUACHjDIAAAAAB5QwBAKwUACECAAAAuAUAIA0AAIoIACAGhwsBAKwUACGlCwEArhQAIcELQAC1FAAh1QwBAKwUACHjDIAAAAAB5QwBAKwUACECAAAAtgUAIA0AAIwIACACAAAAtgUAIA0AAIwIACADAAAAuAUAIBQAAIUIACAVAACKCAAgAQAAALgFACABAAAAtgUAIAQHAAD6GgAgHAAA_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AK4UACECAAAAsAgAIA0AANQIACARhwsBAKwUACGJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHFCwEArBQAIccLQACtFAAhngwBAK4UACHZDAEArBQAIdoMgAAAAAHbDAEArhQAIdwMAQCuFAAhAgAAAK4IACANAADWCAAgAgAAAK4IACANAADWCAAgAwAAALAIACAUAADPCAAgFQAA1AgAIAEAAACwCAAgAQAAAK4IACALBwAA2RoAIBoAANoaACAbAADdGgAgHAAA3BoAIB0AANsaACClCwAAqBQAIMILAACoFAAgxwsAAKgUACCeDAAAqBQAINsMAACoFAAg3AwAAKgUACAUhAsAAI8TADCFCwAA3QgAEIYLAACPEwAwhwsBAKsRACGJCwEArBEAIYoLAgDKEQAhnQtAAMERACGeCwEAqxEAIaULAQDHEQAhwQtAAMERACHCCwEAxxEAIcMLAQCsEQAhxAsBAKwRACHFCwEArBEAIccLQACtEQAhngwBAK4RACHZDAEAqxEAIdoMAADoEgAg2wwBAK4RACHcDAEAxxEAIQMAAACuCAAgAQAA3AgAMBkAAN0IACADAAAArggAIAEAAK8IADACAACwCAAgE9cFAAD-EgAg2AUAAIwSACCECwAA_RIAMIULAACBCQAQhgsAAP0SADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAAAABpQsBANoRACHBC0AA2xEAIcILAQDaEQAhwwsBALoRACHECwEAuhEAIccLQAC7EQAhywsAAI0TACDMCwAAjhMAIOELAQDaEQAh1wwBANoRACEBAAAA4AgAIBjOBQAAhxMAINEFAACTEgAg1AUAAIwSACCECwAAjBMAMIULAADiCAAQhgsAAIwTADCHCwEAuREAIYkLAQC6EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhpQsBANoRACG2CwEAvBEAIbcLQAC7EQAhuAsBANoRACHBC0AA2xEAIcILAQDaEQAh8QsBALkRACH2CwEAvBEAIfoLAgDOEQAh_gsQAPoRACGCDAEAvBEAIYYMQAC7EQAhhwwBANoRACEMzgUAANgaACDRBQAA9xgAINQFAACnGAAgpQsAAKgUACC2CwAAqBQAILcLAACoFAAguAsAAKgUACDCCwAAqBQAIPYLAACoFAAgggwAAKgUACCGDAAAqBQAIIcMAACoFAAgGs4FAACHEwAg0QUAAJMSACDUBQAAjBIAIIQLAACMEwAwhQsAAOIIABCGCwAAjBMAMIcLAQC5EQAhiQsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBAAAAAaULAQDaEQAhtgsBALwRACG3C0AAuxEAIbgLAQDaEQAhwQtAANsRACHCCwEA2hEAIcsLAACKEwAg8QsBALkRACH2CwEAvBEAIfoLAgDOEQAh_gsQAPoRACGCDAEAvBEAIYYMQAC7EQAhhwwBANoRACHYDAAAixMAIAMAAADiCAAgAQAA4wgAMAIAAOQIACAOzwUAAIYTACDTBQAAghMAIIQLAACJEwAwhQsAAOYIABCGCwAAiRMAMIcLAQC5EQAhngsBALkRACGvCwIAzhEAIcELQADbEQAh8AsBALkRACHyCwEA2hEAIfQLEAD6EQAhgQwBALkRACGFDAEAvBEAIQTPBQAA1xoAINMFAADVGgAg8gsAAKgUACCFDAAAqBQAIA_PBQAAhhMAINMFAACCEwAghAsAAIkTADCFCwAA5ggAEIYLAACJEwAwhwsBALkRACGeCwEAAAABrwsCAM4RACHBC0AA2xEAIcsLAACIEwAg8AsBALkRACHyCwEA2hEAIfQLEAD6EQAhgQwBALkRACGFDAEAvBEAIQMAAADmCAAgAQAA5wgAMAIAAOgIACADAAAA5ggAIAEAAOcIADACAADoCAAgDs4FAACHEwAgzwUAAIYTACDSBQAAhRMAINMFAACCEwAghAsAAIQTADCFCwAA6wgAEIYLAACEEwAwhwsBALkRACGeCwEAuREAIfALAQC5EQAh8QsBALkRACH0CxAA-hEAIYAMAQC5EQAhgQwBALkRACEEzgUAANgaACDPBQAA1xoAINIFAADWGgAg0wUAANUaACAPzgUAAIcTACDPBQAAhhMAINIFAACFEwAg0wUAAIITACCECwAAhBMAMIULAADrCAAQhgsAAIQTADCHCwEAuREAIZ4LAQAAAAHLCwAAgxMAIPALAQC5EQAh8QsBALkRACH0CxAA-hEAIYAMAQC5EQAhgQwBALkRACEDAAAA6wgAIAEAAOwIADACAADtCAAgAwAAAOsIACABAADsCAAwAgAA7QgAIAEAAADrCAAgENMFAACCEwAg1QUAAIETACCECwAAgBMAMIULAADxCAAQhgsAAIATADCHCwEAuREAIZ4LAQC5EQAhrwsCAM4RACHvCwEAuREAIfALAQC5EQAh8QsBANoRACHyCwEA2hEAIfMLAQDaEQAh9AsQAPoRACH1CwAA_xEAIPYLAQC8EQAhBtMFAADVGgAg1QUAANQaACDxCwAAqBQAIPILAACoFAAg8wsAAKgUACD2CwAAqBQAIBHTBQAAghMAINUFAACBEwAghAsAAIATADCFCwAA8QgAEIYLAACAEwAwhwsBALkRACGeCwEAAAABrwsCAM4RACHLCwAA_xIAIO8LAQC5EQAh8AsBALkRACHxCwEA2hEAIfILAQDaEQAh8wsBANoRACH0CxAA-hEAIfULAAD_EQAg9gsBALwRACEDAAAA8QgAIAEAAPIIADACAADzCAAgAwAAAPEIACABAADyCAAwAgAA8wgAIAEAAADxCAAgAQAAAOYIACABAAAA6wgAIAEAAADxCAAgAwAAAOsIACABAADsCAAwAgAA7QgAIAEAAADmCAAgAQAAAOsIACADAAAA6wgAIAEAAOwIADACAADtCAAgAQAAAOIIACABAAAA6wgAIAEAAADgCAAgEdcFAAD-EgAg2AUAAIwSACCECwAA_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-AkAIAMAAAD7CQAgAQAA_AkAMAIAAPgJACAOhwsBAAAAAZ4LAQAAAAHCDEAAAAABwwwBAAAAAcQMAQAAAAHFDAEAAAABxgwBAAAAAccMAQAAAAHIDAEAAAAByQyAAAAAAcoMgAAAAAHLDAEAAAABzAwBAAAAAc0MAQAAAAEBDQAAgAoAIA6HCwEAAAABngsBAAAAAcIMQAAAAAHDDAEAAAABxAwBAAAAAcUMAQAAAAHGDAEAAAABxwwBAAAAAcgMAQAAAAHJDIAAAAABygyAAAAAAcsMAQAAAAHMDAEAAAABzQwBAAAAAQENAACCCgAwAQ0AAIIKADAOhwsBAKwUACGeCwEArBQAIcIMQAC1FAAhwwwBAK4UACHEDAEArhQAIcUMAQCuFAAhxgwBAKwUACHHDAEArBQAIcgMAQCuFAAhyQyAAAAAAcoMgAAAAAHLDAEArhQAIcwMAQCuFAAhzQwBAK4UACECAAAA-AkAIA0AAIUKACAOhwsBAKwUACGeCwEArBQAIcIMQAC1FAAhwwwBAK4UACHEDAEArhQAIcUMAQCuFAAhxgwBAKwUACHHDAEArBQAIcgMAQCuFAAhyQyAAAAAAcoMgAAAAAHLDAEArhQAIcwMAQCuFAAhzQwBAK4UACECAAAA-wkAIA0AAIcKACACAAAA-wkAIA0AAIcKACADAAAA-AkAIBQAAIAKACAVAACFCgAgAQAAAPgJACABAAAA-wkAIAwHAACNGgAgHAAAjxoAIB0AAI4aACDDDAAAqBQAIMQMAACoFAAgxQwAAKgUACDIDAAAqBQAIMkMAACoFAAgygwAAKgUACDLDAAAqBQAIMwMAACoFAAgzQwAAKgUACARhAsAAOwSADCFCwAAjgoAEIYLAADsEgAwhwsBAKsRACGeCwEAqxEAIcIMQADBEQAhwwwBAMcRACHEDAEAxxEAIcUMAQDHEQAhxgwBAKwRACHHDAEArBEAIcgMAQCuEQAhyQwAAO0SACDKDAAA7RIAIMsMAQCuEQAhzAwBAMcRACHNDAEArhEAIQMAAAD7CQAgAQAAjQoAMBkAAI4KACADAAAA-wkAIAEAAPwJADACAAD4CQAgDYQLAADqEgAwhQsAAJQKABCGCwAA6hIAMIcLAQC5EQAhngsBAAAAAbsLQAC7EQAhxQsBALoRACG2DAEAvBEAIbcMAQC8EQAhuAwAAOsSACC5DEAA2xEAIboMAgDOEQAhuwwBALwRACEBAAAAkQoAIAEAAACRCgAgDYQLAADqEgAwhQsAAJQKABCGCwAA6hIAMIcLAQC5EQAhngsBALkRACG7C0AAuxEAIcULAQC6EQAhtgwBALwRACG3DAEAvBEAIbgMAADrEgAguQxAANsRACG6DAIAzhEAIbsMAQC8EQAhBLsLAACoFAAgtgwAAKgUACC3DAAAqBQAILsMAACoFAAgAwAAAJQKACABAACVCgAwAgAAkQoAIAMAAACUCgAgAQAAlQoAMAIAAJEKACADAAAAlAoAIAEAAJUKADACAACRCgAgCocLAQAAAAGeCwEAAAABuwtAAAAAAcULAQAAAAG2DAEAAAABtwwBAAAAAbgMgAAAAAG5DEAAAAABugwCAAAAAbsMAQAAAAEBDQAAmQoAIAqHCwEAAAABngsBAAAAAbsLQAAAAAHFCwEAAAABtgwBAAAAAbcMAQAAAAG4DIAAAAABuQxAAAAAAboMAgAAAAG7DAEAAAABAQ0AAJsKADABDQAAmwoAMAqHCwEArBQAIZ4LAQCsFAAhuwtAAK0UACHFCwEArBQAIbYMAQCuFAAhtwwBAK4UACG4DIAAAAABuQxAALUUACG6DAIAyhQAIbsMAQCuFAAhAgAAAJEKACANAACeCgAgCocLAQCsFAAhngsBAKwUACG7C0AArRQAIcULAQCsFAAhtgwBAK4UACG3DAEArhQAIbgMgAAAAAG5DEAAtRQAIboMAgDKFAAhuwwBAK4UACECAAAAlAoAIA0AAKAKACACAAAAlAoAIA0AAKAKACADAAAAkQoAIBQAAJkKACAVAACeCgAgAQAAAJEKACABAAAAlAoAIAkHAACIGgAgGgAAiRoAIBsAAIwaACAcAACLGgAgHQAAihoAILsLAACoFAAgtgwAAKgUACC3DAAAqBQAILsMAACoFAAgDYQLAADnEgAwhQsAAKcKABCGCwAA5xIAMIcLAQCrEQAhngsBAKsRACG7C0AArREAIcULAQCsEQAhtgwBAK4RACG3DAEArhEAIbgMAADoEgAguQxAAMERACG6DAIAyhEAIbsMAQCuEQAhAwAAAJQKACABAACmCgAwGQAApwoAIAMAAACUCgAgAQAAlQoAMAIAAJEKACAIhAsAAOUSADCFCwAArQoAEIYLAADlEgAwhwsBALkRACGyDAEAuhEAIbMMAQC5EQAhtAxAANsRACG1DAAA5hIAIAEAAACqCgAgAQAAAKoKACAHhAsAAOUSADCFCwAArQoAEIYLAADlEgAwhwsBALkRACGyDAEAuhEAIbMMAQC5EQAhtAxAANsRACEAAwAAAK0KACABAACuCgAwAgAAqgoAIAMAAACtCgAgAQAArgoAMAIAAKoKACADAAAArQoAIAEAAK4KADACAACqCgAgBIcLAQAAAAGyDAEAAAABswwBAAAAAbQMQAAAAAEBDQAAsgoAIASHCwEAAAABsgwBAAAAAbMMAQAAAAG0DEAAAAABAQ0AALQKADABDQAAtAoAMASHCwEArBQAIbIMAQCsFAAhswwBAKwUACG0DEAAtRQAIQIAAACqCgAgDQAAtwoAIASHCwEArBQAIbIMAQCsFAAhswwBAKwUACG0DEAAtRQAIQIAAACtCgAgDQAAuQoAIAIAAACtCgAgDQAAuQoAIAMAAACqCgAgFAAAsgoAIBUAALcKACABAAAAqgoAIAEAAACtCgAgAwcAAIUaACAcAACHGgAgHQAAhhoAIAeECwAA5BIAMIULAADACgAQhgsAAOQSADCHCwEAqxEAIbIMAQCsEQAhswwBAKsRACG0DEAAwREAIQMAAACtCgAgAQAAvwoAMBkAAMAKACADAAAArQoAIAEAAK4KADACAACqCgAgJqUBAACyEgAg2gYAALMSACDbBgAAtBIAIOoGAADzEQAg8QYAALUSACDyBgAAthIAIPMGAAC3EgAghAsAALESADCFCwAArwsAEIYLAACxEgAwhwsBALkRACGJCwEAuhEAIYoLAgDOEQAhnQtAANsRACGeCwEAAAABoAsBALoRACGlCwEA2hEAIcELQADbEQAhwgsBANoRACHDCwEAvBEAIcQLAQC6EQAhxwtAALsRACHLCwAA4hIAIMwLAADjEgAg2AsBALwRACH2CwEAvBEAIZ0MAQC8EQAhngwBALwRACGfDAEAvBEAIaEMAAGlEgAhogwBALwRACGjDAEAvBEAIaQMAQC8EQAhpQwBALwRACGmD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-hEAIQLeBgAA_hkAIN8GAAD_GQAgCt4GAAC6EgAg3wYAAMASACCECwAA0hIAMIULAADZCgAQhgsAANISADCHCwEAuREAIZkLAQC5EQAhqQsBALkRACGqCxAA-hEAIa4MAADREgAgAwAAANkKACABAADaCgAwAgAA2woAIBTeBgAAuhIAIN8GAADAEgAg4gYAAM4SACCECwAA0BIAMIULAADdCgAQhgsAANASADCHCwEAuREAIZkLAQC5EQAhmwsQAPoRACGeCwEAuREAIZ8LAQC5EQAhoQsQAKsSACGjCwEAvBEAIakLAQC5EQAhqgsQAPoRACGrCxAA-hEAIawLEACrEgAhrQsQAKsSACGuCxAAqxIAIa8LAgDOEQAhCN4GAAD-GQAg3wYAAP8ZACDiBgAAghoAIKELAACoFAAgowsAAKgUACCsCwAAqBQAIK0LAACoFAAgrgsAAKgUACAV3gYAALoSACDfBgAAwBIAIOIGAADOEgAghAsAANASADCFCwAA3QoAEIYLAADQEgAwhwsBALkRACGZCwEAuREAIZsLEAD6EQAhngsBAAAAAZ8LAQC5EQAhoQsQAKsSACGjCwEAvBEAIakLAQC5EQAhqgsQAPoRACGrCxAA-hEAIawLEACrEgAhrQsQAKsSACGuCxAAqxIAIa8LAgDOEQAhywsAAM8SACADAAAA3QoAIAEAAN4KADACAADfCgAgEt4GAAC6EgAg4QYAAMcSACDiBgAAzhIAIIQLAADNEgAwhQsAAOEKABCGCwAAzRIAMIcLAQC5EQAhmQsBALkRACGaCwEAuREAIZsLEAD6EQAhngsBALkRACGfCwEAuREAIaALAQC6EQAhoQsQAPoRACGiCwEAvBEAIaMLAQC8EQAhpAtAANsRACGlCwEA2hEAIQbeBgAA_hkAIOEGAACBGgAg4gYAAIIaACCiCwAAqBQAIKMLAACoFAAgpQsAAKgUACAT3gYAALoSACDhBgAAxxIAIOIGAADOEgAghAsAAM0SADCFCwAA4QoAEIYLAADNEgAwhwsBALkRACGZCwEAuREAIZoLAQC5EQAhmwsQAPoRACGeCwEAAAABnwsBALkRACGgCwEAuhEAIaELEAD6EQAhogsBALwRACGjCwEAvBEAIaQLQADbEQAhpQsBANoRACHLCwAAzBIAIAMAAADhCgAgAQAA4goAMAIAAOMKACAL3gYAALoSACDhBgAAxxIAIIQLAADLEgAwhQsAAOUKABCGCwAAyxIAMIcLAQC5EQAhmQsBALkRACGaCwEAuREAIZsLEAD6EQAhnAsQAPoRACGdC0AA2xEAIQLeBgAA_hkAIOEGAACBGgAgDN4GAAC6EgAg4QYAAMcSACCECwAAyxIAMIULAADlCgAQhgsAAMsSADCHCwEAuREAIZkLAQC5EQAhmgsBALkRACGbCxAA-hEAIZwLEAD6EQAhnQtAANsRACGtDAAAyhIAIAMAAADlCgAgAQAA5goAMAIAAOcKACAL3gYAALoSACDhBgAAxxIAIIQLAADJEgAwhQsAAOkKABCGCwAAyRIAMIcLAQC5EQAhmQsBALkRACGaCwEAuREAIdMLEACrEgAh1AsQAKsSACHVCxAAqxIAIQXeBgAA_hkAIOEGAACBGgAg0wsAAKgUACDUCwAAqBQAINULAACoFAAgDN4GAAC6EgAg4QYAAMcSACCECwAAyRIAMIULAADpCgAQhgsAAMkSADCHCwEAuREAIZkLAQC5EQAhmgsBALkRACHTCxAAqxIAIdQLEACrEgAh1QsQAKsSACGtDAAAyBIAIAMAAADpCgAgAQAA6goAMAIAAOsKACAj0QUAAPERACDhBgAAxxIAIOMGAADcEQAghAsAAMYSADCFCwAA7QoAEIYLAADGEgAwhwsBALkRACGJCwEAuhEAIYoLAgDOEQAhmgsBALkRACGdC0AA2xEAIZ4LAQC5EQAhoAsBALoRACGiCwEAvBEAIaMLAQC8EQAhpQsBANoRACGwCwEAuhEAIbELAQDaEQAhsgsBALwRACGzCwEAvBEAIbQLIAD7EQAhtQsQAPoRACG2CwEAvBEAIbcLQAC7EQAhuAsBANoRACG5C0AAuxEAIboLAQDaEQAhuwtAALsRACG8CwEA2hEAIb0LQAC7EQAhvgsBANoRACG_C0AAuxEAIcALAQDaEQAhwQtAANsRACHCCwEA2hEAIRXRBQAAxBcAIOEGAACBGgAg4wYAALcVACCiCwAAqBQAIKMLAACoFAAgpQsAAKgUACCxCwAAqBQAILILAACoFAAgswsAAKgUACC2CwAAqBQAILcLAACoFAAguAsAAKgUACC5CwAAqBQAILoLAACoFAAguwsAAKgUACC8CwAAqBQAIL0LAACoFAAgvgsAAKgUACC_CwAAqBQAIMALAACoFAAgwgsAAKgUACAl0QUAAPERACDhBgAAxxIAIOMGAADcEQAghAsAAMYSADCFCwAA7QoAEIYLAADGEgAwhwsBALkRACGJCwEAuhEAIYoLAgDOEQAhmgsBALkRACGdC0AA2xEAIZ4LAQAAAAGgCwEAuhEAIaILAQC8EQAhowsBALwRACGlCwEA2hEAIbALAQC6EQAhsQsBANoRACGyCwEAvBEAIbMLAQC8EQAhtAsgAPsRACG1CxAA-hEAIbYLAQC8EQAhtwtAALsRACG4CwEA2hEAIbkLQAC7EQAhugsBANoRACG7C0AAuxEAIbwLAQDaEQAhvQtAALsRACG-CwEA2hEAIb8LQAC7EQAhwAsBANoRACHBC0AA2xEAIcILAQDaEQAhywsAAMQSACCsDAAAxRIAIAMAAADtCgAgAQAA7goAMAIAAO8KACABAAAA4QoAIAEAAADlCgAgAQAAAOkKACABAAAA7QoAIAMAAADdCgAgAQAA3goAMAIAAN8KACADAAAA4QoAIAEAAOIKADACAADjCgAgAQAAAN0KACABAAAA4QoAIA_eBgAAuhIAIN8GAADAEgAg6AYAAMMSACCECwAAwhIAMIULAAD5CgAQhgsAAMISADCHCwEAuREAIZkLAQC5EQAhngsBALkRACGpCwEAuREAIeQLEAD6EQAh5QsQAPoRACHnC0AAuxEAIegLQAC7EQAh6QsBALkRACEF3gYAAP4ZACDfBgAA_xkAIOgGAACAGgAg5wsAAKgUACDoCwAAqBQAIBDeBgAAuhIAIN8GAADAEgAg6AYAAMMSACCECwAAwhIAMIULAAD5CgAQhgsAAMISADCHCwEAuREAIZkLAQC5EQAhngsBAAAAAakLAQC5EQAhywsAAMESACDkCxAA-hEAIeULEAD6EQAh5wtAALsRACHoC0AAuxEAIekLAQC5EQAhAwAAAPkKACABAAD6CgAwAgAA-woAIAMAAAD5CgAgAQAA-goAMAIAAPsKACABAAAA-QoAIBDZBgAAphIAIN4GAAC6EgAg3wYAAMASACCECwAAvxIAMIULAAD_CgAQhgsAAL8SADCHCwEAuREAIZkLAQC5EQAhngsBALkRACGpCwEAuREAIeMLAQC5EQAh5AsQAPoRACHlCxAAqxIAIeYLEACrEgAh5wtAALsRACHoC0AAuxEAIQfZBgAAhhkAIN4GAAD-GQAg3wYAAP8ZACDlCwAAqBQAIOYLAACoFAAg5wsAAKgUACDoCwAAqBQAIBHZBgAAphIAIN4GAAC6EgAg3wYAAMASACCECwAAvxIAMIULAAD_CgAQhgsAAL8SADCHCwEAuREAIZkLAQC5EQAhngsBAAAAAakLAQC5EQAhywsAAL4SACDjCwEAuREAIeQLEAD6EQAh5QsQAKsSACHmCxAAqxIAIecLQAC7EQAh6AtAALsRACEDAAAA_woAIAEAAIALADACAACBCwAgAQAAANUKACABAAAA2QoAIAEAAADdCgAgAQAAAPkKACABAAAA_woAIAMAAADhCgAgAQAA4goAMAIAAOMKACADAAAA5QoAIAEAAOYKADACAADnCgAgAwAAANkKACABAADaCgAwAgAA2woAIAneBgAAuhIAIIQLAAC9EgAwhQsAAIsLABCGCwAAvRIAMIcLAQC5EQAhmQsBALkRACGeCwEAuREAIakLAQDaEQAh1gsBALoRACEC3gYAAP4ZACCpCwAAqBQAIAveBgAAuhIAIIQLAAC9EgAwhQsAAIsLABCGCwAAvRIAMIcLAQC5EQAhmQsBALkRACGeCwEAAAABqQsBANoRACHLCwAAuxIAINYLAQC6EQAhqwwAALwSACADAAAAiwsAIAEAAIwLADACAACNCwAgAwAAAOkKACABAADqCgAwAgAA6woAIAreBgAAuhIAIO4GAAC6EgAghAsAALkSADCFCwAAkAsAEIYLAAC5EgAwhwsBALkRACGZCwEAuREAIdALAQC5EQAh0QsCAM4RACHSCwEAvBEAIQPeBgAA_hkAIO4GAAD-GQAg0gsAAKgUACAL3gYAALoSACDuBgAAuhIAIIQLAAC5EgAwhQsAAJALABCGCwAAuRIAMIcLAQC5EQAhmQsBALkRACHQCwEAuREAIdELAgDOEQAh0gsBALwRACGqDAAAuBIAIAMAAACQCwAgAQAAkQsAMAIAAJILACADAAAAkAsAIAEAAJELADACAACSCwAgAwAAANEKACABAADSCgAwAgAA0woAIAMAAADdCgAgAQAA3goAMAIAAN8KACADAAAA-QoAIAEAAPoKADACAAD7CgAgAwAAAP8KACABAACACwAwAgAAgQsAIAEAAADhCgAgAQAAAOUKACABAAAA2QoAIAEAAACLCwAgAQAAAOkKACABAAAAkAsAIAEAAACQCwAgAQAAANEKACABAAAA3QoAIAEAAAD5CgAgAQAAAP8KACADAAAA_woAIAEAAIALADACAACBCwAgEdkGAACmEgAghAsAAKoSADCFCwAApQsAEIYLAACqEgAwhwsBALkRACGdC0AA2xEAIZ4LAQC5EQAhwQtAANsRACHjCwEAuREAIeYLEACrEgAh6QsBANoRACHqCwEAvBEAIYkMAgCkEgAhkQwBALwRACGSDBAAqxIAIZMMIAD7EQAhlAwBANoRACEBAAAApQsAIBLZBgAAphIAIIQLAACjEgAwhQsAAKcLABCGCwAAoxIAMIcLAQC5EQAhnQtAANsRACGeCwEAuREAIcELQADbEQAh4wsBALkRACHqCwEAvBEAIYgMAQC8EQAhiQwCAKQSACGKDAIApBIAIYsMAgCkEgAhjAwBALwRACGNDAEAvBEAIY4MAQC8EQAhjwwAAaUSACEBAAAApwsAIAEAAADFCgAgAQAAAMkKACABAAAAzQoAIAEAAADRCgAgAQAAAP8KACABAAAAwwoAICSlAQAAshIAINoGAACzEgAg2wYAALQSACDqBgAA8xEAIPEGAAC1EgAg8gYAALYSACDzBgAAtxIAIIQLAACxEgAwhQsAAK8LABCGCwAAsRIAMIcLAQC5EQAhiQsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACGgCwEAuhEAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIcMLAQC8EQAhxAsBALoRACHHC0AAuxEAIdgLAQC8EQAh9gsBALwRACGdDAEAvBEAIZ4MAQC8EQAhnwwBALwRACGhDAABpRIAIaIMAQC8EQAhowwBALwRACGkDAEAvBEAIaUMAQC8EQAhpgwAALASACCnDAEAvBEAIagMAACwEgAgqQwBANoRACEXpQEAAPgZACDaBgAA-RkAINsGAAD6GQAg6gYAAMYXACDxBgAA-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-wsAIA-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_ZBgAAhBkAIIcLAQCsFAAhnQtAALUUACGeCwEArBQAIcELQAC1FAAh4wsBAKwUACHqCwEArhQAIYgMAQCuFAAhiQwCAIIZACGKDAIAghkAIYsMAgCCGQAhjAwBAK4UACGNDAEArhQAIY4MAQCuFAAhjwwAAYMZACECAAAAnwwAIA0AAKsMACAOhwsBAKwUACGdC0AAtRQAIZ4LAQCsFAAhwQtAALUUACHjCwEArBQAIeoLAQCuFAAhiAwBAK4UACGJDAIAghkAIYoMAgCCGQAhiwwCAIIZACGMDAEArhQAIY0MAQCuFAAhjgwBAK4UACGPDAABgxkAIQIAAACnCwAgDQAArQwAIAIAAACnCwAgDQAArQwAIAMAAACfDAAgFAAApgwAIBUAAKsMACABAAAAnwwAIAEAAACnCwAgDgcAAP0YACAaAAD-GAAgGwAAgRkAIBwAAIAZACAdAAD_GAAg6gsAAKgUACCIDAAAqBQAIIkMAACoFAAgigwAAKgUACCLDAAAqBQAIIwMAACoFAAgjQwAAKgUACCODAAAqBQAII8MAACoFAAgEYQLAACaEgAwhQsAALQMABCGCwAAmhIAMIcLAQCrEQAhnQtAAMERACGeCwEAqxEAIcELQADBEQAh4wsBAKsRACHqCwEArhEAIYgMAQCuEQAhiQwCAJsSACGKDAIAmxIAIYsMAgCbEgAhjAwBAK4RACGNDAEArhEAIY4MAQCuEQAhjwwAAZwSACEDAAAApwsAIAEAALMMADAZAAC0DAAgAwAAAKcLACABAACiDAAwAgAAnwwAIBCECwAAlxIAMIULAAC6DAAQhgsAAJcSADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAAAABpQsBANoRACHBC0AA2xEAIcILAQDaEQAhwwsBALoRACHECwEAuhEAIccLQAC7EQAhywsAAJgSACDMCwAAmRIAIPELAQDaEQAhAQAAALcMACABAAAAtwwAIA6ECwAAlxIAMIULAAC6DAAQhgsAAJcSADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIcMLAQC6EQAhxAsBALoRACHHC0AAuxEAIfELAQDaEQAhBKULAACoFAAgwgsAAKgUACDHCwAAqBQAIPELAACoFAAgAwAAALoMACABAAC7DAAwAgAAtwwAIAMAAAC6DAAgAQAAuwwAMAIAALcMACADAAAAugwAIAEAALsMADACAAC3DAAgC4cLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGlCwEAAAABwQtAAAAAAcILAQAAAAHDCwEAAAABxAsBAAAAAccLQAAAAAHxCwEAAAABAQ0AAL8MACALhwsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaULAQAAAAHBC0AAAAABwgsBAAAAAcMLAQAAAAHECwEAAAABxwtAAAAAAfELAQAAAAEBDQAAwQwAMAENAADBDAAwC4cLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACHBC0AAtRQAIcILAQCuFAAhwwsBAKwUACHECwEArBQAIccLQACtFAAh8QsBAK4UACECAAAAtwwAIA0AAMQMACALhwsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGlCwEArhQAIcELQAC1FAAhwgsBAK4UACHDCwEArBQAIcQLAQCsFAAhxwtAAK0UACHxCwEArhQAIQIAAAC6DAAgDQAAxgwAIAIAAAC6DAAgDQAAxgwAIAMAAAC3DAAgFAAAvwwAIBUAAMQMACABAAAAtwwAIAEAAAC6DAAgCQcAAPgYACAaAAD5GAAgGwAA_BgAIBwAAPsYACAdAAD6GAAgpQsAAKgUACDCCwAAqBQAIMcLAACoFAAg8QsAAKgUACAOhAsAAJYSADCFCwAAzQwAEIYLAACWEgAwhwsBAKsRACGKCwIAyhEAIZ0LQADBEQAhngsBAKsRACGlCwEAxxEAIcELQADBEQAhwgsBAMcRACHDCwEArBEAIcQLAQCsEQAhxwtAAK0RACHxCwEAxxEAIQMAAAC6DAAgAQAAzAwAMBkAAM0MACADAAAAugwAIAEAALsMADACAAC3DAAgFNAFAACTEgAg1AUAAIwSACDWBQAAghIAIIQLAACSEgAwhQsAANMMABCGCwAAkhIAMIcLAQC5EQAhigsCAM4RACGdC0AA2xEAIZ4LAQAAAAGgCwEAuhEAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIcMLAQC6EQAhxAsBALoRACHHC0AAuxEAIcsLAACUEgAgzAsAAJUSACDPCwEAvBEAIQEAAADQDAAgAQAAANAMACAS0AUAAJMSACDUBQAAjBIAINYFAACCEgAghAsAAJISADCFCwAA0wwAEIYLAACSEgAwhwsBALkRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACGgCwEAuhEAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIcMLAQC6EQAhxAsBALoRACHHC0AAuxEAIc8LAQC8EQAhB9AFAAD3GAAg1AUAAKcYACDWBQAA_xcAIKULAACoFAAgwgsAAKgUACDHCwAAqBQAIM8LAACoFAAgAwAAANMMACABAADUDAAwAgAA0AwAIAMAAADTDAAgAQAA1AwAMAIAANAMACADAAAA0wwAIAEAANQMADACAADQDAAgD9AFAAD0GAAg1AUAAPUYACDWBQAA9hgAIIcLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGgCwEAAAABpQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAABzwsBAAAAAQENAADYDAAgDIcLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGgCwEAAAABpQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAABzwsBAAAAAQENAADaDAAwAQ0AANoMADAP0AUAANYYACDUBQAA1xgAINYFAADYGAAghwsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGgCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHHC0AArRQAIc8LAQCuFAAhAgAAANAMACANAADdDAAgDIcLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhoAsBAKwUACGlCwEArhQAIcELQAC1FAAhwgsBAK4UACHDCwEArBQAIcQLAQCsFAAhxwtAAK0UACHPCwEArhQAIQIAAADTDAAgDQAA3wwAIAIAAADTDAAgDQAA3wwAIAMAAADQDAAgFAAA2AwAIBUAAN0MACABAAAA0AwAIAEAAADTDAAgCQcAANEYACAaAADSGAAgGwAA1RgAIBwAANQYACAdAADTGAAgpQsAAKgUACDCCwAAqBQAIMcLAACoFAAgzwsAAKgUACAPhAsAAJESADCFCwAA5gwAEIYLAACREgAwhwsBAKsRACGKCwIAyhEAIZ0LQADBEQAhngsBAKsRACGgCwEArBEAIaULAQDHEQAhwQtAAMERACHCCwEAxxEAIcMLAQCsEQAhxAsBAKwRACHHC0AArREAIc8LAQCuEQAhAwAAANMMACABAADlDAAwGQAA5gwAIAMAAADTDAAgAQAA1AwAMAIAANAMACABAAAA5AgAIAEAAADkCAAgAwAAAOIIACABAADjCAAwAgAA5AgAIAMAAADiCAAgAQAA4wgAMAIAAOQIACADAAAA4ggAIAEAAOMIADACAADkCAAgFc4FAADOGAAg0QUAAM8YACDUBQAA0BgAIIcLAQAAAAGJCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAbYLAQAAAAG3C0AAAAABuAsBAAAAAcELQAAAAAHCCwEAAAAB8QsBAAAAAfYLAQAAAAH6CwIAAAAB_gsQAAAAAYIMAQAAAAGGDEAAAAABhwwBAAAAAQENAADuDAAgEocLAQAAAAGJCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAbYLAQAAAAG3C0AAAAABuAsBAAAAAcELQAAAAAHCCwEAAAAB8QsBAAAAAfYLAQAAAAH6CwIAAAAB_gsQAAAAAYIMAQAAAAGGDEAAAAABhwwBAAAAAQENAADwDAAwAQ0AAPAMADAVzgUAALYYACDRBQAAtxgAINQFAAC4GAAghwsBAKwUACGJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhtgsBAK4UACG3C0AArRQAIbgLAQCuFAAhwQtAALUUACHCCwEArhQAIfELAQCsFAAh9gsBAK4UACH6CwIAyhQAIf4LEAC0FAAhggwBAK4UACGGDEAArRQAIYcMAQCuFAAhAgAAAOQIACANAADzDAAgEocLAQCsFAAhiQsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGlCwEArhQAIbYLAQCuFAAhtwtAAK0UACG4CwEArhQAIcELQAC1FAAhwgsBAK4UACHxCwEArBQAIfYLAQCuFAAh-gsCAMoUACH-CxAAtBQAIYIMAQCuFAAhhgxAAK0UACGHDAEArhQAIQIAAADiCAAgDQAA9QwAIAIAAADiCAAgDQAA9QwAIAMAAADkCAAgFAAA7gwAIBUAAPMMACABAAAA5AgAIAEAAADiCAAgDgcAALEYACAaAACyGAAgGwAAtRgAIBwAALQYACAdAACzGAAgpQsAAKgUACC2CwAAqBQAILcLAACoFAAguAsAAKgUACDCCwAAqBQAIPYLAACoFAAgggwAAKgUACCGDAAAqBQAIIcMAACoFAAgFYQLAACQEgAwhQsAAPwMABCGCwAAkBIAMIcLAQCrEQAhiQsBAKwRACGKCwIAyhEAIZ0LQADBEQAhngsBAKsRACGlCwEAxxEAIbYLAQCuEQAhtwtAAK0RACG4CwEAxxEAIcELQADBEQAhwgsBAMcRACHxCwEAqxEAIfYLAQCuEQAh-gsCAMoRACH-CxAAwBEAIYIMAQCuEQAhhgxAAK0RACGHDAEAxxEAIQMAAADiCAAgAQAA-wwAMBkAAPwMACADAAAA4ggAIAEAAOMIADACAADkCAAgAQAAAOgIACABAAAA6AgAIAMAAADmCAAgAQAA5wgAMAIAAOgIACADAAAA5ggAIAEAAOcIADACAADoCAAgAwAAAOYIACABAADnCAAwAgAA6AgAIAvPBQAArxgAINMFAACwGAAghwsBAAAAAZ4LAQAAAAGvCwIAAAABwQtAAAAAAfALAQAAAAHyCwEAAAAB9AsQAAAAAYEMAQAAAAGFDAEAAAABAQ0AAIQNACAJhwsBAAAAAZ4LAQAAAAGvCwIAAAABwQtAAAAAAfALAQAAAAHyCwEAAAAB9AsQAAAAAYEMAQAAAAGFDAEAAAABAQ0AAIYNADABDQAAhg0AMAvPBQAArRgAINMFAACuGAAghwsBAKwUACGeCwEArBQAIa8LAgDKFAAhwQtAALUUACHwCwEArBQAIfILAQCuFAAh9AsQALQUACGBDAEArBQAIYUMAQCuFAAhAgAAAOgIACANAACJDQAgCYcLAQCsFAAhngsBAKwUACGvCwIAyhQAIcELQAC1FAAh8AsBAKwUACHyCwEArhQAIfQLEAC0FAAhgQwBAKwUACGFDAEArhQAIQIAAADmCAAgDQAAiw0AIAIAAADmCAAgDQAAiw0AIAMAAADoCAAgFAAAhA0AIBUAAIkNACABAAAA6AgAIAEAAADmCAAgBwcAAKgYACAaAACpGAAgGwAArBgAIBwAAKsYACAdAACqGAAg8gsAAKgUACCFDAAAqBQAIAyECwAAjxIAMIULAACSDQAQhgsAAI8SADCHCwEAqxEAIZ4LAQCrEQAhrwsCAMoRACHBC0AAwREAIfALAQCrEQAh8gsBAMcRACH0CxAAwBEAIYEMAQCrEQAhhQwBAK4RACEDAAAA5ggAIAEAAJENADAZAACSDQAgAwAAAOYIACABAADnCAAwAgAA6AgAIBfRBQAAjBIAIIQLAACLEgAwhQsAAJgNABCGCwAAixIAMIcLAQC5EQAhiQsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBAAAAAaULAQDaEQAhtwtAALsRACG4CwEA2hEAIbkLQAC7EQAhugsBANoRACHBC0AA2xEAIcILAQDaEQAhywsAAI0SACD2CwEAvBEAIfoLAgDOEQAh_gsQAPoRACGCDAEAvBEAIYMMAQC8EQAhhAwAAI4SACABAAAAlQ0AIAEAAACVDQAgFdEFAACMEgAghAsAAIsSADCFCwAAmA0AEIYLAACLEgAwhwsBALkRACGJCwEAuhEAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIaULAQDaEQAhtwtAALsRACG4CwEA2hEAIbkLQAC7EQAhugsBANoRACHBC0AA2xEAIcILAQDaEQAh9gsBALwRACH6CwIAzhEAIf4LEAD6EQAhggwBALwRACGDDAEAvBEAIQrRBQAApxgAIKULAACoFAAgtwsAAKgUACC4CwAAqBQAILkLAACoFAAgugsAAKgUACDCCwAAqBQAIPYLAACoFAAgggwAAKgUACCDDAAAqBQAIAMAAACYDQAgAQAAmQ0AMAIAAJUNACADAAAAmA0AIAEAAJkNADACAACVDQAgAwAAAJgNACABAACZDQAwAgAAlQ0AIBLRBQAAphgAIIcLAQAAAAGJCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAbcLQAAAAAG4CwEAAAABuQtAAAAAAboLAQAAAAHBC0AAAAABwgsBAAAAAfYLAQAAAAH6CwIAAAAB_gsQAAAAAYIMAQAAAAGDDAEAAAABAQ0AAJ0NACARhwsBAAAAAYkLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGlCwEAAAABtwtAAAAAAbgLAQAAAAG5C0AAAAABugsBAAAAAcELQAAAAAHCCwEAAAAB9gsBAAAAAfoLAgAAAAH-CxAAAAABggwBAAAAAYMMAQAAAAEBDQAAnw0AMAENAACfDQAwEtEFAACZGAAghwsBAKwUACGJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhtwtAAK0UACG4CwEArhQAIbkLQACtFAAhugsBAK4UACHBC0AAtRQAIcILAQCuFAAh9gsBAK4UACH6CwIAyhQAIf4LEAC0FAAhggwBAK4UACGDDAEArhQAIQIAAACVDQAgDQAAog0AIBGHCwEArBQAIYkLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACG3C0AArRQAIbgLAQCuFAAhuQtAAK0UACG6CwEArhQAIcELQAC1FAAhwgsBAK4UACH2CwEArhQAIfoLAgDKFAAh_gsQALQUACGCDAEArhQAIYMMAQCuFAAhAgAAAJgNACANAACkDQAgAgAAAJgNACANAACkDQAgAwAAAJUNACAUAACdDQAgFQAAog0AIAEAAACVDQAgAQAAAJgNACAOBwAAlBgAIBoAAJUYACAbAACYGAAgHAAAlxgAIB0AAJYYACClCwAAqBQAILcLAACoFAAguAsAAKgUACC5CwAAqBQAILoLAACoFAAgwgsAAKgUACD2CwAAqBQAIIIMAACoFAAggwwAAKgUACAUhAsAAIoSADCFCwAAqw0AEIYLAACKEgAwhwsBAKsRACGJCwEArBEAIYoLAgDKEQAhnQtAAMERACGeCwEAqxEAIaULAQDHEQAhtwtAAK0RACG4CwEAxxEAIbkLQACtEQAhugsBAMcRACHBC0AAwREAIcILAQDHEQAh9gsBAK4RACH6CwIAyhEAIf4LEADAEQAhggwBAK4RACGDDAEArhEAIQMAAACYDQAgAQAAqg0AMBkAAKsNACADAAAAmA0AIAEAAJkNADACAACVDQAgAQAAAO0IACABAAAA7QgAIAMAAADrCAAgAQAA7AgAMAIAAO0IACADAAAA6wgAIAEAAOwIADACAADtCAAgAwAAAOsIACABAADsCAAwAgAA7QgAIAvOBQAAkhgAIM8FAACRGAAg0gUAAJAYACDTBQAAkxgAIIcLAQAAAAGeCwEAAAAB8AsBAAAAAfELAQAAAAH0CxAAAAABgAwBAAAAAYEMAQAAAAEBDQAAsw0AIAeHCwEAAAABngsBAAAAAfALAQAAAAHxCwEAAAAB9AsQAAAAAYAMAQAAAAGBDAEAAAABAQ0AALUNADABDQAAtQ0AMAvOBQAAjhgAIM8FAACNGAAg0gUAAIwYACDTBQAAjxgAIIcLAQCsFAAhngsBAKwUACHwCwEArBQAIfELAQCsFAAh9AsQALQUACGADAEArBQAIYEMAQCsFAAhAgAAAO0IACANAAC4DQAgB4cLAQCsFAAhngsBAKwUACHwCwEArBQAIfELAQCsFAAh9AsQALQUACGADAEArBQAIYEMAQCsFAAhAgAAAOsIACANAAC6DQAgAgAAAOsIACANAAC6DQAgAwAAAO0IACAUAACzDQAgFQAAuA0AIAEAAADtCAAgAQAAAOsIACAFBwAAhxgAIBoAAIgYACAbAACLGAAgHAAAihgAIB0AAIkYACAKhAsAAIkSADCFCwAAwQ0AEIYLAACJEgAwhwsBAKsRACGeCwEAqxEAIfALAQCrEQAh8QsBAKsRACH0CxAAwBEAIYAMAQCrEQAhgQwBAKsRACEDAAAA6wgAIAEAAMANADAZAADBDQAgAwAAAOsIACABAADsCAAwAgAA7QgAIBGECwAAhhIAMIULAADHDQAQhgsAAIYSADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAAAABpQsBANoRACHBC0AA2xEAIcILAQDaEQAhwwsBALoRACHECwEAuhEAIccLQAC7EQAhywsAAIcSACDMCwAAiBIAIM8LAQC8EQAh_wsAAP8RACABAAAAxA0AIAEAAADEDQAgD4QLAACGEgAwhQsAAMcNABCGCwAAhhIAMIcLAQC5EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhpQsBANoRACHBC0AA2xEAIcILAQDaEQAhwwsBALoRACHECwEAuhEAIccLQAC7EQAhzwsBALwRACH_CwAA_xEAIASlCwAAqBQAIMILAACoFAAgxwsAAKgUACDPCwAAqBQAIAMAAADHDQAgAQAAyA0AMAIAAMQNACADAAAAxw0AIAEAAMgNADACAADEDQAgAwAAAMcNACABAADIDQAwAgAAxA0AIAyHCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAABzwsBAAAAAf8LAACGGAAgAQ0AAMwNACAMhwsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaULAQAAAAHBC0AAAAABwgsBAAAAAcMLAQAAAAHECwEAAAABxwtAAAAAAc8LAQAAAAH_CwAAhhgAIAENAADODQAwAQ0AAM4NADAMhwsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGlCwEArhQAIcELQAC1FAAhwgsBAK4UACHDCwEArBQAIcQLAQCsFAAhxwtAAK0UACHPCwEArhQAIf8LAACFGAAgAgAAAMQNACANAADRDQAgDIcLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACHBC0AAtRQAIcILAQCuFAAhwwsBAKwUACHECwEArBQAIccLQACtFAAhzwsBAK4UACH_CwAAhRgAIAIAAADHDQAgDQAA0w0AIAIAAADHDQAgDQAA0w0AIAMAAADEDQAgFAAAzA0AIBUAANENACABAAAAxA0AIAEAAADHDQAgCQcAAIAYACAaAACBGAAgGwAAhBgAIBwAAIMYACAdAACCGAAgpQsAAKgUACDCCwAAqBQAIMcLAACoFAAgzwsAAKgUACAPhAsAAIUSADCFCwAA2g0AEIYLAACFEgAwhwsBAKsRACGKCwIAyhEAIZ0LQADBEQAhngsBAKsRACGlCwEAxxEAIcELQADBEQAhwgsBAMcRACHDCwEArBEAIcQLAQCsEQAhxwtAAK0RACHPCwEArhEAIf8LAAD_EQAgAwAAAMcNACABAADZDQAwGQAA2g0AIAMAAADHDQAgAQAAyA0AMAIAAMQNACAW0QUAAIISACCECwAAgRIAMIULAADgDQAQhgsAAIESADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAAAABpQsBANoRACHBC0AA2xEAIcILAQDaEQAhwwsBALoRACHECwEAuhEAIccLQAC7EQAhywsAAIMSACDMCwAAhBIAIPYLAQC8EQAh-gsCAM4RACH7CwEA2hEAIfwLEAD6EQAh_QsgAPsRACH-CxAA-hEAIQEAAADdDQAgAQAAAN0NACAU0QUAAIISACCECwAAgRIAMIULAADgDQAQhgsAAIESADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIcMLAQC6EQAhxAsBALoRACHHC0AAuxEAIfYLAQC8EQAh-gsCAM4RACH7CwEA2hEAIfwLEAD6EQAh_QsgAPsRACH-CxAA-hEAIQbRBQAA_xcAIKULAACoFAAgwgsAAKgUACDHCwAAqBQAIPYLAACoFAAg-wsAAKgUACADAAAA4A0AIAEAAOENADACAADdDQAgAwAAAOANACABAADhDQAwAgAA3Q0AIAMAAADgDQAgAQAA4Q0AMAIAAN0NACAR0QUAAP4XACCHCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAAB9gsBAAAAAfoLAgAAAAH7CwEAAAAB_AsQAAAAAf0LIAAAAAH-CxAAAAABAQ0AAOUNACAQhwsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaULAQAAAAHBC0AAAAABwgsBAAAAAcMLAQAAAAHECwEAAAABxwtAAAAAAfYLAQAAAAH6CwIAAAAB-wsBAAAAAfwLEAAAAAH9CyAAAAAB_gsQAAAAAQENAADnDQAwAQ0AAOcNADAR0QUAAPEXACCHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHHC0AArRQAIfYLAQCuFAAh-gsCAMoUACH7CwEArhQAIfwLEAC0FAAh_QsgANwUACH-CxAAtBQAIQIAAADdDQAgDQAA6g0AIBCHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHHC0AArRQAIfYLAQCuFAAh-gsCAMoUACH7CwEArhQAIfwLEAC0FAAh_QsgANwUACH-CxAAtBQAIQIAAADgDQAgDQAA7A0AIAIAAADgDQAgDQAA7A0AIAMAAADdDQAgFAAA5Q0AIBUAAOoNACABAAAA3Q0AIAEAAADgDQAgCgcAAOwXACAaAADtFwAgGwAA8BcAIBwAAO8XACAdAADuFwAgpQsAAKgUACDCCwAAqBQAIMcLAACoFAAg9gsAAKgUACD7CwAAqBQAIBOECwAAgBIAMIULAADzDQAQhgsAAIASADCHCwEAqxEAIYoLAgDKEQAhnQtAAMERACGeCwEAqxEAIaULAQDHEQAhwQtAAMERACHCCwEAxxEAIcMLAQCsEQAhxAsBAKwRACHHC0AArREAIfYLAQCuEQAh-gsCAMoRACH7CwEAxxEAIfwLEADAEQAh_QsgANURACH-CxAAwBEAIQMAAADgDQAgAQAA8g0AMBkAAPMNACADAAAA4A0AIAEAAOENADACAADdDQAgAQAAAPMIACABAAAA8wgAIAMAAADxCAAgAQAA8ggAMAIAAPMIACADAAAA8QgAIAEAAPIIADACAADzCAAgAwAAAPEIACABAADyCAAwAgAA8wgAIA3TBQAA6xcAINUFAADqFwAghwsBAAAAAZ4LAQAAAAGvCwIAAAAB7wsBAAAAAfALAQAAAAHxCwEAAAAB8gsBAAAAAfMLAQAAAAH0CxAAAAAB9QsAAOkXACD2CwEAAAABAQ0AAPsNACALhwsBAAAAAZ4LAQAAAAGvCwIAAAAB7wsBAAAAAfALAQAAAAHxCwEAAAAB8gsBAAAAAfMLAQAAAAH0CxAAAAAB9QsAAOkXACD2CwEAAAABAQ0AAP0NADABDQAA_Q0AMA3TBQAA6BcAINUFAADnFwAghwsBAKwUACGeCwEArBQAIa8LAgDKFAAh7wsBAKwUACHwCwEArBQAIfELAQCuFAAh8gsBAK4UACHzCwEArhQAIfQLEAC0FAAh9QsAAOYXACD2CwEArhQAIQIAAADzCAAgDQAAgA4AIAuHCwEArBQAIZ4LAQCsFAAhrwsCAMoUACHvCwEArBQAIfALAQCsFAAh8QsBAK4UACHyCwEArhQAIfMLAQCuFAAh9AsQALQUACH1CwAA5hcAIPYLAQCuFAAhAgAAAPEIACANAACCDgAgAgAAAPEIACANAACCDgAgAwAAAPMIACAUAAD7DQAgFQAAgA4AIAEAAADzCAAgAQAAAPEIACAJBwAA4RcAIBoAAOIXACAbAADlFwAgHAAA5BcAIB0AAOMXACDxCwAAqBQAIPILAACoFAAg8wsAAKgUACD2CwAAqBQAIA6ECwAA_hEAMIULAACJDgAQhgsAAP4RADCHCwEAqxEAIZ4LAQCrEQAhrwsCAMoRACHvCwEAqxEAIfALAQCrEQAh8QsBAMcRACHyCwEAxxEAIfMLAQDHEQAh9AsQAMARACH1CwAA_xEAIPYLAQCuEQAhAwAAAPEIACABAACIDgAwGQAAiQ4AIAMAAADxCAAgAQAA8ggAMAIAAPMIACAZ3QYAAPIRACCECwAA-REAMIULAACPDgAQhgsAAPkRADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAAAABpQsBANoRACGqCxAA-hEAIcELQADbEQAhwgsBANoRACHDCwEAuhEAIcQLAQC6EQAhxwtAALsRACHLCwAA_BEAIMwLAAD9EQAgzwsBALwRACHnC0AAuxEAIegLQAC7EQAh6gsBALoRACHrCwEA2hEAIewLAQC6EQAh7QsgAPsRACHuCyAA-xEAIQEAAACMDgAgAQAAAIwOACAX3QYAAPIRACCECwAA-REAMIULAACPDgAQhgsAAPkRADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIaULAQDaEQAhqgsQAPoRACHBC0AA2xEAIcILAQDaEQAhwwsBALoRACHECwEAuhEAIccLQAC7EQAhzwsBALwRACHnC0AAuxEAIegLQAC7EQAh6gsBALoRACHrCwEA2hEAIewLAQC6EQAh7QsgAPsRACHuCyAA-xEAIQjdBgAAxRcAIKULAACoFAAgwgsAAKgUACDHCwAAqBQAIM8LAACoFAAg5wsAAKgUACDoCwAAqBQAIOsLAACoFAAgAwAAAI8OACABAACQDgAwAgAAjA4AIAMAAACPDgAgAQAAkA4AMAIAAIwOACADAAAAjw4AIAEAAJAOADACAACMDgAgFN0GAADgFwAghwsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaULAQAAAAGqCxAAAAABwQtAAAAAAcILAQAAAAHDCwEAAAABxAsBAAAAAccLQAAAAAHPCwEAAAAB5wtAAAAAAegLQAAAAAHqCwEAAAAB6wsBAAAAAewLAQAAAAHtCyAAAAAB7gsgAAAAAQENAACUDgAgE4cLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGlCwEAAAABqgsQAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAABzwsBAAAAAecLQAAAAAHoC0AAAAAB6gsBAAAAAesLAQAAAAHsCwEAAAAB7QsgAAAAAe4LIAAAAAEBDQAAlg4AMAENAACWDgAwFN0GAADWFwAghwsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGlCwEArhQAIaoLEAC0FAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHHC0AArRQAIc8LAQCuFAAh5wtAAK0UACHoC0AArRQAIeoLAQCsFAAh6wsBAK4UACHsCwEArBQAIe0LIADcFAAh7gsgANwUACECAAAAjA4AIA0AAJkOACAThwsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGlCwEArhQAIaoLEAC0FAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHHC0AArRQAIc8LAQCuFAAh5wtAAK0UACHoC0AArRQAIeoLAQCsFAAh6wsBAK4UACHsCwEArBQAIe0LIADcFAAh7gsgANwUACECAAAAjw4AIA0AAJsOACACAAAAjw4AIA0AAJsOACADAAAAjA4AIBQAAJQOACAVAACZDgAgAQAAAIwOACABAAAAjw4AIAwHAADRFwAgGgAA0hcAIBsAANUXACAcAADUFwAgHQAA0xcAIKULAACoFAAgwgsAAKgUACDHCwAAqBQAIM8LAACoFAAg5wsAAKgUACDoCwAAqBQAIOsLAACoFAAgFoQLAAD4EQAwhQsAAKIOABCGCwAA-BEAMIcLAQCrEQAhigsCAMoRACGdC0AAwREAIZ4LAQCrEQAhpQsBAMcRACGqCxAAwBEAIcELQADBEQAhwgsBAMcRACHDCwEArBEAIcQLAQCsEQAhxwtAAK0RACHPCwEArhEAIecLQACtEQAh6AtAAK0RACHqCwEArBEAIesLAQDHEQAh7AsBAKwRACHtCyAA1REAIe4LIADVEQAhAwAAAI8OACABAAChDgAwGQAAog4AIAMAAACPDgAgAQAAkA4AMAIAAIwOACABAAAA-woAIAEAAAD7CgAgAwAAAPkKACABAAD6CgAwAgAA-woAIAMAAAD5CgAgAQAA-goAMAIAAPsKACADAAAA-QoAIAEAAPoKADACAAD7CgAgDN4GAACeFwAg3wYAAJAWACDoBgAAjxYAIIcLAQAAAAGZCwEAAAABngsBAAAAAakLAQAAAAHkCxAAAAAB5QsQAAAAAecLQAAAAAHoC0AAAAAB6QsBAAAAAQENAACqDgAgCYcLAQAAAAGZCwEAAAABngsBAAAAAakLAQAAAAHkCxAAAAAB5QsQAAAAAecLQAAAAAHoC0AAAAAB6QsBAAAAAQENAACsDgAwAQ0AAKwOADAM3gYAAJwXACDfBgAAjRYAIOgGAACMFgAghwsBAKwUACGZCwEArBQAIZ4LAQCsFAAhqQsBAKwUACHkCxAAtBQAIeULEAC0FAAh5wtAAK0UACHoC0AArRQAIekLAQCsFAAhAgAAAPsKACANAACvDgAgCYcLAQCsFAAhmQsBAKwUACGeCwEArBQAIakLAQCsFAAh5AsQALQUACHlCxAAtBQAIecLQACtFAAh6AtAAK0UACHpCwEArBQAIQIAAAD5CgAgDQAAsQ4AIAIAAAD5CgAgDQAAsQ4AIAMAAAD7CgAgFAAAqg4AIBUAAK8OACABAAAA-woAIAEAAAD5CgAgBwcAAMwXACAaAADNFwAgGwAA0BcAIBwAAM8XACAdAADOFwAg5wsAAKgUACDoCwAAqBQAIAyECwAA9xEAMIULAAC4DgAQhgsAAPcRADCHCwEAqxEAIZkLAQCrEQAhngsBAKsRACGpCwEAqxEAIeQLEADAEQAh5QsQAMARACHnC0AArREAIegLQACtEQAh6QsBAKsRACEDAAAA-QoAIAEAALcOADAZAAC4DgAgAwAAAPkKACABAAD6CgAwAgAA-woAIAEAAACBCwAgAQAAAIELACADAAAA_woAIAEAAIALADACAACBCwAgAwAAAP8KACABAACACwAwAgAAgQsAIAMAAAD_CgAgAQAAgAsAMAIAAIELACAN2QYAAP8VACDeBgAAkxcAIN8GAACAFgAghwsBAAAAAZkLAQAAAAGeCwEAAAABqQsBAAAAAeMLAQAAAAHkCxAAAAAB5QsQAAAAAeYLEAAAAAHnC0AAAAAB6AtAAAAAAQENAADADgAgCocLAQAAAAGZCwEAAAABngsBAAAAAakLAQAAAAHjCwEAAAAB5AsQAAAAAeULEAAAAAHmCxAAAAAB5wtAAAAAAegLQAAAAAEBDQAAwg4AMAENAADCDgAwDdkGAAD8FQAg3gYAAJEXACDfBgAA_RUAIIcLAQCsFAAhmQsBAKwUACGeCwEArBQAIakLAQCsFAAh4wsBAKwUACHkCxAAtBQAIeULEADQFAAh5gsQANAUACHnC0AArRQAIegLQACtFAAhAgAAAIELACANAADFDgAgCocLAQCsFAAhmQsBAKwUACGeCwEArBQAIakLAQCsFAAh4wsBAKwUACHkCxAAtBQAIeULEADQFAAh5gsQANAUACHnC0AArRQAIegLQACtFAAhAgAAAP8KACANAADHDgAgAgAAAP8KACANAADHDgAgAwAAAIELACAUAADADgAgFQAAxQ4AIAEAAACBCwAgAQAAAP8KACAJBwAAxxcAIBoAAMgXACAbAADLFwAgHAAAyhcAIB0AAMkXACDlCwAAqBQAIOYLAACoFAAg5wsAAKgUACDoCwAAqBQAIA2ECwAA9hEAMIULAADODgAQhgsAAPYRADCHCwEAqxEAIZkLAQCrEQAhngsBAKsRACGpCwEAqxEAIeMLAQCrEQAh5AsQAMARACHlCxAA0REAIeYLEADREQAh5wtAAK0RACHoC0AArREAIQMAAAD_CgAgAQAAzQ4AMBkAAM4OACADAAAA_woAIAEAAIALADACAACBCwAgFd0GAADvEQAg4AYAAPARACDnBgAA8REAIOkGAADyEQAg6gYAAPMRACCECwAA7hEAMIULAADUDgAQhgsAAO4RADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAAAABpQsBANoRACHBC0AA2xEAIcILAQDaEQAhwwsBALoRACHECwEAuhEAIccLQAC7EQAhywsAAPQRACDMCwAA9REAIOILAgDOEQAhAQAAANEOACABAAAA0Q4AIBPdBgAA7xEAIOAGAADwEQAg5wYAAPERACDpBgAA8hEAIOoGAADzEQAghAsAAO4RADCFCwAA1A4AEIYLAADuEQAwhwsBALkRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACGlCwEA2hEAIcELQADbEQAhwgsBANoRACHDCwEAuhEAIcQLAQC6EQAhxwtAALsRACHiCwIAzhEAIQjdBgAAwhcAIOAGAADDFwAg5wYAAMQXACDpBgAAxRcAIOoGAADGFwAgpQsAAKgUACDCCwAAqBQAIMcLAACoFAAgAwAAANQOACABAADVDgAwAgAA0Q4AIAMAAADUDgAgAQAA1Q4AMAIAANEOACADAAAA1A4AIAEAANUOADACAADRDgAgEN0GAAC9FwAg4AYAAL4XACDnBgAAvxcAIOkGAADAFwAg6gYAAMEXACCHCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAAB4gsCAAAAAQENAADZDgAgC4cLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGlCwEAAAABwQtAAAAAAcILAQAAAAHDCwEAAAABxAsBAAAAAccLQAAAAAHiCwIAAAABAQ0AANsOADABDQAA2w4AMBDdBgAAhBcAIOAGAACFFwAg5wYAAIYXACDpBgAAhxcAIOoGAACIFwAghwsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGlCwEArhQAIcELQAC1FAAhwgsBAK4UACHDCwEArBQAIcQLAQCsFAAhxwtAAK0UACHiCwIAyhQAIQIAAADRDgAgDQAA3g4AIAuHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHHC0AArRQAIeILAgDKFAAhAgAAANQOACANAADgDgAgAgAAANQOACANAADgDgAgAwAAANEOACAUAADZDgAgFQAA3g4AIAEAAADRDgAgAQAAANQOACAIBwAA_xYAIBoAAIAXACAbAACDFwAgHAAAghcAIB0AAIEXACClCwAAqBQAIMILAACoFAAgxwsAAKgUACAOhAsAAO0RADCFCwAA5w4AEIYLAADtEQAwhwsBAKsRACGKCwIAyhEAIZ0LQADBEQAhngsBAKsRACGlCwEAxxEAIcELQADBEQAhwgsBAMcRACHDCwEArBEAIcQLAQCsEQAhxwtAAK0RACHiCwIAyhEAIQMAAADUDgAgAQAA5g4AMBkAAOcOACADAAAA1A4AIAEAANUOADACAADRDgAgEIQLAADqEQAwhQsAAO0OABCGCwAA6hEAMIcLAQC5EQAhigsCAM4RACGdC0AA2xEAIZ4LAQAAAAGlCwEA2hEAIcELQADbEQAhwgsBANoRACHDCwEAuhEAIcQLAQC6EQAhxwtAALsRACHLCwAA6xEAIMwLAADsEQAg4QsBANoRACEBAAAA6g4AIAEAAADqDgAgDoQLAADqEQAwhQsAAO0OABCGCwAA6hEAMIcLAQC5EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhpQsBANoRACHBC0AA2xEAIcILAQDaEQAhwwsBALoRACHECwEAuhEAIccLQAC7EQAh4QsBANoRACEEpQsAAKgUACDCCwAAqBQAIMcLAACoFAAg4QsAAKgUACADAAAA7Q4AIAEAAO4OADACAADqDgAgAwAAAO0OACABAADuDgAwAgAA6g4AIAMAAADtDgAgAQAA7g4AMAIAAOoOACALhwsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaULAQAAAAHBC0AAAAABwgsBAAAAAcMLAQAAAAHECwEAAAABxwtAAAAAAeELAQAAAAEBDQAA8g4AIAuHCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAAB4QsBAAAAAQENAAD0DgAwAQ0AAPQOADALhwsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGlCwEArhQAIcELQAC1FAAhwgsBAK4UACHDCwEArBQAIcQLAQCsFAAhxwtAAK0UACHhCwEArhQAIQIAAADqDgAgDQAA9w4AIAuHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHHC0AArRQAIeELAQCuFAAhAgAAAO0OACANAAD5DgAgAgAAAO0OACANAAD5DgAgAwAAAOoOACAUAADyDgAgFQAA9w4AIAEAAADqDgAgAQAAAO0OACAJBwAA-hYAIBoAAPsWACAbAAD-FgAgHAAA_RYAIB0AAPwWACClCwAAqBQAIMILAACoFAAgxwsAAKgUACDhCwAAqBQAIA6ECwAA6REAMIULAACADwAQhgsAAOkRADCHCwEAqxEAIYoLAgDKEQAhnQtAAMERACGeCwEAqxEAIaULAQDHEQAhwQtAAMERACHCCwEAxxEAIcMLAQCsEQAhxAsBAKwRACHHC0AArREAIeELAQDHEQAhAwAAAO0OACABAAD_DgAwGQAAgA8AIAMAAADtDgAgAQAA7g4AMAIAAOoOACABAAAA1woAIAEAAADXCgAgAwAAANUKACABAADWCgAwAgAA1woAIAMAAADVCgAgAQAA1goAMAIAANcKACADAAAA1QoAIAEAANYKADACAADXCgAgJN8GAADuFgAg4wYAAO8WACDkBgAA8BYAIOcGAAD3FgAg6QYAAPgWACDqBgAA-RYAIOsGAADxFgAg7AYAAPIWACDtBgAA8xYAIO8GAAD0FgAg8AYAAPUWACDxBgAA9hYAIIcLAQAAAAGJCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAakLAQAAAAHBC0AAAAABwgsBAAAAAcMLAQAAAAHECwEAAAABxQsBAAAAAccLQAAAAAHPCwEAAAAB1wsBAAAAAdgLAQAAAAHZCwEAAAAB2gsBAAAAAdsLAQAAAAHcCwEAAAAB3QsQAAAAAd4LEAAAAAHfCxAAAAAB4AsQAAAAAQENAACIDwAgGIcLAQAAAAGJCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAakLAQAAAAHBC0AAAAABwgsBAAAAAcMLAQAAAAHECwEAAAABxQsBAAAAAccLQAAAAAHPCwEAAAAB1wsBAAAAAdgLAQAAAAHZCwEAAAAB2gsBAAAAAdsLAQAAAAHcCwEAAAAB3QsQAAAAAd4LEAAAAAHfCxAAAAAB4AsQAAAAAQENAACKDwAwAQ0AAIoPADAk3wYAAOUVACDjBgAA5hUAIOQGAADnFQAg5wYAAO4VACDpBgAA7xUAIOoGAADwFQAg6wYAAOgVACDsBgAA6RUAIO0GAADqFQAg7wYAAOsVACDwBgAA7BUAIPEGAADtFQAghwsBAKwUACGJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhqQsBAKwUACHBC0AAtRQAIcILAQCuFAAhwwsBAKwUACHECwEArBQAIcULAQCsFAAhxwtAAK0UACHPCwEArhQAIdcLAQCuFAAh2AsBAK4UACHZCwEArhQAIdoLAQCuFAAh2wsBAK4UACHcCwEArhQAId0LEADQFAAh3gsQANAUACHfCxAA0BQAIeALEADQFAAhAgAAANcKACANAACNDwAgGIcLAQCsFAAhiQsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGlCwEArhQAIakLAQCsFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHFCwEArBQAIccLQACtFAAhzwsBAK4UACHXCwEArhQAIdgLAQCuFAAh2QsBAK4UACHaCwEArhQAIdsLAQCuFAAh3AsBAK4UACHdCxAA0BQAId4LEADQFAAh3wsQANAUACHgCxAA0BQAIQIAAADVCgAgDQAAjw8AIAIAAADVCgAgDQAAjw8AIAMAAADXCgAgFAAAiA8AIBUAAI0PACABAAAA1woAIAEAAADVCgAgEwcAAOAVACAaAADhFQAgGwAA5BUAIBwAAOMVACAdAADiFQAgpQsAAKgUACDCCwAAqBQAIMcLAACoFAAgzwsAAKgUACDXCwAAqBQAINgLAACoFAAg2QsAAKgUACDaCwAAqBQAINsLAACoFAAg3AsAAKgUACDdCwAAqBQAIN4LAACoFAAg3wsAAKgUACDgCwAAqBQAIBuECwAA6BEAMIULAACWDwAQhgsAAOgRADCHCwEAqxEAIYkLAQCsEQAhigsCAMoRACGdC0AAwREAIZ4LAQCrEQAhpQsBAMcRACGpCwEAqxEAIcELQADBEQAhwgsBAMcRACHDCwEArBEAIcQLAQCsEQAhxQsBAKwRACHHC0AArREAIc8LAQCuEQAh1wsBAMcRACHYCwEArhEAIdkLAQCuEQAh2gsBAMcRACHbCwEAxxEAIdwLAQDHEQAh3QsQANERACHeCxAA0REAId8LEADREQAh4AsQANERACEDAAAA1QoAIAEAAJUPADAZAACWDwAgAwAAANUKACABAADWCgAwAgAA1woAIAEAAADbCgAgAQAAANsKACADAAAA2QoAIAEAANoKADACAADbCgAgAwAAANkKACABAADaCgAwAgAA2woAIAMAAADZCgAgAQAA2goAMAIAANsKACAG3gYAAN4VACDfBgAA3xUAIIcLAQAAAAGZCwEAAAABqQsBAAAAAaoLEAAAAAEBDQAAng8AIASHCwEAAAABmQsBAAAAAakLAQAAAAGqCxAAAAABAQ0AAKAPADABDQAAoA8AMAbeBgAA3BUAIN8GAADdFQAghwsBAKwUACGZCwEArBQAIakLAQCsFAAhqgsQALQUACECAAAA2woAIA0AAKMPACAEhwsBAKwUACGZCwEArBQAIakLAQCsFAAhqgsQALQUACECAAAA2QoAIA0AAKUPACACAAAA2QoAIA0AAKUPACADAAAA2woAIBQAAJ4PACAVAACjDwAgAQAAANsKACABAAAA2QoAIAUHAADXFQAgGgAA2BUAIBsAANsVACAcAADaFQAgHQAA2RUAIAeECwAA5xEAMIULAACsDwAQhgsAAOcRADCHCwEAqxEAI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-A8AMAjcBgAAvhUAIN4GAAC_FQAghwsBAKwUACGZCwEArBQAIZ4LAQCsFAAhzQsBAKwUACHOCwEArBQAIc8LAQCuFAAhAgAAANMKACANAAD7DwAgBocLAQCsFAAhmQsBAKwUACGeCwEArBQAIc0LAQCsFAAhzgsBAKwUACHPCwEArhQAIQIAAADRCgAgDQAA_Q8AIAIAAADRCgAgDQAA_Q8AIAMAAADTCgAgFAAA9g8AIBUAAPsPACABAAAA0woAIAEAAADRCgAgBAcAALsVACAcAAC9FQAgHQAAvBUAIM8LAACoFAAgCYQLAADjEQAwhQsAAIQQABCGCwAA4xEAMIcLAQCrEQAhmQsBAKsRACGeCwEAqxEAIc0LAQCrEQAhzgsBAKwRACHPCwEArhEAIQMAAADRCgAgAQAAgxAAMBkAAIQQACADAAAA0QoAIAEAANIKADACAADTCgAgFeMGAADcEQAg5AYAAN0RACDlBgAA3hEAIOYGAADfEQAghAsAANkRADCFCwAAihAAEIYLAADZEQAwhwsBALkRACGKCwIAzhEAIZ0LQADbEQAhngsBAAAAAaULAQDaEQAhwQtAANsRACHCCwEA2hEAIcMLAQC6EQAhxAsBALoRACHFCwEAuhEAIcYLAQDaEQAhxwtAALsRACHLCwAA4REAIMwLAADiEQAgAQAAAIcQACABAAAAhxAAIBPjBgAA3BEAIOQGAADdEQAg5QYAAN4RACDmBgAA3xEAIIQLAADZEQAwhQsAAIoQABCGCwAA2REAMIcLAQC5EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhpQsBANoRACHBC0AA2xEAIcILAQDaEQAhwwsBALoRACHECwEAuhEAIcULAQC6EQAhxgsBANoRACHHC0AAuxEAIQjjBgAAtxUAIOQGAAC4FQAg5QYAALkVACDmBgAAuhUAIKULAACoFAAgwgsAAKgUACDGCwAAqBQAIMcLAACoFAAgAwAAAIoQACABAACLEAAwAgAAhxAAIAMAAACKEAAgAQAAixAAMAIAAIcQACADAAAAihAAIAEAAIsQADACAACHEAAgEOMGAACzFQAg5AYAALQVACDlBgAAtRUAIOYGAAC2FQAghwsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaULAQAAAAHBC0AAAAABwgsBAAAAAcMLAQAAAAHECwEAAAABxQsBAAAAAcYLAQAAAAHHC0AAAAABAQ0AAI8QACAMhwsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaULAQAAAAHBC0AAAAABwgsBAAAAAcMLAQAAAAHECwEAAAABxQsBAAAAAcYLAQAAAAHHC0AAAAABAQ0AAJEQADABDQAAkRAAMBDjBgAAgBUAIOQGAACBFQAg5QYAAIIVACDmBgAAgxUAIIcLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACHBC0AAtRQAIcILAQCuFAAhwwsBAKwUACHECwEArBQAIcULAQCsFAAhxgsBAK4UACHHC0AArRQAIQIAAACHEAAgDQAAlBAAIAyHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHFCwEArBQAIcYLAQCuFAAhxwtAAK0UACECAAAAihAAIA0AAJYQACACAAAAihAAIA0AAJYQACADAAAAhxAAIBQAAI8QACAVAACUEAAgAQAAAIcQACABAAAAihAAIAkHAAD7FAAgGgAA_BQAIBsAAP8UACAcAAD-FAAgHQAA_RQAIKULAACoFAAgwgsAAKgUACDGCwAAqBQAIMcLAACoFAAgD4QLAADYEQAwhQsAAJ0QABCGCwAA2BEAMIcLAQCrEQAhigsCAMoRACGdC0AAwREAIZ4LAQCrEQAhpQsBAMcRACHBC0AAwREAIcILAQDHEQAhwwsBAKwRACHECwEArBEAIcULAQCsEQAhxgsBAMcRACHHC0AArREAIQMAAACKEAAgAQAAnBAAMBkAAJ0QACADAAAAihAAIAEAAIsQADACAACHEAAgAQAAAO8KACABAAAA7woAIAMAAADtCgAgAQAA7goAMAIAAO8KACADAAAA7QoAIAEAAO4KADACAADvCgAgAwAAAO0KACABAADuCgAwAgAA7woAICDRBQAA-RQAIOEGAAD4FAAg4wYAAPoUACCHCwEAAAABiQsBAAAAAYoLAgAAAAGaCwEAAAABnQtAAAAAAZ4LAQAAAAGgCwEAAAABogsBAAAAAaMLAQAAAAGlCwEAAAABsAsBAAAAAbELAQAAAAGyCwEAAAABswsBAAAAAbQLIAAAAAG1CxAAAAABtgsBAAAAAbcLQAAAAAG4CwEAAAABuQtAAAAAAboLAQAAAAG7C0AAAAABvAsBAAAAAb0LQAAAAAG-CwEAAAABvwtAAAAAAcALAQAAAAHBC0AAAAABwgsBAAAAAQENAAClEAAgHYcLAQAAAAGJCwEAAAABigsCAAAAAZoLAQAAAAGdC0AAAAABngsBAAAAAaALAQAAAAGiCwEAAAABowsBAAAAAaULAQAAAAGwCwEAAAABsQsBAAAAAbILAQAAAAGzCwEAAAABtAsgAAAAAbULEAAAAAG2CwEAAAABtwtAAAAAAbgLAQAAAAG5C0AAAAABugsBAAAAAbsLQAAAAAG8CwEAAAABvQtAAAAAAb4LAQAAAAG_C0AAAAABwAsBAAAAAcELQAAAAAHCCwEAAAABAQ0AAKcQADABDQAApxAAMCDRBQAA3hQAIOEGAADdFAAg4wYAAN8UACCHCwEArBQAIYkLAQCsFAAhigsCAMoUACGaCwEArBQAIZ0LQAC1FAAhngsBAKwUACGgCwEArBQAIaILAQCuFAAhowsBAK4UACGlCwEArhQAIbALAQCsFAAhsQsBAK4UACGyCwEArhQAIbMLAQCuFAAhtAsgANwUACG1CxAAtBQAIbYLAQCuFAAhtwtAAK0UACG4CwEArhQAIbkLQACtFAAhugsBAK4UACG7C0AArRQAIbwLAQCuFAAhvQtAAK0UACG-CwEArhQAIb8LQACtFAAhwAsBAK4UACHBC0AAtRQAIcILAQCuFAAhAgAAAO8KACANAACqEAAgHYcLAQCsFAAhiQsBAKwUACGKCwIAyhQAIZoLAQCsFAAhnQtAALUUACGeCwEArBQAIaALAQCsFAAhogsBAK4UACGjCwEArhQAIaULAQCuFAAhsAsBAKwUACGxCwEArhQAIbILAQCuFAAhswsBAK4UACG0CyAA3BQAIbULEAC0FAAhtgsBAK4UACG3C0AArRQAIbgLAQCuFAAhuQtAAK0UACG6CwEArhQAIbsLQACtFAAhvAsBAK4UACG9C0AArRQAIb4LAQCuFAAhvwtAAK0UACHACwEArhQAIcELQAC1FAAhwgsBAK4UACECAAAA7QoAIA0AAKwQACACAAAA7QoAIA0AAKwQACADAAAA7woAIBQAAKUQACAVAACqEAAgAQAAAO8KACABAAAA7QoAIBcHAADXFAAgGgAA2BQAIBsAANsUACAcAADaFAAgHQAA2RQAIKILAACoFAAgowsAAKgUACClCwAAqBQAILELAACoFAAgsgsAAKgUACCzCwAAqBQAILYLAACoFAAgtwsAAKgUACC4CwAAqBQAILkLAACoFAAgugsAAKgUACC7CwAAqBQAILwLAACoFAAgvQsAAKgUACC-CwAAqBQAIL8LAACoFAAgwAsAAKgUACDCCwAAqBQAICCECwAA1BEAMIULAACzEAAQhgsAANQRADCHCwEAqxEAIYkLAQCsEQAhigsCAMoRACGaCwEAqxEAIZ0LQADBEQAhngsBAKsRACGgCwEArBEAIaILAQCuEQAhowsBAK4RACGlCwEAxxEAIbALAQCsEQAhsQsBAMcRACGyCwEArhEAIbMLAQCuEQAhtAsgANURACG1CxAAwBEAIbYLAQCuEQAhtwtAAK0RACG4CwEAxxEAIbkLQACtEQAhugsBAMcRACG7C0AArREAIbwLAQDHEQAhvQtAAK0RACG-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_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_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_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_woAIMoLAAD_CgAgAocLAQAAAAGeCwEAAAABAocLAQAAAAHDCwEAAAABDYQLAAD2EQAwhQsAAM4OABCGCwAA9hEAMIcLAQCrEQAhmQsBAKsRACGeCwEAqxEAIakLAQCrEQAh4wsBAKsRACHkCxAAwBEAIeULEADREQAh5gsQANERACHnC0AArREAIegLQACtEQAhDIQLAAD3EQAwhQsAALgOABCGCwAA9xEAMIcLAQCrEQAhmQsBAKsRACGeCwEAqxEAIakLAQCrEQAh5AsQAMARACHlCxAAwBEAIecLQACtEQAh6AtAAK0RACHpCwEAqxEAIRaECwAA-BEAMIULAACiDgAQhgsAAPgRADCHCwEAqxEAIYoLAgDKEQAhnQtAAMERACGeCwEAqxEAIaULAQDHEQAhqgsQAMARACHBC0AAwREAIcILAQDHEQAhwwsBAKwRACHECwEArBEAIccLQACtEQAhzwsBAK4RACHnC0AArREAIegLQACtEQAh6gsBAKwRACHrCwEAxxEAIewLAQCsEQAh7QsgANURACHuCyAA1REAIRfdBgAA8hEAIIQLAAD5EQAwhQsAAI8OABCGCwAA-REAMIcLAQC5EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhpQsBANoRACGqCxAA-hEAIcELQADbEQAhwgsBANoRACHDCwEAuhEAIcQLAQC6EQAhxwtAALsRACHPCwEAvBEAIecLQAC7EQAh6AtAALsRACHqCwEAuhEAIesLAQDaEQAh7AsBALoRACHtCyAA-xEAIe4LIAD7EQAhCI0LEAAAAAGOCxAAAAAEjwsQAAAABJALEAAAAAGRCxAAAAABkgsQAAAAAZMLEAAAAAGXCxAAxREAIQKNCyAAAAABlwsgANcRACEChwsBAAAAAZ4LAQAAAAEChwsBAAAAAcMLAQAAAAEOhAsAAP4RADCFCwAAiQ4AEIYLAAD-EQAwhwsBAKsRACGeCwEAqxEAIa8LAgDKEQAh7wsBAKsRACHwCwEAqxEAIfELAQDHEQAh8gsBAMcRACHzCwEAxxEAIfQLEADAEQAh9QsAAP8RACD2CwEArhEAIQSNCxAAAAAF9wsQAAAAAfgLEAAAAAT5CxAAAAAEE4QLAACAEgAwhQsAAPMNABCGCwAAgBIAMIcLAQCrEQAhigsCAMoRACGdC0AAwREAIZ4LAQCrEQAhpQsBAMcRACHBC0AAwREAIcILAQDHEQAhwwsBAKwRACHECwEArBEAIccLQACtEQAh9gsBAK4RACH6CwIAyhEAIfsLAQDHEQAh_AsQAMARACH9CyAA1REAIf4LEADAEQAhFNEFAACCEgAghAsAAIESADCFCwAA4A0AEIYLAACBEgAwhwsBALkRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACGlCwEA2hEAIcELQADbEQAhwgsBANoRACHDCwEAuhEAIcQLAQC6EQAhxwtAALsRACH2CwEAvBEAIfoLAgDOEQAh-wsBANoRACH8CxAA-hEAIf0LIAD7EQAh_gsQAPoRACEDyAsAAPEIACDJCwAA8QgAIMoLAADxCAAgAocLAQAAAAGeCwEAAAABAocLAQAAAAHDCwEAAAABD4QLAACFEgAwhQsAANoNABCGCwAAhRIAMIcLAQCrEQAhigsCAMoRACGdC0AAwREAIZ4LAQCrEQAhpQsBAMcRACHBC0AAwREAIcILAQDHEQAhwwsBAKwRACHECwEArBEAIccLQACtEQAhzwsBAK4RACH_CwAA_xEAIA-ECwAAhhIAMIULAADHDQAQhgsAAIYSADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIcMLAQC6EQAhxAsBALoRACHHC0AAuxEAIc8LAQC8EQAh_wsAAP8RACAChwsBAAAAAZ4LAQAAAAEChwsBAAAAAcMLAQAAAAEKhAsAAIkSADCFCwAAwQ0AEIYLAACJEgAwhwsBAKsRACGeCwEAqxEAIfALAQCrEQAh8QsBAKsRACH0CxAAwBEAIYAMAQCrEQAhgQwBAKsRACEUhAsAAIoSADCFCwAAqw0AEIYLAACKEgAwhwsBAKsRACGJCwEArBEAIYoLAgDKEQAhnQtAAMERACGeCwEAqxEAIaULAQDHEQAhtwtAAK0RACG4CwEAxxEAIbkLQACtEQAhugsBAMcRACHBC0AAwREAIcILAQDHEQAh9gsBAK4RACH6CwIAyhEAIf4LEADAEQAhggwBAK4RACGDDAEArhEAIRXRBQAAjBIAIIQLAACLEgAwhQsAAJgNABCGCwAAixIAMIcLAQC5EQAhiQsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACGlCwEA2hEAIbcLQAC7EQAhuAsBANoRACG5C0AAuxEAIboLAQDaEQAhwQtAANsRACHCCwEA2hEAIfYLAQC8EQAh-gsCAM4RACH-CxAA-hEAIYIMAQC8EQAhgwwBALwRACEDyAsAAOsIACDJCwAA6wgAIMoLAADrCAAgAocLAQAAAAGeCwEAAAABAocLAQAAAAH6CwIAAAABDIQLAACPEgAwhQsAAJINABCGCwAAjxIAMIcLAQCrEQAhngsBAKsRACGvCwIAyhEAIcELQADBEQAh8AsBAKsRACHyCwEAxxEAIfQLEADAEQAhgQwBAKsRACGFDAEArhEAIRWECwAAkBIAMIULAAD8DAAQhgsAAJASADCHCwEAqxEAIYkLAQCsEQAhigsCAMoRACGdC0AAwREAIZ4LAQCrEQAhpQsBAMcRACG2CwEArhEAIbcLQACtEQAhuAsBAMcRACHBC0AAwREAIcILAQDHEQAh8QsBAKsRACH2CwEArhEAIfoLAgDKEQAh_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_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_DIAAAAABwAyAAAAAAcEMgAAAAAERhAsAAOwSADCFCwAAjgoAEIYLAADsEgAwhwsBAKsRACGeCwEAqxEAIcIMQADBEQAhwwwBAMcRACHEDAEAxxEAIcUMAQDHEQAhxgwBAKwRACHHDAEArBEAIcgMAQCuEQAhyQwAAO0SACDKDAAA7RIAIMsMAQCuEQAhzAwBAMcRACHNDAEArhEAIQ8HAACwEQAgHAAA7hIAIB0AAO4SACCNC4AAAAABkAuAAAAAAZELgAAAAAGSC4AAAAABkwuAAAAAAZcLgAAAAAG8DAEAAAABvQwBAAAAAb4MAQAAAAG_DIAAAAABwAyAAAAAAcEMgAAAAAEMjQuAAAAAAZALgAAAAAGRC4AAAAABkguAAAAAAZMLgAAAAAGXC4AAAAABvAwBAAAAAb0MAQAAAAG-DAEAAAABvwyAAAAAAcAMgAAAAAHBDIAAAAABEYQLAADvEgAwhQsAAPsJABCGCwAA7xIAMIcLAQC5EQAhngsBALkRACHCDEAA2xEAIcMMAQDaEQAhxAwBANoRACHFDAEA2hEAIcYMAQC6EQAhxwwBALoRACHIDAEAvBEAIckMAADwEgAgygwAAPASACDLDAEAvBEAIcwMAQDaEQAhzQwBALwRACEMjQuAAAAAAZALgAAAAAGRC4AAAAABkguAAAAAAZMLgAAAAAGXC4AAAAABvAwBAAAAAb0MAQAAAAG-DAEAAAABvwyAAAAAAcAMgAAAAAHBDIAAAAABDYQLAADxEgAwhQsAAPUJABCGCwAA8RIAMIcLAQCrEQAhiAsBAKwRACGKCwIAyhEAIZ0LQADBEQAhngsBAKsRACG1CwAA6BIAIMILAQDHEQAhzgwBAKwRACHPDAEAqxEAIdAMAQCsEQAhDYQLAADyEgAwhQsAAOIJABCGCwAA8hIAMIcLAQC5EQAhiAsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACG1CwAA6xIAIMILAQDaEQAhzgwBALoRACHPDAEAuREAIdAMAQC6EQAhBYcLAQAAAAGICwEAAAABzgwBAAAAAc8MAQAAAAHQDAEAAAABD4QLAAD0EgAwhQsAANwJABCGCwAA9BIAMIcLAQCrEQAhigsCAMoRACGdC0AAwREAIZ4LAQCrEQAhpQsBAMcRACHBC0AAwREAIcILAQDHEQAhxwtAAK0RACHxCwEAxxEAIYIMAQCsEQAh0gwBAK4RACHTDAEAxxEAIQ-ECwAA9RIAMIULAADJCQAQhgsAAPUSADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIccLQAC7EQAh8QsBANoRACGCDAEAuhEAIdIMAQC8EQAh0wwBANoRACEChwsBAAAAAZ4LAQAAAAEHhAsAAPcSADCFCwAAwwkAEIYLAAD3EgAwhwsBAKsRACHBC0AAwREAIdQMAQCrEQAh1QwBAKsRACENhAsAAPgSADCFCwAArQkAEIYLAAD4EgAwhwsBAKsRACGKCwIAyhEAIZ0LQADBEQAhngsBAKsRACGlCwEAxxEAIcELQADBEQAhwgsBAMcRACHECwEArBEAIccLQACtEQAh1gwBAMcRACEOtgMAAPoSACCECwAA-RIAMIULAACaCQAQhgsAAPkSADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIcQLAQC6EQAhxwtAALsRACHWDAEA2hEAIQPICwAAxQUAIMkLAADFBQAgygsAAMUFACAChwsBAAAAAZ4LAQAAAAEPhAsAAPwSADCFCwAAlAkAEIYLAAD8EgAwhwsBAKsRACGKCwIAyhEAIZ0LQADBEQAhngsBAKsRACGlCwEAxxEAIcELQADBEQAhwgsBAMcRACHDCwEArBEAIcQLAQCsEQAhxwtAAK0RACHhCwEAxxEAIdcMAQDHEQAhEdcFAAD-EgAg2AUAAIwSACCECwAA_RIAMIULAACBCQAQhgsAAP0SADCHCwEAuREAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIcMLAQC6EQAhxAsBALoRACHHC0AAuxEAIeELAQDaEQAh1wwBANoRACEDyAsAAOIIACDJCwAA4ggAIMoLAADiCAAgAocLAQAAAAGeCwEAAAABENMFAACCEwAg1QUAAIETACCECwAAgBMAMIULAADxCAAQhgsAAIATADCHCwEAuREAIZ4LAQC5EQAhrwsCAM4RACHvCwEAuREAIfALAQC5EQAh8QsBANoRACHyCwEA2hEAIfMLAQDaEQAh9AsQAPoRACH1CwAA_xEAIPYLAQC8EQAhFtEFAACCEgAghAsAAIESADCFCwAA4A0AEIYLAACBEgAwhwsBALkRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACGlCwEA2hEAIcELQADbEQAhwgsBANoRACHDCwEAuhEAIcQLAQC6EQAhxwtAALsRACH2CwEAvBEAIfoLAgDOEQAh-wsBANoRACH8CxAA-hEAIf0LIAD7EQAh_gsQAPoRACHlDQAA4A0AIOYNAADgDQAgFNAFAACTEgAg1AUAAIwSACDWBQAAghIAIIQLAACSEgAwhQsAANMMABCGCwAAkhIAMIcLAQC5EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhoAsBALoRACGlCwEA2hEAIcELQADbEQAhwgsBANoRACHDCwEAuhEAIcQLAQC6EQAhxwtAALsRACHPCwEAvBEAIeUNAADTDAAg5g0AANMMACAChwsBAAAAAZ4LAQAAAAEOzgUAAIcTACDPBQAAhhMAINIFAACFEwAg0wUAAIITACCECwAAhBMAMIULAADrCAAQhgsAAIQTADCHCwEAuREAIZ4LAQC5EQAh8AsBALkRACHxCwEAuREAIfQLEAD6EQAhgAwBALkRACGBDAEAuREAIRfRBQAAjBIAIIQLAACLEgAwhQsAAJgNABCGCwAAixIAMIcLAQC5EQAhiQsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACGlCwEA2hEAIbcLQAC7EQAhuAsBANoRACG5C0AAuxEAIboLAQDaEQAhwQtAANsRACHCCwEA2hEAIfYLAQC8EQAh-gsCAM4RACH-CxAA-hEAIYIMAQC8EQAhgwwBALwRACHlDQAAmA0AIOYNAACYDQAgGs4FAACHEwAg0QUAAJMSACDUBQAAjBIAIIQLAACMEwAwhQsAAOIIABCGCwAAjBMAMIcLAQC5EQAhiQsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACGlCwEA2hEAIbYLAQC8EQAhtwtAALsRACG4CwEA2hEAIcELQADbEQAhwgsBANoRACHxCwEAuREAIfYLAQC8EQAh-gsCAM4RACH-CxAA-hEAIYIMAQC8EQAhhgxAALsRACGHDAEA2hEAIeUNAADiCAAg5g0AAOIIACAT1wUAAP4SACDYBQAAjBIAIIQLAAD9EgAwhQsAAIEJABCGCwAA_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-wxAAK0RACH8DAEAqxEAIf0MAQCrEQAh_gxAAMERACEThAsAAKgTADCFCwAAxQYAEIYLAACoEwAwngsBAKsRACHBC0AAwREAIcsMAQCuEQAh1QwBAMcRACHkDEAAwREAIewMAQCrEQAh-wxAAK0RACH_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_EwAgsgMAAMATACCzAwAAwRMAILsDAADCEwAghAsAALsTADCFCwAAtAUAEIYLAAC7EwAwiQsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACHBC0AA2xEAIcQLAQC6EQAhnQwBALoRACHzDAEAuhEAIZQNAQC6EQAhlQ0BALoRACGWDUAAuxEAIQPICwAAkwUAIMkLAACTBQAgygsAAJMFACADyAsAAJcFACDJCwAAlwUAIMoLAACXBQAgA8gLAACbBQAgyQsAAJsFACDKCwAAmwUAIAPICwAAnwUAIMkLAACfBQAgygsAAJ8FACADyAsAAKgFACDJCwAAqAUAIMoLAACoBQAgA8gLAACsBQAgyQsAAKwFACDKCwAArAUAIAPICwAAsAUAIMkLAACwBQAgygsAALAFACAChwsBAAAAAZ4LAQAAAAEChwsBAAAAAewMAQAAAAEZpQEAAJ4TACCmAQAAxhMAILcDAADHEwAguQMAAPoSACC6AwAAyBMAIIQLAADFEwAwhQsAALAFABCGCwAAxRMAMIcLAQC5EQAhiQsBALoRACGKCwIAzhEAIZ0LQADbEQAhngsBALkRACGgCwEAuhEAIaULAQDaEQAhwQtAANsRACHCCwEA2hEAIfELAQDaEQAh7AwBANoRACHtDAEAuhEAIe4MAQDaEQAh7wwBANoRACHwDEAAuxEAIfEMQAC7EQAh8gwCAM4RACEXpwEAALwTACCoAQAAvRMAIKkBAAC-EwAgrAEAAL8TACCyAwAAwBMAILMDAADBEwAguwMAAMITACCECwAAuxMAMIULAAC0BQAQhgsAALsTADCJCwEAuhEAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIcELQADbEQAhxAsBALoRACGdDAEAuhEAIfMMAQC6EQAhlA0BALoRACGVDQEAuhEAIZYNQAC7EQAh5Q0AALQFACDmDQAAtAUAIAPICwAAwQUAIMkLAADBBQAgygsAAMEFACADyAsAAMsFACDJCwAAywUAIMoLAADLBQAgDKYBAADKEwAghAsAAMkTADCFCwAArAUAEIYLAADJEwAwngsBALkRACHBC0AA2xEAIeQMQADbEQAh7AwBALkRACH1DAEAuhEAIfYMAQC6EQAh9wwBALoRACH4DEAAuxEAIRenAQAAvBMAIKgBAAC9EwAgqQEAAL4TACCsAQAAvxMAILIDAADAEwAgswMAAMETACC7AwAAwhMAIIQLAAC7EwAwhQsAALQFABCGCwAAuxMAMIkLAQC6EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhwQtAANsRACHECwEAuhEAIZ0MAQC6EQAh8wwBALoRACGUDQEAuhEAIZUNAQC6EQAhlg1AALsRACHlDQAAtAUAIOYNAAC0BQAgC6YBAADKEwAghAsAAMsTADCFCwAAqAUAEIYLAADLEwAwngsBALkRACGgCwEAuhEAIcELQADbEQAh5AxAANsRACHsDAEAuREAIfcMAQC6EQAh-AxAALsRACEMqgEAAM0TACCECwAAzBMAMIULAACjBQAQhgsAAMwTADCeCwEAuREAIeQMQADbEQAh9wwBALoRACH4DEAAuxEAIfsMQAC7EQAh_AwBALkRACH9DAEAuREAIf4MQADbEQAhF6YBAADKEwAgqwEAAM8TACCECwAAzhMAMIULAACfBQAQhgsAAM4TADCeCwEAuREAIcELQADbEQAhywwBALwRACHVDAEA2hEAIeQMQADbEQAh7AwBALkRACH7DEAAuxEAIf8MAQC6EQAhgA0BALwRACGBDQEAuhEAIYINAQC8EQAhgw0BALwRACGEDQAAsBIAIIUNQAC7EQAhhg1AANsRACGHDQEAvBEAIeUNAACfBQAg5g0AAJ8FACAVpgEAAMoTACCrAQAAzxMAIIQLAADOEwAwhQsAAJ8FABCGCwAAzhMAMJ4LAQC5EQAhwQtAANsRACHLDAEAvBEAIdUMAQDaEQAh5AxAANsRACHsDAEAuREAIfsMQAC7EQAh_wwBALoRACGADQEAvBEAIYENAQC6EQAhgg0BALwRACGDDQEAvBEAIYQNAACwEgAghQ1AALsRACGGDUAA2xEAIYcNAQC8EQAhA8gLAACjBQAgyQsAAKMFACDKCwAAowUAIAmmAQAAyhMAIIQLAADQEwAwhQsAAJsFABCGCwAA0BMAMJ4LAQC5EQAhwQtAANsRACHsDAEAuREAIfgMQAC7EQAhiA0BALoRACEPpgEAAMoTACCECwAA0RMAMIULAACXBQAQhgsAANETADCeCwEAuREAIaALAQC6EQAhwQtAANsRACGVDAEAvBEAIewMAQC5EQAhiQ0AAaUSACGKDQABpRIAIYsNQAC7EQAhjA1AALsRACGNDQQA0hMAIY4NQAC7EQAhCI0LBAAAAAGOCwQAAAAFjwsEAAAABZALBAAAAAGRCwQAAAABkgsEAAAAAZMLBAAAAAGXCwQArRMAIQKgCwEAAAAB7AwBAAAAAQymAQAAyhMAIIQLAADUEwAwhQsAAJMFABCGCwAA1BMAMJ4LAQC5EQAhoAsBALoRACHsDAEAuREAIY8NAQC6EQAhkA0BALoRACGRDQAA6xIAIJINIAD7EQAhkw1AANsRACEC8wwBAAAAAZQNAQAAAAEJhAsAANYTADCFCwAAjgUAEIYLAADWEwAwnQtAAMERACHCCwEAxxEAIc8LAQCsEQAh0AwBAKwRACGdDSAA1REAIZ4NAADoEgAgCYQLAADXEwAwhQsAAPsEABCGCwAA1xMAMJ0LQADbEQAhwgsBANoRACHPCwEAuhEAIdAMAQC6EQAhnQ0gAPsRACGeDQAA6xIAIAmECwAA2BMAMIULAAD1BAAQhgsAANgTADCeCwEAqxEAIbILAQCuEQAhwgxAAMERACHLDAEArhEAIfMMAQCsEQAh9AwgANURACEJhAsAANkTADCFCwAA4gQAEIYLAADZEwAwngsBALkRACGyCwEAvBEAIcIMQADbEQAhywwBALwRACHzDAEAuhEAIfQMIAD7EQAhCoQLAADaEwAwhQsAANwEABCGCwAA2hMAMJ4LAQCrEQAhoAsBAKwRACHBC0AAwREAIeQMQADBEQAh7AwBAKsRACH3DAEArBEAIfgMQACtEQAhC4QLAADbEwAwhQsAAMYEABCGCwAA2xMAMJ4LAQCrEQAh5AxAAMERACH3DAEArBEAIfgMQACtEQAh-wxAAK0RACH8DAEAqxEAIf0MAQCrEQAh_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_AEAIAPICwAAgAIAIMkLAACAAgAgygsAAIACACADyAsAAIQCACDJCwAAhAIAIMoLAACEAgAgA8gLAACNAgAgyQsAAI0CACDKCwAAjQIAIAPICwAAkQIAIMkLAACRAgAgygsAAJECACAN3QYAAOgSACCECwAA9hMAMIULAAD4AgAQhgsAAPYTADCHCwEAqxEAIZ4LAQCrEQAhsgsBAKwRACG6CwEAxxEAIcELQADBEQAhqQ0BAKwRACGqDUAAwREAIasNAQCrEQAhrA1AAK0RACEN3QYAAOsSACCECwAA9xMAMIULAADlAgAQhgsAAPcTADCHCwEAuREAIZ4LAQC5EQAhsgsBALoRACG6CwEA2hEAIcELQADbEQAhqQ0BALoRACGqDUAA2xEAIasNAQC5EQAhrA1AALsRACELhAsAAPgTADCFCwAA3wIAEIYLAAD4EwAwhwsBAKsRACGyCwEArhEAIbULBADhEwAh6AtAAK0RACGTDUAAwREAIa0NAQCsEQAhrg0BAKwRACGvDQEAqxEAIQ0GAADoEgAghAsAAPkTADCFCwAAyQIAEIYLAAD5EwAwhwsBAKsRACGyCwEArhEAIecLQADBEQAh6AtAAK0RACGTDUAAwREAIa4NAQCsEQAhrw0BAKsRACGwDQEArBEAIbENAQCsEQAhEoQLAAD6EwAwhQsAALMCABCGCwAA-hMAMIkLAQCsEQAhngsBAKsRACGyCwEArBEAIYYMQACtEQAhhwwBAMcRACG4DAAA6BIAIMYMAQCsEQAh5AxAAMERACGhDQEArBEAIaINAQCsEQAhow0AAO0SACCrDQEAqxEAIbINQADBEQAhsw0BAK4RACG0DUAArREAIRSwAQAA_BMAILEBAAD9EwAghAsAAPsTADCFCwAAkQIAEIYLAAD7EwAwiQsBALoRACGeCwEAuREAIbILAQC6EQAhhgxAALsRACGHDAEA2hEAIbgMAADrEgAgxgwBALoRACHkDEAA2xEAIaENAQC6EQAhog0BALoRACGjDQAA8BIAIKsNAQC5EQAhsg1AANsRACGzDQEAvBEAIbQNQAC7EQAhFqUBAADtEwAgpwEAAPATACCoAQAA8RMAIKkBAADyEwAgrAEAAPMTACCtAQAA9BMAIK4BAAD1EwAgrwEAAPUTACCECwAA7xMAMIULAACdAgAQhgsAAO8TADCJCwEAuhEAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIcELQADbEQAhxAsBALoRACGdDAEAuhEAIfMMAQC6EQAhlg1AALsRACHlDQAAnQIAIOYNAACdAgAgFqUBAADtEwAgpwEAAPATACCoAQAA8RMAIKkBAADyEwAgrAEAAPMTACCtAQAA9BMAIK4BAAD1EwAgrwEAAPUTACCECwAA7xMAMIULAACdAgAQhgsAAO8TADCJCwEAuhEAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIcELQADbEQAhxAsBALoRACGdDAEAuhEAIfMMAQC6EQAhlg1AALsRACHlDQAAnQIAIOYNAACdAgAgC6YBAAD8EwAghAsAAP4TADCFCwAAjQIAEIYLAAD-EwAwngsBALkRACGgCwEAuhEAIcELQADbEQAh5AxAANsRACHsDAEAuREAIfcMAQC6EQAh-AxAALsRACEMqgEAAIAUACCECwAA_xMAMIULAACIAgAQhgsAAP8TADCeCwEAuREAIeQMQADbEQAh9wwBALoRACH4DEAAuxEAIfsMQAC7EQAh_AwBALkRACH9DAEAuREAIf4MQADbEQAhFKYBAAD8EwAgqwEAAIIUACCECwAAgRQAMIULAACEAgAQhgsAAIEUADCeCwEAuREAIcELQADbEQAhywwBALwRACHkDEAA2xEAIewMAQC5EQAh-wxAALsRACGBDQEAuhEAIYINAQC8EQAhgw0BALwRACGEDQAAsBIAIIUNQAC7EQAhhg1AANsRACGHDQEAvBEAIeUNAACEAgAg5g0AAIQCACASpgEAAPwTACCrAQAAghQAIIQLAACBFAAwhQsAAIQCABCGCwAAgRQAMJ4LAQC5EQAhwQtAANsRACHLDAEAvBEAIeQMQADbEQAh7AwBALkRACH7DEAAuxEAIYENAQC6EQAhgg0BALwRACGDDQEAvBEAIYQNAACwEgAghQ1AALsRACGGDUAA2xEAIYcNAQC8EQAhA8gLAACIAgAgyQsAAIgCACDKCwAAiAIAIAmmAQAA_BMAIIQLAACDFAAwhQsAAIACABCGCwAAgxQAMJ4LAQC5EQAhwQtAANsRACHsDAEAuREAIfgMQAC7EQAhiA0BALoRACEPpgEAAPwTACCECwAAhBQAMIULAAD8AQAQhgsAAIQUADCeCwEAuREAIaALAQC6EQAhwQtAANsRACGVDAEAvBEAIewMAQC5EQAhiQ0AAaUSACGKDQABpRIAIYsNQAC7EQAhjA1AALsRACGNDQQA0hMAIY4NQAC7EQAhAqALAQAAAAHsDAEAAAABDKYBAAD8EwAghAsAAIYUADCFCwAA-AEAEIYLAACGFAAwngsBALkRACGgCwEAuhEAIewMAQC5EQAhjw0BALoRACGQDQEAuhEAIZENAADrEgAgkg0gAPsRACGTDUAA2xEAIQKlDQEAAAABpg0BAAAAAQmiAQAA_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_yIAIBUAAIYjACDnDQAAgCMAIOgNAACFIwAg7Q0AAO8KACADFAAAgyMAIOcNAACEIwAg7Q0AANcKACADFAAAgSMAIOcNAACCIwAg7Q0AAIcQACADFAAA_yIAIOcNAACAIwAg7Q0AAO8KACAAAAAAAAXqDQIAAAAB8Q0CAAAAAfINAgAAAAHzDQIAAAAB9A0CAAAAAQAAAAAABeoNEAAAAAHxDRAAAAAB8g0QAAAAAfMNEAAAAAH0DRAAAAABBRQAAPQiACAVAAD9IgAg5w0AAPUiACDoDQAA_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_C0AAuxEAIcALAQDaEQAhwQtAANsRACHCCwEA2hEAIRuJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaALAQCsFAAhogsBAK4UACGjCwEArhQAIaULAQCuFAAhsAsBAKwUACGxCwEArhQAIbILAQCuFAAhswsBAK4UACG0CyAA3BQAIbULEAC0FAAhtgsBAK4UACG3C0AArRQAIbgLAQCuFAAhuQtAAK0UACG6CwEArhQAIbsLQACtFAAhvAsBAK4UACG9C0AArRQAIb4LAQCuFAAhvwtAAK0UACHACwEArhQAIcELQAC1FAAhwgsBAK4UACEd0QUAAN4UACDjBgAA3xQAIIkLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhoAsBAKwUACGiCwEArhQAIaMLAQCuFAAhpQsBAK4UACGwCwEArBQAIbELAQCuFAAhsgsBAK4UACGzCwEArhQAIbQLIADcFAAhtQsQALQUACG2CwEArhQAIbcLQACtFAAhuAsBAK4UACG5C0AArRQAIboLAQCuFAAhuwtAAK0UACG8CwEArhQAIb0LQACtFAAhvgsBAK4UACG_C0AArRQAIcALAQCuFAAhwQtAALUUACHCCwEArhQAIR3RBQAA-RQAIOMGAAD6FAAgiQsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaALAQAAAAGiCwEAAAABowsBAAAAAaULAQAAAAGwCwEAAAABsQsBAAAAAbILAQAAAAGzCwEAAAABtAsgAAAAAbULEAAAAAG2CwEAAAABtwtAAAAAAbgLAQAAAAG5C0AAAAABugsBAAAAAbsLQAAAAAG8CwEAAAABvQtAAAAAAb4LAQAAAAG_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-FQAgAwAAAIELACAUAAD-FQAgFQAA-xUAIAENAAC0IgAwEdkGAACmEgAg3gYAALoSACDfBgAAwBIAIIQLAAC_EgAwhQsAAP8KABCGCwAAvxIAMIcLAQC5EQAhmQsBALkRACGeCwEAAAABqQsBALkRACHLCwAAvhIAIOMLAQC5EQAh5AsQAPoRACHlCxAAqxIAIeYLEACrEgAh5wtAALsRACHoC0AAuxEAIQIAAACBCwAgDQAA-xUAIAIAAAD5FQAgDQAA-hUAIA2ECwAA-BUAMIULAAD5FQAQhgsAAPgVADCHCwEAuREAIZkLAQC5EQAhngsBALkRACGpCwEAuREAIeMLAQC5EQAh5AsQAPoRACHlCxAAqxIAIeYLEACrEgAh5wtAALsRACHoC0AAuxEAIQ2ECwAA-BUAMIULAAD5FQAQhgsAAPgVADCHCwEAuREAIZkLAQC5EQAhngsBALkRACGpCwEAuREAIeMLAQC5EQAh5AsQAPoRACHlCxAAqxIAIeYLEACrEgAh5wtAALsRACHoC0AAuxEAIQieCwEArBQAIakLAQCsFAAh4wsBAKwUACHkCxAAtBQAIeULEADQFAAh5gsQANAUACHnC0AArRQAIegLQACtFAAhCtkGAAD8FQAg3wYAAP0VACCeCwEArBQAIakLAQCsFAAh4wsBAKwUACHkCxAAtBQAIeULEADQFAAh5gsQANAUACHnC0AArRQAIegLQACtFAAhBRQAAKwiACAVAACyIgAg5w0AAK0iACDoDQAAsSIAIO0NAADDCgAgBRQAAKoiACAVAACvIgAg5w0AAKsiACDoDQAAriIAIO0NAADRDgAgCtkGAAD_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-BUAMArZBgAA_xUAIN4GAACTFwAgmQsBAAAAAZ4LAQAAAAHjCwEAAAAB5AsQAAAAAeULEAAAAAHmCxAAAAAB5wtAAAAAAegLQAAAAAECAAAAgQsAIBQAAJIXACADAAAAgQsAIBQAAJIXACAVAACQFwAgAQ0AAJMiADACAAAAgQsAIA0AAJAXACACAAAA-RUAIA0AAI8XACAImQsBAKwUACGeCwEArBQAIeMLAQCsFAAh5AsQALQUACHlCxAA0BQAIeYLEADQFAAh5wtAAK0UACHoC0AArRQAIQrZBgAA_BUAIN4GAACRFwAgmQsBAKwUACGeCwEArBQAIeMLAQCsFAAh5AsQALQUACHlCxAA0BQAIeYLEADQFAAh5wtAAK0UACHoC0AArRQAIQUUAACOIgAgFQAAkSIAIOcNAACPIgAg6A0AAJAiACDtDQAA1woAIArZBgAA_xUAIN4GAACTFwAgmQsBAAAAAZ4LAQAAAAHjCwEAAAAB5AsQAAAAAeULEAAAAAHmCxAAAAAB5wtAAAAAAegLQAAAAAEDFAAAjiIAIOcNAACPIgAg7Q0AANcKACAJ3gYAAJ4XACDoBgAAjxYAIJkLAQAAAAGeCwEAAAAB5AsQAAAAAeULEAAAAAHnC0AAAAAB6AtAAAAAAekLAQAAAAECAAAA-woAIBQAAJ0XACADAAAA-woAIBQAAJ0XACAVAACbFwAgAQ0AAI0iADACAAAA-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_CEAIBUAAIIiACDnDQAA_SEAIOgNAACBIgAg7Q0AAN0NACAFFAAA-iEAIBUAAP8hACDnDQAA-yEAIOgNAAD-IQAg7Q0AANAMACAB6g0QAAAABAMUAAD8IQAg5w0AAP0hACDtDQAA3Q0AIAMUAAD6IQAg5w0AAPshACDtDQAA0AwAIAAAAAAACxQAAPIXADAVAAD3FwAw5w0AAPMXADDoDQAA9BcAMOkNAAD1FwAg6g0AAPYXADDrDQAA9hcAMOwNAAD2FwAw7Q0AAPYXADDuDQAA-BcAMO8NAAD5FwAwCtMFAADrFwAgngsBAAAAAa8LAgAAAAHwCwEAAAAB8QsBAAAAAfILAQAAAAHzCwEAAAAB9AsQAAAAAfULAADpFwAg9gsBAAAAAQIAAADzCAAgFAAA_RcAIAMAAADzCAAgFAAA_RcAIBUAAPwXACABDQAA-SEAMBHTBQAAghMAINUFAACBEwAghAsAAIATADCFCwAA8QgAEIYLAACAEwAwhwsBALkRACGeCwEAAAABrwsCAM4RACHLCwAA_xIAIO8LAQC5EQAh8AsBALkRACHxCwEA2hEAIfILAQDaEQAh8wsBANoRACH0CxAA-hEAIfULAAD_EQAg9gsBALwRACECAAAA8wgAIA0AAPwXACACAAAA-hcAIA0AAPsXACAOhAsAAPkXADCFCwAA-hcAEIYLAAD5FwAwhwsBALkRACGeCwEAuREAIa8LAgDOEQAh7wsBALkRACHwCwEAuREAIfELAQDaEQAh8gsBANoRACHzCwEA2hEAIfQLEAD6EQAh9QsAAP8RACD2CwEAvBEAIQ6ECwAA-RcAMIULAAD6FwAQhgsAAPkXADCHCwEAuREAIZ4LAQC5EQAhrwsCAM4RACHvCwEAuREAIfALAQC5EQAh8QsBANoRACHyCwEA2hEAIfMLAQDaEQAh9AsQAPoRACH1CwAA_xEAIPYLAQC8EQAhCZ4LAQCsFAAhrwsCAMoUACHwCwEArBQAIfELAQCuFAAh8gsBAK4UACHzCwEArhQAIfQLEAC0FAAh9QsAAOYXACD2CwEArhQAIQrTBQAA6BcAIJ4LAQCsFAAhrwsCAMoUACHwCwEArBQAIfELAQCuFAAh8gsBAK4UACHzCwEArhQAIfQLEAC0FAAh9QsAAOYXACD2CwEArhQAIQrTBQAA6xcAIJ4LAQAAAAGvCwIAAAAB8AsBAAAAAfELAQAAAAHyCwEAAAAB8wsBAAAAAfQLEAAAAAH1CwAA6RcAIPYLAQAAAAEEFAAA8hcAMOcNAADzFwAw6Q0AAPUXACDtDQAA9hcAMAAAAAAAAALqDRAAAAAE8A0QAAAABQHqDRAAAAAEAAAAAAAFFAAA6yEAIBUAAPchACDnDQAA7CEAIOgNAAD2IQAg7Q0AAJUNACAFFAAA6SEAIBUAAPQhACDnDQAA6iEAIOgNAADzIQAg7Q0AAOQIACAFFAAA5yEAIBUAAPEhACDnDQAA6CEAIOgNAADwIQAg7Q0AAOAIACAFFAAA5SEAIBUAAO4hACDnDQAA5iEAIOgNAADtIQAg7Q0AANAMACADFAAA6yEAIOcNAADsIQAg7Q0AAJUNACADFAAA6SEAIOcNAADqIQAg7Q0AAOQIACADFAAA5yEAIOcNAADoIQAg7Q0AAOAIACADFAAA5SEAIOcNAADmIQAg7Q0AANAMACAAAAAAAAsUAACaGAAwFQAAnxgAMOcNAACbGAAw6A0AAJwYADDpDQAAnRgAIOoNAACeGAAw6w0AAJ4YADDsDQAAnhgAMO0NAACeGAAw7g0AAKAYADDvDQAAoRgAMAjOBQAAkhgAIM8FAACRGAAg0wUAAJMYACCeCwEAAAAB8AsBAAAAAfELAQAAAAH0CxAAAAABgQwBAAAAAQIAAADtCAAgFAAApRgAIAMAAADtCAAgFAAApRgAIBUAAKQYACABDQAA5CEAMA_OBQAAhxMAIM8FAACGEwAg0gUAAIUTACDTBQAAghMAIIQLAACEEwAwhQsAAOsIABCGCwAAhBMAMIcLAQC5EQAhngsBAAAAAcsLAACDEwAg8AsBALkRACHxCwEAuREAIfQLEAD6EQAhgAwBALkRACGBDAEAuREAIQIAAADtCAAgDQAApBgAIAIAAACiGAAgDQAAoxgAIAqECwAAoRgAMIULAACiGAAQhgsAAKEYADCHCwEAuREAIZ4LAQC5EQAh8AsBALkRACHxCwEAuREAIfQLEAD6EQAhgAwBALkRACGBDAEAuREAIQqECwAAoRgAMIULAACiGAAQhgsAAKEYADCHCwEAuREAIZ4LAQC5EQAh8AsBALkRACHxCwEAuREAIfQLEAD6EQAhgAwBALkRACGBDAEAuREAIQWeCwEArBQAIfALAQCsFAAh8QsBAKwUACH0CxAAtBQAIYEMAQCsFAAhCM4FAACOGAAgzwUAAI0YACDTBQAAjxgAIJ4LAQCsFAAh8AsBAKwUACHxCwEArBQAIfQLEAC0FAAhgQwBAKwUACEIzgUAAJIYACDPBQAAkRgAINMFAACTGAAgngsBAAAAAfALAQAAAAHxCwEAAAAB9AsQAAAAAYEMAQAAAAEEFAAAmhgAMOcNAACbGAAw6Q0AAJ0YACDtDQAAnhgAMAAAAAAAAAUUAADcIQAgFQAA4iEAIOcNAADdIQAg6A0AAOEhACDtDQAA5AgAIAUUAADaIQAgFQAA3yEAIOcNAADbIQAg6A0AAN4hACDtDQAA0AwAIAMUAADcIQAg5w0AAN0hACDtDQAA5AgAIAMUAADaIQAg5w0AANshACDtDQAA0AwAIAAAAAAABRQAANMhACAVAADYIQAg5w0AANQhACDoDQAA1yEAIO0NAADgCAAgCxQAAMIYADAVAADHGAAw5w0AAMMYADDoDQAAxBgAMOkNAADFGAAg6g0AAMYYADDrDQAAxhgAMOwNAADGGAAw7Q0AAMYYADDuDQAAyBgAMO8NAADJGAAwCxQAALkYADAVAAC9GAAw5w0AALoYADDoDQAAuxgAMOkNAAC8GAAg6g0AAJ4YADDrDQAAnhgAMOwNAACeGAAw7Q0AAJ4YADDuDQAAvhgAMO8NAAChGAAwCM4FAACSGAAg0gUAAJAYACDTBQAAkxgAIJ4LAQAAAAHwCwEAAAAB8QsBAAAAAfQLEAAAAAGADAEAAAABAgAAAO0IACAUAADBGAAgAwAAAO0IACAUAADBGAAgFQAAwBgAIAENAADWIQAwAgAAAO0IACANAADAGAAgAgAAAKIYACANAAC_GAAgBZ4LAQCsFAAh8AsBAKwUACHxCwEArBQAIfQLEAC0FAAhgAwBAKwUACEIzgUAAI4YACDSBQAAjBgAINMFAACPGAAgngsBAKwUACHwCwEArBQAIfELAQCsFAAh9AsQALQUACGADAEArBQAIQjOBQAAkhgAINIFAACQGAAg0wUAAJMYACCeCwEAAAAB8AsBAAAAAfELAQAAAAH0CxAAAAABgAwBAAAAAQjTBQAAsBgAIJ4LAQAAAAGvCwIAAAABwQtAAAAAAfALAQAAAAHyCwEAAAAB9AsQAAAAAYUMAQAAAAECAAAA6AgAIBQAAM0YACADAAAA6AgAIBQAAM0YACAVAADMGAAgAQ0AANUhADAPzwUAAIYTACDTBQAAghMAIIQLAACJEwAwhQsAAOYIABCGCwAAiRMAMIcLAQC5EQAhngsBAAAAAa8LAgDOEQAhwQtAANsRACHLCwAAiBMAIPALAQC5EQAh8gsBANoRACH0CxAA-hEAIYEMAQC5EQAhhQwBALwRACECAAAA6AgAIA0AAMwYACACAAAAyhgAIA0AAMsYACAMhAsAAMkYADCFCwAAyhgAEIYLAADJGAAwhwsBALkRACGeCwEAuREAIa8LAgDOEQAhwQtAANsRACHwCwEAuREAIfILAQDaEQAh9AsQAPoRACGBDAEAuREAIYUMAQC8EQAhDIQLAADJGAAwhQsAAMoYABCGCwAAyRgAMIcLAQC5EQAhngsBALkRACGvCwIAzhEAIcELQADbEQAh8AsBALkRACHyCwEA2hEAIfQLEAD6EQAhgQwBALkRACGFDAEAvBEAIQeeCwEArBQAIa8LAgDKFAAhwQtAALUUACHwCwEArBQAIfILAQCuFAAh9AsQALQUACGFDAEArhQAIQjTBQAArhgAIJ4LAQCsFAAhrwsCAMoUACHBC0AAtRQAIfALAQCsFAAh8gsBAK4UACH0CxAAtBQAIYUMAQCuFAAhCNMFAACwGAAgngsBAAAAAa8LAgAAAAHBC0AAAAAB8AsBAAAAAfILAQAAAAH0CxAAAAABhQwBAAAAAQMUAADTIQAg5w0AANQhACDtDQAA4AgAIAQUAADCGAAw5w0AAMMYADDpDQAAxRgAIO0NAADGGAAwBBQAALkYADDnDQAAuhgAMOkNAAC8GAAg7Q0AAJ4YADAAAAAAAAsUAADrGAAwFQAA7xgAMOcNAADsGAAw6A0AAO0YADDpDQAA7hgAIOoNAADGGAAw6w0AAMYYADDsDQAAxhgAMO0NAADGGAAw7g0AAPAYADDvDQAAyRgAMAsUAADiGAAwFQAA5hgAMOcNAADjGAAw6A0AAOQYADDpDQAA5RgAIOoNAACeGAAw6w0AAJ4YADDsDQAAnhgAMO0NAACeGAAw7g0AAOcYADDvDQAAoRgAMAsUAADZGAAwFQAA3RgAMOcNAADaGAAw6A0AANsYADDpDQAA3BgAIOoNAAD2FwAw6w0AAPYXADDsDQAA9hcAMO0NAAD2FwAw7g0AAN4YADDvDQAA-RcAMArVBQAA6hcAIJ4LAQAAAAGvCwIAAAAB7wsBAAAAAfELAQAAAAHyCwEAAAAB8wsBAAAAAfQLEAAAAAH1CwAA6RcAIPYLAQAAAAECAAAA8wgAIBQAAOEYACADAAAA8wgAIBQAAOEYACAVAADgGAAgAQ0AANIhADACAAAA8wgAIA0AAOAYACACAAAA-hcAIA0AAN8YACAJngsBAKwUACGvCwIAyhQAIe8LAQCsFAAh8QsBAK4UACHyCwEArhQAIfMLAQCuFAAh9AsQALQUACH1CwAA5hcAIPYLAQCuFAAhCtUFAADnFwAgngsBAKwUACGvCwIAyhQAIe8LAQCsFAAh8QsBAK4UACHyCwEArhQAIfMLAQCuFAAh9AsQALQUACH1CwAA5hcAIPYLAQCuFAAhCtUFAADqFwAgngsBAAAAAa8LAgAAAAHvCwEAAAAB8QsBAAAAAfILAQAAAAHzCwEAAAAB9AsQAAAAAfULAADpFwAg9gsBAAAAAQjOBQAAkhgAIM8FAACRGAAg0gUAAJAYACCeCwEAAAAB8QsBAAAAAfQLEAAAAAGADAEAAAABgQwBAAAAAQIAAADtCAAgFAAA6hgAIAMAAADtCAAgFAAA6hgAIBUAAOkYACABDQAA0SEAMAIAAADtCAAgDQAA6RgAIAIAAACiGAAgDQAA6BgAIAWeCwEArBQAIfELAQCsFAAh9AsQALQUACGADAEArBQAIYEMAQCsFAAhCM4FAACOGAAgzwUAAI0YACDSBQAAjBgAIJ4LAQCsFAAh8QsBAKwUACH0CxAAtBQAIYAMAQCsFAAhgQwBAKwUACEIzgUAAJIYACDPBQAAkRgAINIFAACQGAAgngsBAAAAAfELAQAAAAH0CxAAAAABgAwBAAAAAYEMAQAAAAEIzwUAAK8YACCeCwEAAAABrwsCAAAAAcELQAAAAAHyCwEAAAAB9AsQAAAAAYEMAQAAAAGFDAEAAAABAgAAAOgIACAUAADzGAAgAwAAAOgIACAUAADzGAAgFQAA8hgAIAENAADQIQAwAgAAAOgIACANAADyGAAgAgAAAMoYACANAADxGAAgB54LAQCsFAAhrwsCAMoUACHBC0AAtRQAIfILAQCuFAAh9AsQALQUACGBDAEArBQAIYUMAQCuFAAhCM8FAACtGAAgngsBAKwUACGvCwIAyhQAIcELQAC1FAAh8gsBAK4UACH0CxAAtBQAIYEMAQCsFAAhhQwBAK4UACEIzwUAAK8YACCeCwEAAAABrwsCAAAAAcELQAAAAAHyCwEAAAAB9AsQAAAAAYEMAQAAAAGFDAEAAAABBBQAAOsYADDnDQAA7BgAMOkNAADuGAAg7Q0AAMYYADAEFAAA4hgAMOcNAADjGAAw6Q0AAOUYACDtDQAAnhgAMAQUAADZGAAw5w0AANoYADDpDQAA3BgAIO0NAAD2FwAwAAAAAAAAAAAAAAAF6g0CAAAAAfENAgAAAAHyDQIAAAAB8w0CAAAAAfQNAgAAAAEB6g0AAQAAAQUUAADLIQAgFQAAziEAIOcNAADMIQAg6A0AAM0hACDtDQAAwwoAIAMUAADLIQAg5w0AAMwhACDtDQAAwwoAIBelAQAA-BkAINoGAAD5GQAg2wYAAPoZACDqBgAAxhcAIPEGAAD7GQAg8gYAAPwZACDzBgAA_RkAIKULAACoFAAgwgsAAKgUACDDCwAAqBQAIMcLAACoFAAg2AsAAKgUACD2CwAAqBQAIJ0MAACoFAAgngwAAKgUACCfDAAAqBQAIKEMAACoFAAgogwAAKgUACCjDAAAqBQAIKQMAACoFAAgpQwAAKgUACCnDAAAqBQAIKkMAACoFAAgAAAAAAAFFAAAxiEAIBUAAMkhACDnDQAAxyEAIOgNAADIIQAg7Q0AAMMKACADFAAAxiEAIOcNAADHIQAg7Q0AAMMKACAAAAAAAAUUAADBIQAgFQAAxCEAIOcNAADCIQAg6A0AAMMhACDtDQAAwwoAIAMUAADBIQAg5w0AAMIhACDtDQAAwwoAIAAAAAAABRQAALwhACAVAAC_IQAg5w0AAL0hACDoDQAAviEAIO0NAADDCgAgAxQAALwhACDnDQAAvSEAIO0NAADDCgAgAAAABRQAALchACAVAAC6IQAg5w0AALghACDoDQAAuSEAIO0NAADDCgAgAxQAALchACDnDQAAuCEAIO0NAADDCgAgAAAAAAAC6g0BAAAABPANAQAAAAUC6g0BAAAABPANAQAAAAULFAAA4xkAMBUAAOgZADDnDQAA5BkAMOgNAADlGQAw6Q0AAOYZACDqDQAA5xkAMOsNAADnGQAw7A0AAOcZADDtDQAA5xkAMO4NAADpGQAw7w0AAOoZADALFAAA1xkAMBUAANwZADDnDQAA2BkAMOgNAADZGQAw6Q0AANoZACDqDQAA2xkAMOsNAADbGQAw7A0AANsZADDtDQAA2xkAMO4NAADdGQAw7w0AAN4ZADALFAAAyxkAMBUAANAZADDnDQAAzBkAMOgNAADNGQAw6Q0AAM4ZACDqDQAAzxkAMOsNAADPGQAw7A0AAM8ZADDtDQAAzxkAMO4NAADRGQAw7w0AANIZADALFAAAwhkAMBUAAMYZADDnDQAAwxkAMOgNAADEGQAw6Q0AAMUZACDqDQAAnhYAMOsNAACeFgAw7A0AAJ4WADDtDQAAnhYAMO4NAADHGQAw7w0AAKEWADALFAAAuRkAMBUAAL0ZADDnDQAAuhkAMOgNAAC7GQAw6Q0AALwZACDqDQAA9RUAMOsNAAD1FQAw7A0AAPUVADDtDQAA9RUAMO4NAAC-GQAw7w0AAPgVADAHFAAAtBkAIBUAALcZACDnDQAAtRkAIOgNAAC2GQAg6w0AAKULACDsDQAApQsAIO0NAACHDAAgBxQAAK8ZACAVAACyGQAg5w0AALAZACDoDQAAsRkAIOsNAACnCwAg7A0AAKcLACDtDQAAnwwAIAydC0AAAAABngsBAAAAAcELQAAAAAHqCwEAAAABiAwBAAAAAYkMAgAAAAGKDAIAAAABiwwCAAAAAYwMAQAAAAGNDAEAAAABjgwBAAAAAY8MAAEAAAECAAAAnwwAIBQAAK8ZACADAAAApwsAIBQAAK8ZACAVAACzGQAgDgAAAKcLACANAACzGQAgnQtAALUUACGeCwEArBQAIcELQAC1FAAh6gsBAK4UACGIDAEArhQAIYkMAgCCGQAhigwCAIIZACGLDAIAghkAIYwMAQCuFAAhjQwBAK4UACGODAEArhQAIY8MAAGDGQAhDJ0LQAC1FAAhngsBAKwUACHBC0AAtRQAIeoLAQCuFAAhiAwBAK4UACGJDAIAghkAIYoMAgCCGQAhiwwCAIIZACGMDAEArhQAIY0MAQCuFAAhjgwBAK4UACGPDAABgxkAIQudC0AAAAABngsBAAAAAcELQAAAAAHmCxAAAAAB6QsBAAAAAeoLAQAAAAGJDAIAAAABkQwBAAAAAZIMEAAAAAGTDCAAAAABlAwBAAAAAQIAAACHDAAgFAAAtBkAIAMAAAClCwAgFAAAtBkAIBUAALgZACANAAAApQsAIA0AALgZACCdC0AAtRQAIZ4LAQCsFAAhwQtAALUUACHmCxAA0BQAIekLAQCuFAAh6gsBAK4UACGJDAIAghkAIZEMAQCuFAAhkgwQANAUACGTDCAA3BQAIZQMAQCuFAAhC50LQAC1FAAhngsBAKwUACHBC0AAtRQAIeYLEADQFAAh6QsBAK4UACHqCwEArhQAIYkMAgCCGQAhkQwBAK4UACGSDBAA0BQAIZMMIADcFAAhlAwBAK4UACEK3gYAAJMXACDfBgAAgBYAIJkLAQAAAAGeCwEAAAABqQsBAAAAAeQLEAAAAAHlCxAAAAAB5gsQAAAAAecLQAAAAAHoC0AAAAABAgAAAIELACAUAADBGQAgAwAAAIELACAUAADBGQAgFQAAwBkAIAENAAC2IQAwAgAAAIELACANAADAGQAgAgAAAPkVACANAAC_GQAgCJkLAQCsFAAhngsBAKwUACGpCwEArBQAIeQLEAC0FAAh5QsQANAUACHmCxAA0BQAIecLQACtFAAh6AtAAK0UACEK3gYAAJEXACDfBgAA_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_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_gsQAPoRACGCDAEAvBEAIYYMQAC7EQAhhwwBANoRACHYDAAAixMAIAIAAADkCAAgDQAAzxoAIAIAAADNGgAgDQAAzhoAIBWECwAAzBoAMIULAADNGgAQhgsAAMwaADCHCwEAuREAIYkLAQC6EQAhigsCAM4RACGdC0AA2xEAIZ4LAQC5EQAhpQsBANoRACG2CwEAvBEAIbcLQAC7EQAhuAsBANoRACHBC0AA2xEAIcILAQDaEQAh8QsBALkRACH2CwEAvBEAIfoLAgDOEQAh_gsQAPoRACGCDAEAvBEAIYYMQAC7EQAhhwwBANoRACEVhAsAAMwaADCFCwAAzRoAEIYLAADMGgAwhwsBALkRACGJCwEAuhEAIYoLAgDOEQAhnQtAANsRACGeCwEAuREAIaULAQDaEQAhtgsBALwRACG3C0AAuxEAIbgLAQDaEQAhwQtAANsRACHCCwEA2hEAIfELAQC5EQAh9gsBALwRACH6CwIAzhEAIf4LEAD6EQAhggwBALwRACGGDEAAuxEAIYcMAQDaEQAhEIkLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACG2CwEArhQAIbcLQACtFAAhuAsBAK4UACHBC0AAtRQAIcILAQCuFAAh9gsBAK4UACH6CwIAyhQAIf4LEAC0FAAhggwBAK4UACGGDEAArRQAIYcMAQCuFAAhEtEFAAC3GAAg1AUAALgYACCJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhtgsBAK4UACG3C0AArRQAIbgLAQCuFAAhwQtAALUUACHCCwEArhQAIfYLAQCuFAAh-gsCAMoUACH-CxAAtBQAIYIMAQCuFAAhhgxAAK0UACGHDAEArhQAIRLRBQAAzxgAINQFAADQGAAgiQsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAaULAQAAAAG2CwEAAAABtwtAAAAAAbgLAQAAAAHBC0AAAAABwgsBAAAAAfYLAQAAAAH6CwIAAAAB_gsQAAAAAYIMAQAAAAGGDEAAAAABhwwBAAAAAQQUAADFGgAw5w0AAMYaADDpDQAAyBoAIO0NAADJGgAwBBQAALwaADDnDQAAvRoAMOkNAAC_GgAg7Q0AAJ4YADAABtEFAAD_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_GgAgpQsBAAAAAcELQAAAAAHVDAEAAAAB4wyAAAAAAQIAAAC4BQAgFAAAmBsAIAMAAAC4BQAgFAAAmBsAIBUAAJcbACABDQAAiiEAMAykAQAAuBMAILQDAACxEwAghAsAALoTADCFCwAAtgUAEIYLAAC6EwAwhwsBALkRACGlCwEA2hEAIcELQADbEQAh1QwBALkRACHjDAAA6xIAIOUMAQC5EQAhmQ0AALkTACACAAAAuAUAIA0AAJcbACACAAAAlRsAIA0AAJYbACAJhAsAAJQbADCFCwAAlRsAEIYLAACUGwAwhwsBALkRACGlCwEA2hEAIcELQADbEQAh1QwBALkRACHjDAAA6xIAIOUMAQC5EQAhCYQLAACUGwAwhQsAAJUbABCGCwAAlBsAMIcLAQC5EQAhpQsBANoRACHBC0AA2xEAIdUMAQC5EQAh4wwAAOsSACDlDAEAuREAIQSlCwEArhQAIcELQAC1FAAh1QwBAKwUACHjDIAAAAABBbQDAAD9GgAgpQsBAK4UACHBC0AAtRQAIdUMAQCsFAAh4wyAAAAAAQW0AwAA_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_hoAIKULAQCuFAAhwQtAALUUACHjDIAAAAAB5QwBAKwUACEFpAEAAIAbACClCwEAAAABwQtAAAAAAeMMgAAAAAHlDAEAAAABAxQAAIAhACDnDQAAgSEAIO0NAACRBQAgBBQAANQbADDnDQAA1RsAMOkNAADXGwAg7Q0AAJEbADAEFAAAyBsAMOcNAADJGwAw6Q0AAMsbACDtDQAAzBsAMAQUAAC_GwAw5w0AAMAbADDpDQAAwhsAIO0NAACrGgAwBBQAALMbADDnDQAAtBsAMOkNAAC2GwAg7Q0AALcbADAAAAAAAAAFFAAA-yAAIBUAAP4gACDnDQAA_CAAIOgNAAD9IAAg7Q0AAJEFACADFAAA-yAAIOcNAAD8IAAg7Q0AAJEFACAAAAAFFAAA9iAAIBUAAPkgACDnDQAA9yAAIOgNAAD4IAAg7Q0AAJEFACADFAAA9iAAIOcNAAD3IAAg7Q0AAJEFACAAAAAAAAUUAADxIAAgFQAA9CAAIOcNAADyIAAg6A0AAPMgACDtDQAAsgUAIAMUAADxIAAg5w0AAPIgACDtDQAAsgUAIAAAAAUUAADsIAAgFQAA7yAAIOcNAADtIAAg6A0AAO4gACDtDQAAoQUAIAMUAADsIAAg5w0AAO0gACDtDQAAoQUAIAAAAALqDQEAAAAE8A0BAAAABQUUAADmIAAgFQAA6iAAIOcNAADnIAAg6A0AAOkgACDtDQAAkQUAIAsUAACBHAAwFQAAhhwAMOcNAACCHAAw6A0AAIMcADDpDQAAhBwAIOoNAACFHAAw6w0AAIUcADDsDQAAhRwAMO0NAACFHAAw7g0AAIccADDvDQAAiBwAMAeeCwEAAAAB5AxAAAAAAfcMAQAAAAH4DEAAAAAB-wxAAAAAAf0MAQAAAAH-DEAAAAABAgAAAKUFACAUAACMHAAgAwAAAKUFACAUAACMHAAgFQAAixwAIAENAADoIAAwDKoBAADNEwAghAsAAMwTADCFCwAAowUAEIYLAADMEwAwngsBAAAAAeQMQADbEQAh9wwBAAAAAfgMQAC7EQAh-wxAALsRACH8DAEAuREAIf0MAQC5EQAh_gxAANsRACECAAAApQUAIA0AAIscACACAAAAiRwAIA0AAIocACALhAsAAIgcADCFCwAAiRwAEIYLAACIHAAwngsBALkRACHkDEAA2xEAIfcMAQC6EQAh-AxAALsRACH7DEAAuxEAIfwMAQC5EQAh_QwBALkRACH-DEAA2xEAIQuECwAAiBwAMIULAACJHAAQhgsAAIgcADCeCwEAuREAIeQMQADbEQAh9wwBALoRACH4DEAAuxEAIfsMQAC7EQAh_AwBALkRACH9DAEAuREAIf4MQADbEQAhB54LAQCsFAAh5AxAALUUACH3DAEArBQAIfgMQACtFAAh-wxAAK0UACH9DAEArBQAIf4MQAC1FAAhB54LAQCsFAAh5AxAALUUACH3DAEArBQAIfgMQACtFAAh-wxAAK0UACH9DAEArBQAIf4MQAC1FAAhB54LAQAAAAHkDEAAAAAB9wwBAAAAAfgMQAAAAAH7DEAAAAAB_QwBAAAAAf4MQAAAAAEB6g0BAAAABAMUAADmIAAg5w0AAOcgACDtDQAAkQUAIAQUAACBHAAw5w0AAIIcADDpDQAAhBwAIO0NAACFHAAwAAAABRQAAOEgACAVAADkIAAg5w0AAOIgACDoDQAA4yAAIO0NAACRBQAgAxQAAOEgACDnDQAA4iAAIO0NAACRBQAgAAAAAAAF6g0EAAAAAfENBAAAAAHyDQQAAAAB8w0EAAAAAfQNBAAAAAEFFAAA3CAAIBUAAN8gACDnDQAA3SAAIOgNAADeIAAg7Q0AAJEFACADFAAA3CAAIOcNAADdIAAg7Q0AAJEFACAAAAAFFAAA1yAAIBUAANogACDnDQAA2CAAIOgNAADZIAAg7Q0AAJEFACADFAAA1yAAIOcNAADYIAAg7Q0AAJEFACAAAAAAAAsUAAD2HAAwFQAA-xwAMOcNAAD3HAAw6A0AAPgcADDpDQAA-RwAIOoNAAD6HAAw6w0AAPocADDsDQAA-hwAMO0NAAD6HAAw7g0AAPwcADDvDQAA_RwAMAsUAADqHAAwFQAA7xwAMOcNAADrHAAw6A0AAOwcADDpDQAA7RwAIOoNAADuHAAw6w0AAO4cADDsDQAA7hwAMO0NAADuHAAw7g0AAPAcADDvDQAA8RwAMAsUAADeHAAwFQAA4xwAMOcNAADfHAAw6A0AAOAcADDpDQAA4RwAIOoNAADiHAAw6w0AAOIcADDsDQAA4hwAMO0NAADiHAAw7g0AAOQcADDvDQAA5RwAMAsUAADSHAAwFQAA1xwAMOcNAADTHAAw6A0AANQcADDpDQAA1RwAIOoNAADWHAAw6w0AANYcADDsDQAA1hwAMO0NAADWHAAw7g0AANgcADDvDQAA2RwAMAsUAADGHAAwFQAAyxwAMOcNAADHHAAw6A0AAMgcADDpDQAAyRwAIOoNAADKHAAw6w0AAMocADDsDQAAyhwAMO0NAADKHAAw7g0AAMwcADDvDQAAzRwAMAsUAAC6HAAwFQAAvxwAMOcNAAC7HAAw6A0AALwcADDpDQAAvRwAIOoNAAC-HAAw6w0AAL4cADDsDQAAvhwAMO0NAAC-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_DAEAAAABgA0BAAAAAYENAQAAAAGCDQEAAAABgw0BAAAAAYQNAACNHAAghQ1AAAAAAYYNQAAAAAGHDQEAAAABAgAAAKEFACAUAADdHAAgAwAAAKEFACAUAADdHAAgFQAA3BwAIAENAADTIAAwFaYBAADKEwAgqwEAAM8TACCECwAAzhMAMIULAACfBQAQhgsAAM4TADCeCwEAAAABwQtAANsRACHLDAEAvBEAIdUMAQDaEQAh5AxAANsRACHsDAEAuREAIfsMQAC7EQAh_wwBALoRACGADQEAvBEAIYENAQC6EQAhgg0BALwRACGDDQEAvBEAIYQNAACwEgAghQ1AALsRACGGDUAA2xEAIYcNAQC8EQAhAgAAAKEFACANAADcHAAgAgAAANocACANAADbHAAgE4QLAADZHAAwhQsAANocABCGCwAA2RwAMJ4LAQC5EQAhwQtAANsRACHLDAEAvBEAIdUMAQDaEQAh5AxAANsRACHsDAEAuREAIfsMQAC7EQAh_wwBALoRACGADQEAvBEAIYENAQC6EQAhgg0BALwRACGDDQEAvBEAIYQNAACwEgAghQ1AALsRACGGDUAA2xEAIYcNAQC8EQAhE4QLAADZHAAwhQsAANocABCGCwAA2RwAMJ4LAQC5EQAhwQtAANsRACHLDAEAvBEAIdUMAQDaEQAh5AxAANsRACHsDAEAuREAIfsMQAC7EQAh_wwBALoRACGADQEAvBEAIYENAQC6EQAhgg0BALwRACGDDQEAvBEAIYQNAACwEgAghQ1AALsRACGGDUAA2xEAIYcNAQC8EQAhD54LAQCsFAAhwQtAALUUACHLDAEArhQAIdUMAQCuFAAh5AxAALUUACH7DEAArRQAIf8MAQCsFAAhgA0BAK4UACGBDQEArBQAIYINAQCuFAAhgw0BAK4UACGEDQAA_hsAIIUNQACtFAAhhg1AALUUACGHDQEArhQAIRCrAQAAgBwAIJ4LAQCsFAAhwQtAALUUACHLDAEArhQAIdUMAQCuFAAh5AxAALUUACH7DEAArRQAIf8MAQCsFAAhgA0BAK4UACGBDQEArBQAIYINAQCuFAAhgw0BAK4UACGEDQAA_hsAIIUNQACtFAAhhg1AALUUACGHDQEArhQAIRCrAQAAjxwAIJ4LAQAAAAHBC0AAAAABywwBAAAAAdUMAQAAAAHkDEAAAAAB-wxAAAAAAf8MAQAAAAGADQEAAAABgQ0BAAAAAYINAQAAAAGDDQEAAAABhA0AAI0cACCFDUAAAAABhg1AAAAAAYcNAQAAAAEEngsBAAAAAcELQAAAAAH4DEAAAAABiA0BAAAAAQIAAACdBQAgFAAA6RwAIAMAAACdBQAgFAAA6RwAIBUAAOgcACABDQAA0iAAMAmmAQAAyhMAIIQLAADQEwAwhQsAAJsFABCGCwAA0BMAMJ4LAQAAAAHBC0AA2xEAIewMAQC5EQAh-AxAALsRACGIDQEAuhEAIQIAAACdBQAgDQAA6BwAIAIAAADmHAAgDQAA5xwAIAiECwAA5RwAMIULAADmHAAQhgsAAOUcADCeCwEAuREAIcELQADbEQAh7AwBALkRACH4DEAAuxEAIYgNAQC6EQAhCIQLAADlHAAwhQsAAOYcABCGCwAA5RwAMJ4LAQC5EQAhwQtAANsRACHsDAEAuREAIfgMQAC7EQAhiA0BALoRACEEngsBAKwUACHBC0AAtRQAIfgMQACtFAAhiA0BAKwUACEEngsBAKwUACHBC0AAtRQAIfgMQACtFAAhiA0BAKwUACEEngsBAAAAAcELQAAAAAH4DEAAAAABiA0BAAAAAQqeCwEAAAABoAsBAAAAAcELQAAAAAGVDAEAAAABiQ0AAQAAAYoNAAEAAAGLDUAAAAABjA1AAAAAAY0NBAAAAAGODUAAAAABAgAAAJkFACAUAAD1HAAgAwAAAJkFACAUAAD1HAAgFQAA9BwAIAENAADRIAAwD6YBAADKEwAghAsAANETADCFCwAAlwUAEIYLAADREwAwngsBAAAAAaALAQC6EQAhwQtAANsRACGVDAEAvBEAIewMAQC5EQAhiQ0AAaUSACGKDQABpRIAIYsNQAC7EQAhjA1AALsRACGNDQQA0hMAIY4NQAC7EQAhAgAAAJkFACANAAD0HAAgAgAAAPIcACANAADzHAAgDoQLAADxHAAwhQsAAPIcABCGCwAA8RwAMJ4LAQC5EQAhoAsBALoRACHBC0AA2xEAIZUMAQC8EQAh7AwBALkRACGJDQABpRIAIYoNAAGlEgAhiw1AALsRACGMDUAAuxEAIY0NBADSEwAhjg1AALsRACEOhAsAAPEcADCFCwAA8hwAEIYLAADxHAAwngsBALkRACGgCwEAuhEAIcELQADbEQAhlQwBALwRACHsDAEAuREAIYkNAAGlEgAhig0AAaUSACGLDUAAuxEAIYwNQAC7EQAhjQ0EANITACGODUAAuxEAIQqeCwEArBQAIaALAQCsFAAhwQtAALUUACGVDAEArhQAIYkNAAGDGQAhig0AAYMZACGLDUAArRQAIYwNQACtFAAhjQ0EAJocACGODUAArRQAIQqeCwEArBQAIaALAQCsFAAhwQtAALUUACGVDAEArhQAIYkNAAGDGQAhig0AAYMZACGLDUAArRQAIYwNQACtFAAhjQ0EAJocACGODUAArRQAIQqeCwEAAAABoAsBAAAAAcELQAAAAAGVDAEAAAABiQ0AAQAAAYoNAAEAAAGLDUAAAAABjA1AAAAAAY0NBAAAAAGODUAAAAABB54LAQAAAAGgCwEAAAABjw0BAAAAAZANAQAAAAGRDYAAAAABkg0gAAAAAZMNQAAAAAECAAAAlQUAIBQAAIEdACADAAAAlQUAIBQAAIEdACAVAACAHQAgAQ0AANAgADANpgEAAMoTACCECwAA1BMAMIULAACTBQAQhgsAANQTADCeCwEAAAABoAsBALoRACHsDAEAuREAIY8NAQC6EQAhkA0BALoRACGRDQAA6xIAIJINIAD7EQAhkw1AANsRACGbDQAA0xMAIAIAAACVBQAgDQAAgB0AIAIAAAD-HAAgDQAA_xwAIAuECwAA_RwAMIULAAD-HAAQhgsAAP0cADCeCwEAuREAIaALAQC6EQAh7AwBALkRACGPDQEAuhEAIZANAQC6EQAhkQ0AAOsSACCSDSAA-xEAIZMNQADbEQAhC4QLAAD9HAAwhQsAAP4cABCGCwAA_RwAMJ4LAQC5EQAhoAsBALoRACHsDAEAuREAIY8NAQC6EQAhkA0BALoRACGRDQAA6xIAIJINIAD7EQAhkw1AANsRACEHngsBAKwUACGgCwEArBQAIY8NAQCsFAAhkA0BAKwUACGRDYAAAAABkg0gANwUACGTDUAAtRQAIQeeCwEArBQAIaALAQCsFAAhjw0BAKwUACGQDQEArBQAIZENgAAAAAGSDSAA3BQAIZMNQAC1FAAhB54LAQAAAAGgCwEAAAABjw0BAAAAAZANAQAAAAGRDYAAAAABkg0gAAAAAZMNQAAAAAEEFAAA9hwAMOcNAAD3HAAw6Q0AAPkcACDtDQAA-hwAMAQUAADqHAAw5w0AAOscADDpDQAA7RwAIO0NAADuHAAwBBQAAN4cADDnDQAA3xwAMOkNAADhHAAg7Q0AAOIcADAEFAAA0hwAMOcNAADTHAAw6Q0AANUcACDtDQAA1hwAMAQUAADGHAAw5w0AAMccADDpDQAAyRwAIO0NAADKHAAwBBQAALocADDnDQAAuxwAMOkNAAC9HAAg7Q0AAL4cADAEFAAArhwAMOcNAACvHAAw6Q0AALEcACDtDQAAshwAMAAAAAAAAAANpQEAAKgbACCmAQAAkx0AILcDAACUHQAguQMAALQaACC6AwAAlR0AIKULAACoFAAgwgsAAKgUACDxCwAAqBQAIOwMAACoFAAg7gwAAKgUACDvDAAAqBQAIPAMAACoFAAg8QwAAKgUACAFtgMAALQaACClCwAAqBQAIMILAACoFAAgxwsAAKgUACDWDAAAqBQAIAe1AwAApxsAILYDAACoGwAgpQsAAKgUACDCCwAAqBQAIMcLAACoFAAgzwsAAKgUACDoDAAAqBQAIAinAQAAiR0AIKgBAACKHQAgqQEAAIsdACCsAQAAjB0AILIDAACNHQAgswMAAI4dACC7AwAAjx0AIJYNAACoFAAgAAAKpgEAAJMdACCrAQAAlx0AIMsMAACoFAAg1QwAAKgUACD7DAAAqBQAIIANAACoFAAggg0AAKgUACCDDQAAqBQAIIUNAACoFAAghw0AAKgUACAAAAAAAAAAAAAABRQAAMsgACAVAADOIAAg5w0AAMwgACDoDQAAzSAAIO0NAAD7AgAgAxQAAMsgACDnDQAAzCAAIO0NAAD7AgAgAAAABRQAAMYgACAVAADJIAAg5w0AAMcgACDoDQAAyCAAIO0NAACGAgAgAxQAAMYgACDnDQAAxyAAIO0NAACGAgAgAAAAAuoNAQAAAATwDQEAAAAFBRQAAMAgACAVAADEIAAg5w0AAMEgACDoDQAAwyAAIO0NAAD7AgAgCxQAAK4dADAVAACzHQAw5w0AAK8dADDoDQAAsB0AMOkNAACxHQAg6g0AALIdADDrDQAAsh0AMOwNAACyHQAw7Q0AALIdADDuDQAAtB0AMO8NAAC1HQAwB54LAQAAAAHkDEAAAAAB9wwBAAAAAfgMQAAAAAH7DEAAAAAB_QwBAAAAAf4MQAAAAAECAAAAigIAIBQAALkdACADAAAAigIAIBQAALkdACAVAAC4HQAgAQ0AAMIgADAMqgEAAIAUACCECwAA_xMAMIULAACIAgAQhgsAAP8TADCeCwEAAAAB5AxAANsRACH3DAEAAAAB-AxAALsRACH7DEAAuxEAIfwMAQC5EQAh_QwBALkRACH-DEAA2xEAIQIAAACKAgAgDQAAuB0AIAIAAAC2HQAgDQAAtx0AIAuECwAAtR0AMIULAAC2HQAQhgsAALUdADCeCwEAuREAIeQMQADbEQAh9wwBALoRACH4DEAAuxEAIfsMQAC7EQAh_AwBALkRACH9DAEAuREAIf4MQADbEQAhC4QLAAC1HQAwhQsAALYdABCGCwAAtR0AMJ4LAQC5EQAh5AxAANsRACH3DAEAuhEAIfgMQAC7EQAh-wxAALsRACH8DAEAuREAIf0MAQC5EQAh_gxAANsRACEHngsBAKwUACHkDEAAtRQAIfcMAQCsFAAh-AxAAK0UACH7DEAArRQAIf0MAQCsFAAh_gxAALUUACEHngsBAKwUACHkDEAAtRQAIfcMAQCsFAAh-AxAAK0UACH7DEAArRQAIf0MAQCsFAAh_gxAALUUACEHngsBAAAAAeQMQAAAAAH3DAEAAAAB-AxAAAAAAfsMQAAAAAH9DAEAAAAB_gxAAAAAAQHqDQEAAAAEAxQAAMAgACDnDQAAwSAAIO0NAAD7AgAgBBQAAK4dADDnDQAArx0AMOkNAACxHQAg7Q0AALIdADAAAAAFFAAAuyAAIBUAAL4gACDnDQAAvCAAIOgNAAC9IAAg7Q0AAPsCACADFAAAuyAAIOcNAAC8IAAg7Q0AAPsCACAAAAAAAAUUAAC2IAAgFQAAuSAAIOcNAAC3IAAg6A0AALggACDtDQAA-wIAIAMUAAC2IAAg5w0AALcgACDtDQAA-wIAIAAAAAUUAACxIAAgFQAAtCAAIOcNAACyIAAg6A0AALMgACDtDQAA-wIAIAMUAACxIAAg5w0AALIgACDtDQAA-wIAIAAAAAAABeoNBAAAAAHxDQQAAAAB8g0EAAAAAfMNBAAAAAH0DQQAAAABAeoNAAEAAAEAAAAFFAAAqSAAIBUAAK8gACDnDQAAqiAAIOgNAACuIAAg7Q0AAPsCACAFFAAApyAAIBUAAKwgACDnDQAAqCAAIOgNAACrIAAg7Q0AAJMDACADFAAAqSAAIOcNAACqIAAg7Q0AAPsCACADFAAApyAAIOcNAACoIAAg7Q0AAJMDACAAAAALFAAA4B0AMBUAAOUdADDnDQAA4R0AMOgNAADiHQAw6Q0AAOMdACDqDQAA5B0AMOsNAADkHQAw7A0AAOQdADDtDQAA5B0AMO4NAADmHQAw7w0AAOcdADAEogEAANodACClDQEAAAABpw0BAAAAAagNQAAAAAECAAAA9AEAIBQAAOsdACADAAAA9AEAIBQAAOsdACAVAADqHQAgAQ0AAKYgADAKogEAAPwTACCkAQAAiRQAIIQLAACIFAAwhQsAAPIBABCGCwAAiBQAMKUNAQC5EQAhpg0BALoRACGnDQEA2hEAIagNQADbEQAhtQ0AAIcUACACAAAA9AEAIA0AAOodACACAAAA6B0AIA0AAOkdACAHhAsAAOcdADCFCwAA6B0AEIYLAADnHQAwpQ0BALkRACGmDQEAuhEAIacNAQDaEQAhqA1AANsRACEHhAsAAOcdADCFCwAA6B0AEIYLAADnHQAwpQ0BALkRACGmDQEAuhEAIacNAQDaEQAhqA1AANsRACEDpQ0BAKwUACGnDQEArhQAIagNQAC1FAAhBKIBAADYHQAgpQ0BAKwUACGnDQEArhQAIagNQAC1FAAhBKIBAADaHQAgpQ0BAAAAAacNAQAAAAGoDUAAAAABBBQAAOAdADDnDQAA4R0AMOkNAADjHQAg7Q0AAOQdADAAAAAAAAALFAAA0B4AMBUAANQeADDnDQAA0R4AMOgNAADSHgAw6Q0AANMeACDqDQAA5B0AMOsNAADkHQAw7A0AAOQdADDtDQAA5B0AMO4NAADVHgAw7w0AAOcdADALFAAAxB4AMBUAAMkeADDnDQAAxR4AMOgNAADGHgAw6Q0AAMceACDqDQAAyB4AMOsNAADIHgAw7A0AAMgeADDtDQAAyB4AMO4NAADKHgAw7w0AAMseADALFAAAuB4AMBUAAL0eADDnDQAAuR4AMOgNAAC6HgAw6Q0AALseACDqDQAAvB4AMOsNAAC8HgAw7A0AALweADDtDQAAvB4AMO4NAAC-HgAw7w0AAL8eADALFAAArB4AMBUAALEeADDnDQAArR4AMOgNAACuHgAw6Q0AAK8eACDqDQAAsB4AMOsNAACwHgAw7A0AALAeADDtDQAAsB4AMO4NAACyHgAw7w0AALMeADALFAAAoB4AMBUAAKUeADDnDQAAoR4AMOgNAACiHgAw6Q0AAKMeACDqDQAApB4AMOsNAACkHgAw7A0AAKQeADDtDQAApB4AMO4NAACmHgAw7w0AAKceADALFAAAlB4AMBUAAJkeADDnDQAAlR4AMOgNAACWHgAw6Q0AAJceACDqDQAAmB4AMOsNAACYHgAw7A0AAJgeADDtDQAAmB4AMO4NAACaHgAw7w0AAJseADALFAAAiR4AMBUAAI0eADDnDQAAih4AMOgNAACLHgAw6Q0AAIweACDqDQAA_x0AMOsNAAD_HQAw7A0AAP8dADDtDQAA_x0AMO4NAACOHgAw7w0AAIIeADALFAAA-x0AMBUAAIAeADDnDQAA_B0AMOgNAAD9HQAw6Q0AAP4dACDqDQAA_x0AMOsNAAD_HQAw7A0AAP8dADDtDQAA_x0AMO4NAACBHgAw7w0AAIIeADAPsAEAAIgeACCJCwEAAAABngsBAAAAAbILAQAAAAGGDEAAAAABuAyAAAAAAcYMAQAAAAHkDEAAAAABoQ0BAAAAAaINAQAAAAGjDYAAAAABqw0BAAAAAbINQAAAAAGzDQEAAAABtA1AAAAAAQIAAADwAQAgFAAAhx4AIAMAAADwAQAgFAAAhx4AIBUAAIUeACABDQAApSAAMBSwAQAA_BMAILEBAAD9EwAghAsAAPsTADCFCwAAkQIAEIYLAAD7EwAwiQsBALoRACGeCwEAAAABsgsBALoRACGGDEAAuxEAIYcMAQDaEQAhuAwAAOsSACDGDAEAuhEAIeQMQADbEQAhoQ0BALoRACGiDQEAuhEAIaMNAADwEgAgqw0BALkRACGyDUAA2xEAIbMNAQC8EQAhtA1AALsRACECAAAA8AEAIA0AAIUeACACAAAAgx4AIA0AAIQeACAShAsAAIIeADCFCwAAgx4AEIYLAACCHgAwiQsBALoRACGeCwEAuREAIbILAQC6EQAhhgxAALsRACGHDAEA2hEAIbgMAADrEgAgxgwBALoRACHkDEAA2xEAIaENAQC6EQAhog0BALoRACGjDQAA8BIAIKsNAQC5EQAhsg1AANsRACGzDQEAvBEAIbQNQAC7EQAhEoQLAACCHgAwhQsAAIMeABCGCwAAgh4AMIkLAQC6EQAhngsBALkRACGyCwEAuhEAIYYMQAC7EQAhhwwBANoRACG4DAAA6xIAIMYMAQC6EQAh5AxAANsRACGhDQEAuhEAIaINAQC6EQAhow0AAPASACCrDQEAuREAIbINQADbEQAhsw0BALwRACG0DUAAuxEAIQ6JCwEArBQAIZ4LAQCsFAAhsgsBAKwUACGGDEAArRQAIbgMgAAAAAHGDAEArBQAIeQMQAC1FAAhoQ0BAKwUACGiDQEArBQAIaMNgAAAAAGrDQEArBQAIbINQAC1FAAhsw0BAK4UACG0DUAArRQAIQ-wAQAAhh4AIIkLAQCsFAAhngsBAKwUACGyCwEArBQAIYYMQACtFAAhuAyAAAAAAcYMAQCsFAAh5AxAALUUACGhDQEArBQAIaINAQCsFAAhow2AAAAAAasNAQCsFAAhsg1AALUUACGzDQEArhQAIbQNQACtFAAhBRQAAKAgACAVAACjIAAg5w0AAKEgACDoDQAAoiAAIO0NAAD7AgAgD7ABAACIHgAgiQsBAAAAAZ4LAQAAAAGyCwEAAAABhgxAAAAAAbgMgAAAAAHGDAEAAAAB5AxAAAAAAaENAQAAAAGiDQEAAAABow2AAAAAAasNAQAAAAGyDUAAAAABsw0BAAAAAbQNQAAAAAEDFAAAoCAAIOcNAAChIAAg7Q0AAPsCACAPsQEAAJMeACCJCwEAAAABngsBAAAAAbILAQAAAAGGDEAAAAABhwwBAAAAAbgMgAAAAAHGDAEAAAAB5AxAAAAAAaENAQAAAAGiDQEAAAABow2AAAAAAbINQAAAAAGzDQEAAAABtA1AAAAAAQIAAADwAQAgFAAAkh4AIAMAAADwAQAgFAAAkh4AIBUAAJAeACABDQAAnyAAMAIAAADwAQAgDQAAkB4AIAIAAACDHgAgDQAAjx4AIA6JCwEArBQAIZ4LAQCsFAAhsgsBAKwUACGGDEAArRQAIYcMAQCuFAAhuAyAAAAAAcYMAQCsFAAh5AxAALUUACGhDQEArBQAIaINAQCsFAAhow2AAAAAAbINQAC1FAAhsw0BAK4UACG0DUAArRQAIQ-xAQAAkR4AIIkLAQCsFAAhngsBAKwUACGyCwEArBQAIYYMQACtFAAhhwwBAK4UACG4DIAAAAABxgwBAKwUACHkDEAAtRQAIaENAQCsFAAhog0BAKwUACGjDYAAAAABsg1AALUUACGzDQEArhQAIbQNQACtFAAhBxQAAJogACAVAACdIAAg5w0AAJsgACDoDQAAnCAAIOsNAACdAgAg7A0AAJ0CACDtDQAA-wIAIA-xAQAAkx4AIIkLAQAAAAGeCwEAAAABsgsBAAAAAYYMQAAAAAGHDAEAAAABuAyAAAAAAcYMAQAAAAHkDEAAAAABoQ0BAAAAAaINAQAAAAGjDYAAAAABsg1AAAAAAbMNAQAAAAG0DUAAAAABAxQAAJogACDnDQAAmyAAIO0NAAD7AgAgBp4LAQAAAAGgCwEAAAABwQtAAAAAAeQMQAAAAAH3DAEAAAAB-AxAAAAAAQIAAACPAgAgFAAAnx4AIAMAAACPAgAgFAAAnx4AIBUAAJ4eACABDQAAmSAAMAumAQAA_BMAIIQLAAD-EwAwhQsAAI0CABCGCwAA_hMAMJ4LAQAAAAGgCwEAuhEAIcELQADbEQAh5AxAANsRACHsDAEAuREAIfcMAQAAAAH4DEAAuxEAIQIAAACPAgAgDQAAnh4AIAIAAACcHgAgDQAAnR4AIAqECwAAmx4AMIULAACcHgAQhgsAAJseADCeCwEAuREAIaALAQC6EQAhwQtAANsRACHkDEAA2xEAIewMAQC5EQAh9wwBALoRACH4DEAAuxEAIQqECwAAmx4AMIULAACcHgAQhgsAAJseADCeCwEAuREAIaALAQC6EQAhwQtAANsRACHkDEAA2xEAIewMAQC5EQAh9wwBALoRACH4DEAAuxEAIQaeCwEArBQAIaALAQCsFAAhwQtAALUUACHkDEAAtRQAIfcMAQCsFAAh-AxAAK0UACEGngsBAKwUACGgCwEArBQAIcELQAC1FAAh5AxAALUUACH3DAEArBQAIfgMQACtFAAhBp4LAQAAAAGgCwEAAAABwQtAAAAAAeQMQAAAAAH3DAEAAAAB-AxAAAAAAQ2rAQAAvB0AIJ4LAQAAAAHBC0AAAAABywwBAAAAAeQMQAAAAAH7DEAAAAABgQ0BAAAAAYINAQAAAAGDDQEAAAABhA0AALodACCFDUAAAAABhg1AAAAAAYcNAQAAAAECAAAAhgIAIBQAAKseACADAAAAhgIAIBQAAKseACAVAACqHgAgAQ0AAJggADASpgEAAPwTACCrAQAAghQAIIQLAACBFAAwhQsAAIQCABCGCwAAgRQAMJ4LAQAAAAHBC0AA2xEAIcsMAQC8EQAh5AxAANsRACHsDAEAuREAIfsMQAC7EQAhgQ0BALoRACGCDQEAvBEAIYMNAQC8EQAhhA0AALASACCFDUAAuxEAIYYNQADbEQAhhw0BALwRACECAAAAhgIAIA0AAKoeACACAAAAqB4AIA0AAKkeACAQhAsAAKceADCFCwAAqB4AEIYLAACnHgAwngsBALkRACHBC0AA2xEAIcsMAQC8EQAh5AxAANsRACHsDAEAuREAIfsMQAC7EQAhgQ0BALoRACGCDQEAvBEAIYMNAQC8EQAhhA0AALASACCFDUAAuxEAIYYNQADbEQAhhw0BALwRACEQhAsAAKceADCFCwAAqB4AEIYLAACnHgAwngsBALkRACHBC0AA2xEAIcsMAQC8EQAh5AxAANsRACHsDAEAuREAIfsMQAC7EQAhgQ0BALoRACGCDQEAvBEAIYMNAQC8EQAhhA0AALASACCFDUAAuxEAIYYNQADbEQAhhw0BALwRACEMngsBAKwUACHBC0AAtRQAIcsMAQCuFAAh5AxAALUUACH7DEAArRQAIYENAQCsFAAhgg0BAK4UACGDDQEArhQAIYQNAACrHQAghQ1AAK0UACGGDUAAtRQAIYcNAQCuFAAhDasBAACtHQAgngsBAKwUACHBC0AAtRQAIcsMAQCuFAAh5AxAALUUACH7DEAArRQAIYENAQCsFAAhgg0BAK4UACGDDQEArhQAIYQNAACrHQAghQ1AAK0UACGGDUAAtRQAIYcNAQCuFAAhDasBAAC8HQAgngsBAAAAAcELQAAAAAHLDAEAAAAB5AxAAAAAAfsMQAAAAAGBDQEAAAABgg0BAAAAAYMNAQAAAAGEDQAAuh0AIIUNQAAAAAGGDUAAAAABhw0BAAAAAQSeCwEAAAABwQtAAAAAAfgMQAAAAAGIDQEAAAABAgAAAIICACAUAAC3HgAgAwAAAIICACAUAAC3HgAgFQAAth4AIAENAACXIAAwCaYBAAD8EwAghAsAAIMUADCFCwAAgAIAEIYLAACDFAAwngsBAAAAAcELQADbEQAh7AwBALkRACH4DEAAuxEAIYgNAQC6EQAhAgAAAIICACANAAC2HgAgAgAAALQeACANAAC1HgAgCIQLAACzHgAwhQsAALQeABCGCwAAsx4AMJ4LAQC5EQAhwQtAANsRACHsDAEAuREAIfgMQAC7EQAhiA0BALoRACEIhAsAALMeADCFCwAAtB4AEIYLAACzHgAwngsBALkRACHBC0AA2xEAIewMAQC5EQAh-AxAALsRACGIDQEAuhEAIQSeCwEArBQAIcELQAC1FAAh-AxAAK0UACGIDQEArBQAIQSeCwEArBQAIcELQAC1FAAh-AxAAK0UACGIDQEArBQAIQSeCwEAAAABwQtAAAAAAfgMQAAAAAGIDQEAAAABCp4LAQAAAAGgCwEAAAABwQtAAAAAAZUMAQAAAAGJDQABAAABig0AAQAAAYsNQAAAAAGMDUAAAAABjQ0EAAAAAY4NQAAAAAECAAAA_gEAIBQAAMMeACADAAAA_gEAIBQAAMMeACAVAADCHgAgAQ0AAJYgADAPpgEAAPwTACCECwAAhBQAMIULAAD8AQAQhgsAAIQUADCeCwEAAAABoAsBALoRACHBC0AA2xEAIZUMAQC8EQAh7AwBALkRACGJDQABpRIAIYoNAAGlEgAhiw1AALsRACGMDUAAuxEAIY0NBADSEwAhjg1AALsRACECAAAA_gEAIA0AAMIeACACAAAAwB4AIA0AAMEeACAOhAsAAL8eADCFCwAAwB4AEIYLAAC_HgAwngsBALkRACGgCwEAuhEAIcELQADbEQAhlQwBALwRACHsDAEAuREAIYkNAAGlEgAhig0AAaUSACGLDUAAuxEAIYwNQAC7EQAhjQ0EANITACGODUAAuxEAIQ6ECwAAvx4AMIULAADAHgAQhgsAAL8eADCeCwEAuREAIaALAQC6EQAhwQtAANsRACGVDAEAvBEAIewMAQC5EQAhiQ0AAaUSACGKDQABpRIAIYsNQAC7EQAhjA1AALsRACGNDQQA0hMAIY4NQAC7EQAhCp4LAQCsFAAhoAsBAKwUACHBC0AAtRQAIZUMAQCuFAAhiQ0AAYMZACGKDQABgxkAIYsNQACtFAAhjA1AAK0UACGNDQQAmhwAIY4NQACtFAAhCp4LAQCsFAAhoAsBAKwUACHBC0AAtRQAIZUMAQCuFAAhiQ0AAYMZACGKDQABgxkAIYsNQACtFAAhjA1AAK0UACGNDQQAmhwAIY4NQACtFAAhCp4LAQAAAAGgCwEAAAABwQtAAAAAAZUMAQAAAAGJDQABAAABig0AAQAAAYsNQAAAAAGMDUAAAAABjQ0EAAAAAY4NQAAAAAEHngsBAAAAAaALAQAAAAGPDQEAAAABkA0BAAAAAZENgAAAAAGSDSAAAAABkw1AAAAAAQIAAAD6AQAgFAAAzx4AIAMAAAD6AQAgFAAAzx4AIBUAAM4eACABDQAAlSAAMA2mAQAA_BMAIIQLAACGFAAwhQsAAPgBABCGCwAAhhQAMJ4LAQAAAAGgCwEAuhEAIewMAQC5EQAhjw0BALoRACGQDQEAuhEAIZENAADrEgAgkg0gAPsRACGTDUAA2xEAIZsNAACFFAAgAgAAAPoBACANAADOHgAgAgAAAMweACANAADNHgAgC4QLAADLHgAwhQsAAMweABCGCwAAyx4AMJ4LAQC5EQAhoAsBALoRACHsDAEAuREAIY8NAQC6EQAhkA0BALoRACGRDQAA6xIAIJINIAD7EQAhkw1AANsRACELhAsAAMseADCFCwAAzB4AEIYLAADLHgAwngsBALkRACGgCwEAuhEAIewMAQC5EQAhjw0BALoRACGQDQEAuhEAIZENAADrEgAgkg0gAPsRACGTDUAA2xEAIQeeCwEArBQAIaALAQCsFAAhjw0BAKwUACGQDQEArBQAIZENgAAAAAGSDSAA3BQAIZMNQAC1FAAhB54LAQCsFAAhoAsBAKwUACGPDQEArBQAIZANAQCsFAAhkQ2AAAAAAZINIADcFAAhkw1AALUUACEHngsBAAAAAaALAQAAAAGPDQEAAAABkA0BAAAAAZENgAAAAAGSDSAAAAABkw1AAAAAAQSkAQAA2x0AIKYNAQAAAAGnDQEAAAABqA1AAAAAAQIAAAD0AQAgFAAA2B4AIAMAAAD0AQAgFAAA2B4AIBUAANceACABDQAAlCAAMAIAAAD0AQAgDQAA1x4AIAIAAADoHQAgDQAA1h4AIAOmDQEArBQAIacNAQCuFAAhqA1AALUUACEEpAEAANkdACCmDQEArBQAIacNAQCuFAAhqA1AALUUACEEpAEAANsdACCmDQEAAAABpw0BAAAAAagNQAAAAAEEFAAA0B4AMOcNAADRHgAw6Q0AANMeACDtDQAA5B0AMAQUAADEHgAw5w0AAMUeADDpDQAAxx4AIO0NAADIHgAwBBQAALgeADDnDQAAuR4AMOkNAAC7HgAg7Q0AALweADAEFAAArB4AMOcNAACtHgAw6Q0AAK8eACDtDQAAsB4AMAQUAACgHgAw5w0AAKEeADDpDQAAox4AIO0NAACkHgAwBBQAAJQeADDnDQAAlR4AMOkNAACXHgAg7Q0AAJgeADAEFAAAiR4AMOcNAACKHgAw6Q0AAIweACDtDQAA_x0AMAQUAAD7HQAw5w0AAPwdADDpDQAA_h0AIO0NAAD_HQAwAAAAAAAAAAAAAAAAAAAFFAAAjyAAIBUAAJIgACDnDQAAkCAAIOgNAACRIAAg7Q0AAAEAIAMUAACPIAAg5w0AAJAgACDtDQAAAQAgAAAABRQAAIogACAVAACNIAAg5w0AAIsgACDoDQAAjCAAIO0NAAABACADFAAAiiAAIOcNAACLIAAg7Q0AAAEAIAAAAAmlAQAA7R0AIKcBAADhHgAgqAEAAOIeACCpAQAA4x4AIKwBAADkHgAgrQEAAOUeACCuAQAA5h4AIK8BAADmHgAglg0AAKgUACAIpgEAAPkeACCrAQAA-x4AIMsMAACoFAAg-wwAAKgUACCCDQAAqBQAIIMNAACoFAAghQ0AAKgUACCHDQAAqBQAIAABowEAAO0dACAAAAAAAAAAAAAAAAAAAAAC6g0BAAAABPANAQAAAAUB6g0BAAAABAAAAAAAAuoNAQAAAATwDQEAAAAFAeoNAQAAAAQAAAAC6g0BAAAABPANAQAAAAUB6g0BAAAABAAAAAAAAuoNAQAAAATwDQEAAAAFAuoNAQAAAATwDQEAAAAFAuoNAQAAAATwDQEAAAAFAuoNAQAAAATwDQEAAAAFAuoNAQAAAATwDQEAAAAFAuoNAQAAAATwDQEAAAAFAuoNAQAAAATwDQEAAAAFBRQAAIUgACAVAACIIAAg5w0AAIYgACDoDQAAhyAAIO0NAAA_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_x8AIBUAAIIgACDnDQAAgCAAIOgNAACBIAAg7Q0AAAEAIAMUAAD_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_B8AMA4DAACkFAAghAsAAKcUADCFCwAAAwAQhgsAAKcUADCHCwEAuREAIZ4LAQAAAAGgCwEAuhEAIcELQADbEQAh0g0BAAAAAdMNQAC7EQAh1A0BALwRACHVDUAAuxEAIdYNQAC7EQAh1w1AALsRACECAAAABQAgDQAA8x8AIAIAAADxHwAgDQAA8h8AIA2ECwAA8B8AMIULAADxHwAQhgsAAPAfADCHCwEAuREAIZ4LAQC5EQAhoAsBALoRACHBC0AA2xEAIdINAQC6EQAh0w1AALsRACHUDQEAvBEAIdUNQAC7EQAh1g1AALsRACHXDUAAuxEAIQ2ECwAA8B8AMIULAADxHwAQhgsAAPAfADCHCwEAuREAIZ4LAQC5EQAhoAsBALoRACHBC0AA2xEAIdINAQC6EQAh0w1AALsRACHUDQEAvBEAIdUNQAC7EQAh1g1AALsRACHXDUAAuxEAIQmeCwEArBQAIaALAQCsFAAhwQtAALUUACHSDQEArBQAIdMNQACtFAAh1A0BAK4UACHVDUAArRQAIdYNQACtFAAh1w1AAK0UACEJngsBAKwUACGgCwEArBQAIcELQAC1FAAh0g0BAKwUACHTDUAArRQAIdQNAQCuFAAh1Q1AAK0UACHWDUAArRQAIdcNQACtFAAhCZ4LAQAAAAGgCwEAAAABwQtAAAAAAdINAQAAAAHTDUAAAAAB1A0BAAAAAdUNQAAAAAHWDUAAAAAB1w1AAAAAAQQUAADpHwAw5w0AAOofADDpDQAA7B8AIO0NAADtHwAwBBQAAN0fADDnDQAA3h8AMOkNAADgHwAg7Q0AAOEfADAEFAAA0R8AMOcNAADSHwAw6Q0AANQfACDtDQAA1R8AMAAAAAoEAAD4HwAgBQAA-R8AIAYAAPofACDoDAAAqBQAINsNAACoFAAg3Q0AAKgUACDeDQAAqBQAIN8NAACoFAAg4A0AAKgUACDhDQAAqBQAIAmeCwEAAAABoAsBAAAAAcELQAAAAAHSDQEAAAAB0w1AAAAAAdQNAQAAAAHVDUAAAAAB1g1AAAAAAdcNQAAAAAEJBoAAAAABsgsBAAAAAecLQAAAAAHoC0AAAAABkw1AAAAAAa4NAQAAAAGvDQEAAAABsA0BAAAAAbENAQAAAAEHsgsBAAAAAbULBAAAAAHoC0AAAAABkw1AAAAAAa0NAQAAAAGuDQEAAAABrw0BAAAAARoFAAD2HwAgBgAA9x8AIIkLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAHBC0AAAAABwwsBAAAAAZkMAQAAAAGbDAEAAAAB3QwBAAAAAd8MAQAAAAHoDAEAAAAB7QwBAAAAAZUNAQAAAAHYDQEAAAAB2Q0BAAAAAdoNAQAAAAHbDQEAAAAB3A0BAAAAAd0NAQAAAAHeDQEAAAAB3w1AAAAAAeANQAAAAAHhDUAAAAAB4g0CAAAAAQIAAAABACAUAAD_HwAgAwAAABMAIBQAAP8fACAVAACDIAAgHAAAABMAIAUAAM8fACAGAADQHwAgDQAAgyAAIIkLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhwQtAALUUACHDCwEArBQAIZkMAQCsFAAhmwwBAKwUACHdDAEArBQAId8MAQCsFAAh6AwBAK4UACHtDAEArBQAIZUNAQCsFAAh2A0BAKwUACHZDQEArBQAIdoNAQCsFAAh2w0BAK4UACHcDQEArBQAId0NAQCuFAAh3g0BAK4UACHfDUAArRQAIeANQACtFAAh4Q1AAK0UACHiDQIAyhQAIRoFAADPHwAgBgAA0B8AIIkLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhwQtAALUUACHDCwEArBQAIZkMAQCsFAAhmwwBAKwUACHdDAEArBQAId8MAQCsFAAh6AwBAK4UACHtDAEArBQAIZUNAQCsFAAh2A0BAKwUACHZDQEArBQAIdoNAQCsFAAh2w0BAK4UACHcDQEArBQAId0NAQCuFAAh3g0BAK4UACHfDUAArRQAIeANQACtFAAh4Q1AAK0UACHiDQIAyhQAIRcGAACrHwAgiQsBAAAAAZ0LQAAAAAGvCwIAAAABwgsBAAAAAcQLAQAAAAHPCwEAAAAB0AwBAAAAAe0MAQAAAAHCDUAAAAABww1AAAAAAcQNAQAAAAHFDSAAAAABxg0AAKcfACDHDQAAqB8AIMgNAACpHwAgyQ0AAKofACDKDQAArB8AIMsNgAAAAAHMDQEAAAABzQ0CAAAAAc4NAACtHwAgzw0BAAAAAQ6JCwEAAAABnQtAAAAAAa8LAgAAAAHCCwEAAAABxAsBAAAAAc8LAQAAAAHQDAEAAAAB7QwBAAAAAcINQAAAAAHDDUAAAAABzA0BAAAAAc0NAgAAAAHQDQEAAAAB0Q0BAAAAAQIAAAA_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-wxAAAAAAf0MAQAAAAH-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-wxAAAAAAf0MAQAAAAH-DEAAAAABAwAAALQFACAUAADmIAAgFQAA6yAAIBMAAAC0BQAgDQAA6yAAIKcBAACnHAAgqAEAAKgcACCpAQAAqRwAILIDAACrHAAgswMAAKwcACC7AwAArRwAIIkLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhwQtAALUUACHECwEArBQAIZ0MAQCsFAAh8wwBAKwUACGUDQEArBQAIZUNAQCsFAAhlg1AAK0UACERpwEAAKccACCoAQAAqBwAIKkBAACpHAAgsgMAAKscACCzAwAArBwAILsDAACtHAAgiQsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACHBC0AAtRQAIcQLAQCsFAAhnQwBAKwUACHzDAEArBQAIZQNAQCsFAAhlQ0BAKwUACGWDUAArRQAIRGmAQAAjhwAIJ4LAQAAAAHBC0AAAAABywwBAAAAAdUMAQAAAAHkDEAAAAAB7AwBAAAAAfsMQAAAAAH_DAEAAAABgA0BAAAAAYENAQAAAAGCDQEAAAABgw0BAAAAAYQNAACNHAAghQ1AAAAAAYYNQAAAAAGHDQEAAAABAgAAAKEFACAUAADsIAAgAwAAAJ8FACAUAADsIAAgFQAA8CAAIBMAAACfBQAgDQAA8CAAIKYBAAD_GwAgngsBAKwUACHBC0AAtRQAIcsMAQCuFAAh1QwBAK4UACHkDEAAtRQAIewMAQCsFAAh-wxAAK0UACH_DAEArBQAIYANAQCuFAAhgQ0BAKwUACGCDQEArhQAIYMNAQCuFAAhhA0AAP4bACCFDUAArRQAIYYNQAC1FAAhhw0BAK4UACERpgEAAP8bACCeCwEArBQAIcELQAC1FAAhywwBAK4UACHVDAEArhQAIeQMQAC1FAAh7AwBAKwUACH7DEAArRQAIf8MAQCsFAAhgA0BAK4UACGBDQEArBQAIYINAQCuFAAhgw0BAK4UACGEDQAA_hsAIIUNQACtFAAhhg1AALUUACGHDQEArhQAIRWlAQAA3hsAIKYBAADdGwAgtwMAAN8bACC5AwAA4BsAIIcLAQAAAAGJCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABoAsBAAAAAaULAQAAAAHBC0AAAAABwgsBAAAAAfELAQAAAAHsDAEAAAAB7QwBAAAAAe4MAQAAAAHvDAEAAAAB8AxAAAAAAfEMQAAAAAHyDAIAAAABAgAAALIFACAUAADxIAAgAwAAALAFACAUAADxIAAgFQAA9SAAIBcAAACwBQAgDQAA9SAAIKUBAACvGwAgpgEAAK4bACC3AwAAsBsAILkDAACxGwAghwsBAKwUACGJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaALAQCsFAAhpQsBAK4UACHBC0AAtRQAIcILAQCuFAAh8QsBAK4UACHsDAEArhQAIe0MAQCsFAAh7gwBAK4UACHvDAEArhQAIfAMQACtFAAh8QxAAK0UACHyDAIAyhQAIRWlAQAArxsAIKYBAACuGwAgtwMAALAbACC5AwAAsRsAIIcLAQCsFAAhiQsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGgCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIfELAQCuFAAh7AwBAK4UACHtDAEArBQAIe4MAQCuFAAh7wwBAK4UACHwDEAArRQAIfEMQACtFAAh8gwCAMoUACERpwEAAIIdACCoAQAAgx0AIKkBAACEHQAgrAEAAIUdACCzAwAAhx0AILsDAACIHQAgiQsBAAAAAYoLAgAAAAGdC0AAAAABngsBAAAAAcELQAAAAAHECwEAAAABnQwBAAAAAfMMAQAAAAGUDQEAAAABlQ0BAAAAAZYNQAAAAAECAAAAkQUAIBQAAPYgACADAAAAtAUAIBQAAPYgACAVAAD6IAAgEwAAALQFACANAAD6IAAgpwEAAKccACCoAQAAqBwAIKkBAACpHAAgrAEAAKocACCzAwAArBwAILsDAACtHAAgiQsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACHBC0AAtRQAIcQLAQCsFAAhnQwBAKwUACHzDAEArBQAIZQNAQCsFAAhlQ0BAKwUACGWDUAArRQAIRGnAQAApxwAIKgBAACoHAAgqQEAAKkcACCsAQAAqhwAILMDAACsHAAguwMAAK0cACCJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIcELQAC1FAAhxAsBAKwUACGdDAEArBQAIfMMAQCsFAAhlA0BAKwUACGVDQEArBQAIZYNQACtFAAhEacBAACCHQAgqAEAAIMdACCpAQAAhB0AIKwBAACFHQAgsgMAAIYdACC7AwAAiB0AIIkLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAHBC0AAAAABxAsBAAAAAZ0MAQAAAAHzDAEAAAABlA0BAAAAAZUNAQAAAAGWDUAAAAABAgAAAJEFACAUAAD7IAAgAwAAALQFACAUAAD7IAAgFQAA_yAAIBMAAAC0BQAgDQAA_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_gsQALQUACGCDAEArhQAIYYMQACtFAAhhwwBAK4UACEFngsBAAAAAfALAQAAAAHxCwEAAAAB9AsQAAAAAYEMAQAAAAEO0AUAAPQYACDWBQAA9hgAIIcLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGgCwEAAAABpQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAABzwsBAAAAAQIAAADQDAAgFAAA5SEAIA3XBQAA0RoAIIcLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGlCwEAAAABwQtAAAAAAcILAQAAAAHDCwEAAAABxAsBAAAAAccLQAAAAAHhCwEAAAAB1wwBAAAAAQIAAADgCAAgFAAA5yEAIBTOBQAAzhgAINEFAADPGAAghwsBAAAAAYkLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGlCwEAAAABtgsBAAAAAbcLQAAAAAG4CwEAAAABwQtAAAAAAcILAQAAAAHxCwEAAAAB9gsBAAAAAfoLAgAAAAH-CxAAAAABggwBAAAAAYYMQAAAAAGHDAEAAAABAgAAAOQIACAUAADpIQAgEYcLAQAAAAGJCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAbcLQAAAAAG4CwEAAAABuQtAAAAAAboLAQAAAAHBC0AAAAABwgsBAAAAAfYLAQAAAAH6CwIAAAAB_gsQAAAAAYIMAQAAAAGDDAEAAAABAgAAAJUNACAUAADrIQAgAwAAANMMACAUAADlIQAgFQAA7yEAIBAAAADTDAAgDQAA7yEAINAFAADWGAAg1gUAANgYACCHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaALAQCsFAAhpQsBAK4UACHBC0AAtRQAIcILAQCuFAAhwwsBAKwUACHECwEArBQAIccLQACtFAAhzwsBAK4UACEO0AUAANYYACDWBQAA2BgAIIcLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhoAsBAKwUACGlCwEArhQAIcELQAC1FAAhwgsBAK4UACHDCwEArBQAIcQLAQCsFAAhxwtAAK0UACHPCwEArhQAIQMAAACBCQAgFAAA5yEAIBUAAPIhACAPAAAAgQkAIA0AAPIhACDXBQAAuhoAIIcLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACHBC0AAtRQAIcILAQCuFAAhwwsBAKwUACHECwEArBQAIccLQACtFAAh4QsBAK4UACHXDAEArhQAIQ3XBQAAuhoAIIcLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACHBC0AAtRQAIcILAQCuFAAhwwsBAKwUACHECwEArBQAIccLQACtFAAh4QsBAK4UACHXDAEArhQAIQMAAADiCAAgFAAA6SEAIBUAAPUhACAWAAAA4ggAIA0AAPUhACDOBQAAthgAINEFAAC3GAAghwsBAKwUACGJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhtgsBAK4UACG3C0AArRQAIbgLAQCuFAAhwQtAALUUACHCCwEArhQAIfELAQCsFAAh9gsBAK4UACH6CwIAyhQAIf4LEAC0FAAhggwBAK4UACGGDEAArRQAIYcMAQCuFAAhFM4FAAC2GAAg0QUAALcYACCHCwEArBQAIYkLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACG2CwEArhQAIbcLQACtFAAhuAsBAK4UACHBC0AAtRQAIcILAQCuFAAh8QsBAKwUACH2CwEArhQAIfoLAgDKFAAh_gsQALQUACGCDAEArhQAIYYMQACtFAAhhwwBAK4UACEDAAAAmA0AIBQAAOshACAVAAD4IQAgEwAAAJgNACANAAD4IQAghwsBAKwUACGJCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhtwtAAK0UACG4CwEArhQAIbkLQACtFAAhugsBAK4UACHBC0AAtRQAIcILAQCuFAAh9gsBAK4UACH6CwIAyhQAIf4LEAC0FAAhggwBAK4UACGDDAEArhQAIRGHCwEArBQAIYkLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACG3C0AArRQAIbgLAQCuFAAhuQtAAK0UACG6CwEArhQAIcELQAC1FAAhwgsBAK4UACH2CwEArhQAIfoLAgDKFAAh_gsQALQUACGCDAEArhQAIYMMAQCuFAAhCZ4LAQAAAAGvCwIAAAAB8AsBAAAAAfELAQAAAAHyCwEAAAAB8wsBAAAAAfQLEAAAAAH1CwAA6RcAIPYLAQAAAAEO0AUAAPQYACDUBQAA9RgAIIcLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGgCwEAAAABpQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAABzwsBAAAAAQIAAADQDAAgFAAA-iEAIBCHCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAAB9gsBAAAAAfoLAgAAAAH7CwEAAAAB_AsQAAAAAf0LIAAAAAH-CxAAAAABAgAAAN0NACAUAAD8IQAgAwAAANMMACAUAAD6IQAgFQAAgCIAIBAAAADTDAAgDQAAgCIAINAFAADWGAAg1AUAANcYACCHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaALAQCsFAAhpQsBAK4UACHBC0AAtRQAIcILAQCuFAAhwwsBAKwUACHECwEArBQAIccLQACtFAAhzwsBAK4UACEO0AUAANYYACDUBQAA1xgAIIcLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhoAsBAKwUACGlCwEArhQAIcELQAC1FAAhwgsBAK4UACHDCwEArBQAIcQLAQCsFAAhxwtAAK0UACHPCwEArhQAIQMAAADgDQAgFAAA_CEAIBUAAIMiACASAAAA4A0AIA0AAIMiACCHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHHC0AArRQAIfYLAQCuFAAh-gsCAMoUACH7CwEArhQAIfwLEAC0FAAh_QsgANwUACH-CxAAtBQAIRCHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHHC0AArRQAIfYLAQCuFAAh-gsCAMoUACH7CwEArhQAIfwLEAC0FAAh_QsgANwUACH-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_dBgAAvRcAIOAGAAC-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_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_jBgAAgBUAIOQGAACBFQAg5QYAAIIVACCHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHFCwEArBQAIcYLAQCuFAAhxwtAAK0UACEP3QYAAL0XACDgBgAAvhcAIOkGAADAFwAg6gYAAMEXACCHCwEAAAABigsCAAAAAZ0LQAAAAAGeCwEAAAABpQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHHC0AAAAAB4gsCAAAAAQIAAADRDgAgFAAA8CIAICPfBgAA7hYAIOMGAADvFgAg5AYAAPAWACDpBgAA-BYAIOoGAAD5FgAg6wYAAPEWACDsBgAA8hYAIO0GAADzFgAg7wYAAPQWACDwBgAA9RYAIPEGAAD2FgAghwsBAAAAAYkLAQAAAAGKCwIAAAABnQtAAAAAAZ4LAQAAAAGlCwEAAAABqQsBAAAAAcELQAAAAAHCCwEAAAABwwsBAAAAAcQLAQAAAAHFCwEAAAABxwtAAAAAAc8LAQAAAAHXCwEAAAAB2AsBAAAAAdkLAQAAAAHaCwEAAAAB2wsBAAAAAdwLAQAAAAHdCxAAAAAB3gsQAAAAAd8LEAAAAAHgCxAAAAABAgAAANcKACAUAADyIgAgH-EGAAD4FAAg4wYAAPoUACCHCwEAAAABiQsBAAAAAYoLAgAAAAGaCwEAAAABnQtAAAAAAZ4LAQAAAAGgCwEAAAABogsBAAAAAaMLAQAAAAGlCwEAAAABsAsBAAAAAbELAQAAAAGyCwEAAAABswsBAAAAAbQLIAAAAAG1CxAAAAABtgsBAAAAAbcLQAAAAAG4CwEAAAABuQtAAAAAAboLAQAAAAG7C0AAAAABvAsBAAAAAb0LQAAAAAG-CwEAAAABvwtAAAAAAcALAQAAAAHBC0AAAAABwgsBAAAAAQIAAADvCgAgFAAA9CIAIAMAAADUDgAgFAAA8CIAIBUAAPgiACARAAAA1A4AIA0AAPgiACDdBgAAhBcAIOAGAACFFwAg6QYAAIcXACDqBgAAiBcAIIcLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACHBC0AAtRQAIcILAQCuFAAhwwsBAKwUACHECwEArBQAIccLQACtFAAh4gsCAMoUACEP3QYAAIQXACDgBgAAhRcAIOkGAACHFwAg6gYAAIgXACCHCwEArBQAIYoLAgDKFAAhnQtAALUUACGeCwEArBQAIaULAQCuFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHHC0AArRQAIeILAgDKFAAhAwAAANUKACAUAADyIgAgFQAA-yIAICUAAADVCgAgDQAA-yIAIN8GAADlFQAg4wYAAOYVACDkBgAA5xUAIOkGAADvFQAg6gYAAPAVACDrBgAA6BUAIOwGAADpFQAg7QYAAOoVACDvBgAA6xUAIPAGAADsFQAg8QYAAO0VACCHCwEArBQAIYkLAQCsFAAhigsCAMoUACGdC0AAtRQAIZ4LAQCsFAAhpQsBAK4UACGpCwEArBQAIcELQAC1FAAhwgsBAK4UACHDCwEArBQAIcQLAQCsFAAhxQsBAKwUACHHC0AArRQAIc8LAQCuFAAh1wsBAK4UACHYCwEArhQAIdkLAQCuFAAh2gsBAK4UACHbCwEArhQAIdwLAQCuFAAh3QsQANAUACHeCxAA0BQAId8LEADQFAAh4AsQANAUACEj3wYAAOUVACDjBgAA5hUAIOQGAADnFQAg6QYAAO8VACDqBgAA8BUAIOsGAADoFQAg7AYAAOkVACDtBgAA6hUAIO8GAADrFQAg8AYAAOwVACDxBgAA7RUAIIcLAQCsFAAhiQsBAKwUACGKCwIAyhQAIZ0LQAC1FAAhngsBAKwUACGlCwEArhQAIakLAQCsFAAhwQtAALUUACHCCwEArhQAIcMLAQCsFAAhxAsBAKwUACHFCwEArBQAIccLQACtFAAhzwsBAK4UACHXCwEArhQAIdgLAQCuFAAh2QsBAK4UACHaCwEArhQAIdsLAQCuFAAh3AsBAK4UACHdCxAA0BQAId4LEADQFAAh3wsQANAUACHgCxAA0BQAIQMAAADtCgAgFAAA9CIAIBUAAP4iACAhAAAA7QoAIA0AAP4iACDhBgAA3RQAIOMGAADfFAAghwsBAKwUACGJCwEArBQAIYoLAgDKFAAhmgsBAKwUACGdC0AAtRQAIZ4LAQCsFAAhoAsBAKwUACGiCwEArhQAIaMLAQCuFAAhpQsBAK4UACGwCwEArBQAIbELAQCuFAAhsgsBAK4UACGzCwEArhQAIbQLIADcFAAhtQsQALQUACG2CwEArhQAIbcLQACtFAAhuAsBAK4UACG5C0AArRQAIboLAQCuFAAhuwtAAK0UACG8CwEArhQAIb0LQACtFAAhvgsBAK4UACG_C0AArRQAIcALAQCuFAAhwQtAALUUACHCCwEArhQAIR_hBgAA3RQAIOMGAADfFAAghwsBAKwUACGJCwEArBQAIYoLAgDKFAAhmgsBAKwUACGdC0AAtRQAIZ4LAQCsFAAhoAsBAKwUACGiCwEArhQAIaMLAQCuFAAhpQsBAK4UACGwCwEArBQAIbELAQCuFAAhsgsBAK4UACGzCwEArhQAIbQLIADcFAAhtQsQALQUACG2CwEArhQAIbcLQACtFAAhuAsBAK4UACG5C0AArRQAIboLAQCuFAAhuwtAAK0UACG8CwEArhQAIb0LQACtFAAhvgsBAK4UACG_C0AArRQAIcALAQCuFAAhwQtAALUUACHCCwEArhQAIR_RBQAA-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-wFhqAH_AWKpAYMCY6wBhwJkrQGQAmeuAZMCXK8BlAJcAqIBAF2kAQBfAgcAYKMB9gFeAaMB9wEAAaYBAF0BpgEAXQGmAQBdAwcAZqYBAF2rAYsCZQGqAQBkAasBjAIAAaYBAF0IpQGVAgCnAZYCAKgBlwIAqQGYAgCsAZkCAK0BmgIArgGbAgCvAZwCAAKwAQBdsQGoAl0CsAEAXbEBrgJdAwcAbBwAbR0AbgAAAAMHAGwcAG0dAG4BAwABAQMAAQMHAHMcAHQdAHUAAAADBwBzHAB0HQB1AQMAAQEDAAEFBwB6GgB7GwB8HAB9HQB-AAAAAAAFBwB6GgB7GwB8HAB9HQB-AAAAAwcAhAEcAIUBHQCGAQAAAAMHAIQBHACFAR0AhgEAAAUHAIsBGgCMARsAjQEcAI4BHQCPAQAAAAAABQcAiwEaAIwBGwCNARwAjgEdAI8BAAADBwCUARwAlQEdAJYBAAAAAwcAlAEcAJUBHQCWAQKiAQBdpAEAXwKiAQBdpAEAXwMHAJsBHACcAR0AnQEAAAADBwCbARwAnAEdAJ0BAAAABQcAowEaAKQBGwClARwApgEdAKcBAAAAAAAFBwCjARoApAEbAKUBHACmAR0ApwEBpgEAXQGmAQBdAwcArAEcAK0BHQCuAQAAAAMHAKwBHACtAR0ArgEBpgEAXQGmAQBdBQcAswEaALQBGwC1ARwAtgEdALcBAAAAAAAFBwCzARoAtAEbALUBHAC2AR0AtwEBpgEAXQGmAQBdAwcAvAEcAL0BHQC-AQAAAAMHALwBHAC9AR0AvgEBpgEAXQGmAQBdAwcAwwEcAMQBHQDFAQAAAAMHAMMBHADEAR0AxQEBqgEAZAGqAQBkAwcAygEcAMsBHQDMAQAAAAMHAMoBHADLAR0AzAEBpgEAXQGmAQBdAwcA0QEcANIBHQDTAQAAAAMHANEBHADSAR0A0wEAAAADBwDZARwA2gEdANsBAAAAAwcA2QEcANoBHQDbAQAAAAMHAOEBHADiAR0A4wEAAAADBwDhARwA4gEdAOMBCAcA-QGnAZYF5gGoAZoF5wGpAZ4F6AGsAaIF6QGyA6sF7AGzA68F7QG7A7MF7gEBpgEA5QEBpgEA5QEBpgEA5QEDBwDrAaYBAOUBqwGmBeoBAaoBAOkBAasBpwUAAaYBAOUBAaYBAOUBBgcA-AGlAbkF7wGmAbUF5QG3A8QF8wG5A8gF9AG6A84F9wECpAEA8AG0AwDuAQMHAPIBtQO9BfEBtgO-Be8BAaQBAPABArUDvwUAtgPABQABtAMA7gECtAMA7gG4AwD1AQIHAPYBtgPJBfQBAbYDygUAAbQDAO4BBKUBzwUAtwPQBQC5A9EFALoD0gUAB6cB0wUAqAHUBQCpAdUFAKwB1gUAsgPXBQCzA9gFALsD2QUAAAAFBwD9ARoA_gEbAP8BHACAAh0AgQIAAAAAAAUHAP0BGgD-ARsA_wEcAIACHQCBAgGmAQDlAQGmAQDlAQMHAIYCHACHAh0AiAIAAAADBwCGAhwAhwIdAIgCAaYBAOUBAaYBAOUBBQcAjQIaAI4CGwCPAhwAkAIdAJECAAAAAAAFBwCNAhoAjgIbAI8CHACQAh0AkQIBpgEA5QEBpgEA5QEDBwCWAhwAlwIdAJgCAAAAAwcAlgIcAJcCHQCYAgGmAQDlAQGmAQDlAQMHAJ0CHACeAh0AnwIAAAADBwCdAhwAngIdAJ8CAaoBAOkBAaoBAOkBAwcApAIcAKUCHQCmAgAAAAMHAKQCHAClAh0ApgIBtAMA7gEBtAMA7gEFBwCrAhoArAIbAK0CHACuAh0ArwIAAAAAAAUHAKsCGgCsAhsArQIcAK4CHQCvAgGmAQDlAQGmAQDlAQMHALQCHAC1Ah0AtgIAAAADBwC0AhwAtQIdALYCAaYBAOUBAaYBAOUBAwcAuwIcALwCHQC9AgAAAAMHALsCHAC8Ah0AvQIAAAADBwDDAhwAxAIdAMUCAAAAAwcAwwIcAMQCHQDFAgGmAcMH5QEBpgHJB-UBBQcAygIaAMsCGwDMAhwAzQIdAM4CAAAAAAAFBwDKAhoAywIbAMwCHADNAh0AzgIAAAUHANMCGgDUAhsA1QIcANYCHQDXAgAAAAAABQcA0wIaANQCGwDVAhwA1gIdANcCAaQBAPABAaQBAPABAwcA3AIcAN0CHQDeAgAAAAMHANwCHADdAh0A3gICpAEA8AG0AwDuAQKkAQDwAbQDAO4BAwcA4wIcAOQCHQDlAgAAAAMHAOMCHADkAh0A5QIBtAMA7gEBtAMA7gEDBwDqAhwA6wIdAOwCAAAAAwcA6gIcAOsCHQDsAgIHAPACrQWxCO8CAawFAO4CAa0FsggAAAAFBwD0AhoA9QIbAPYCHAD3Ah0A-AIAAAAAAAUHAPQCGgD1AhsA9gIcAPcCHQD4AgGsBQDuAgGsBQDuAgUHAP0CGgD-AhsA_wIcAIADHQCBAwAAAAAABQcA_QIaAP4CGwD_AhwAgAMdAIEDAwcAjwPXBeUIhAPYBf0IhwMEBwCOA84FAIMD0QXpCIUD1AX6CIcDAs8FAIQD0wUAhgMEBwCNA9AF6giFA9QF7giHA9YF9AiKAwTOBQCDA88FAIQD0gUAiAPTBQCGAwIHAIkD0QXvCIcDAdEF8AgAAtMFAIYD1QUAiwMCBwCMA9EF9QiKAwHRBfYIAAPQBfcIANQF-AgA1gX5CAAC0QX7CADUBfwIAALXBf4IANgF_wgAAAAFBwCTAxoAlAMbAJUDHACWAx0AlwMAAAAAAAUHAJMDGgCUAxsAlQMcAJYDHQCXAwAABQcAnAMaAJ0DGwCeAxwAnwMdAKADAAAAAAAFBwCcAxoAnQMbAJ4DHACfAx0AoAMCtAMA7gG4AwD1AQK0AwDuAbgDAPUBAwcApQMcAKYDHQCnAwAAAAMHAKUDHACmAx0ApwMAAAAFBwCtAxoArgMbAK8DHACwAx0AsQMAAAAAAAUHAK0DGgCuAxsArwMcALADHQCxAwAAAAUHALcDGgC4AxsAuQMcALoDHQC7AwAAAAAABQcAtwMaALgDGwC5AxwAugMdALsDAAAAAwcAwQMcAMIDHQDDAwAAAAMHAMEDHADCAx0AwwMAAAAFBwDJAxoAygMbAMsDHADMAx0AzQMAAAAAAAUHAMkDGgDKAxsAywMcAMwDHQDNAwAAAAMHANMDHADUAx0A1QMAAAADBwDTAxwA1AMdANUDCAcA8QOlAcgK2APaBswK2QPbBtAK2gPqBqQL6gPxBtQK2wPyBqYL7wPzBqgL8AMB2QYA1wMB2QYA1wMB2QYA1wMC3AYA1wPeBgDcAw0HAO4D3wYA3QPjBogL4gPkBokL4wPnBpYL3wPpBpcL5wPqBpgL6gPrBooL3gPsBo4L7APtBo8L5APvBpML7QPwBpQL7QPxBpUL2wMGBwDrA90G2ArcA-AG3AreA-cG4ArfA-kG_ArnA-oGggvqAwLeBgDcA98GAN0DA94GANwD3wYA3QPiBgDgAwQHAOYD0QX1Ct8D4QYA4QPjBvYK4gMFBwDlA-MG5AriA-QG6ArjA-UG7ArkA-YG8ArgAwPeBgDcA-EGAOED4gYA4AMC3gYA3APhBgDhAwLeBgDcA-EGAOEDBOMG8QoA5AbyCgDlBvMKAOYG9AoAAtEF9woA4wb4CgAD3gYA3APfBgDdA-gGAOgDAgcA6QPdBv0K5wMB3Qb-CgAD2QYA1wPeBgDcA98GAN0DBd0GgwsA4AaECwDnBoULAOkGhgsA6gaHCwAB3gYA3AMC3gYA3APuBgDcAwvjBpkLAOQGmgsA5wahCwDpBqILAOoGowsA6wabCwDsBpwLAO0GnQsA7waeCwDwBp8LAPEGoAsAAdkGANcDAdkGANcDBaUBqQsA2gaqCwDbBqsLAOoGrQsA8QasCwAAAAUHAPUDGgD2AxsA9wMcAPgDHQD5AwAAAAAABQcA9QMaAPYDGwD3AxwA-AMdAPkDAdkGANcDAdkGANcDAwcA_gMcAP8DHQCABAAAAAMHAP4DHAD_Ax0AgAQB2QYA1wMB2QYA1wMFBwCFBBoAhgQbAIcEHACIBB0AiQQAAAAAAAUHAIUEGgCGBBsAhwQcAIgEHQCJBAHZBgDXAwHZBgDXAwUHAI4EGgCPBBsAkAQcAJEEHQCSBAAAAAAABQcAjgQaAI8EGwCQBBwAkQQdAJIEAdkGANcDAdkGANcDBQcAlwQaAJgEGwCZBBwAmgQdAJsEAAAAAAAFBwCXBBoAmAQbAJkEHACaBB0AmwQB2QYA1wMB2QYA1wMFBwCgBBoAoQQbAKIEHACjBB0ApAQAAAAAAAUHAKAEGgChBBsAogQcAKMEHQCkBAAAAAUHAKoEGgCrBBsArAQcAK0EHQCuBAAAAAAABQcAqgQaAKsEGwCsBBwArQQdAK4EAAAFBwCzBBoAtAQbALUEHAC2BB0AtwQAAAAAAAUHALMEGgC0BBsAtQQcALYEHQC3BAHOBQCDAwHOBQCDAwUHALwEGgC9BBsAvgQcAL8EHQDABAAAAAAABQcAvAQaAL0EGwC-BBwAvwQdAMAEAs8FAIQD0wUAhgMCzwUAhAPTBQCGAwUHAMUEGgDGBBsAxwQcAMgEHQDJBAAAAAAABQcAxQQaAMYEGwDHBBwAyAQdAMkEAAAFBwDOBBoAzwQbANAEHADRBB0A0gQAAAAAAAUHAM4EGgDPBBsA0AQcANEEHQDSBATOBQCDA88FAIQD0gUAiAPTBQCGAwTOBQCDA88FAIQD0gUAiAPTBQCGAwUHANcEGgDYBBsA2QQcANoEHQDbBAAAAAAABQcA1wQaANgEGwDZBBwA2gQdANsEAAAABQcA4QQaAOIEGwDjBBwA5AQdAOUEAAAAAAAFBwDhBBoA4gQbAOMEHADkBB0A5QQAAAUHAOoEGgDrBBsA7AQcAO0EHQDuBAAAAAAABQcA6gQaAOsEGwDsBBwA7QQdAO4EAtMFAIYD1QUAiwMC0wUAhgPVBQCLAwUHAPMEGgD0BBsA9QQcAPYEHQD3BAAAAAAABQcA8wQaAPQEGwD1BBwA9gQdAPcEAAAFBwD8BBoA_QQbAP4EHAD_BB0AgAUAAAAAAAUHAPwEGgD9BBsA_gQcAP8EHQCABQPeBgDcA98GAN0D6AYA6AMD3gYA3APfBgDdA-gGAOgDBQcAhQUaAIYFGwCHBRwAiAUdAIkFAAAAAAAFBwCFBRoAhgUbAIcFHACIBR0AiQUD2QYA1wPeBgDcA98GAN0DA9kGANcD3gYA3APfBgDdAwUHAI4FGgCPBRsAkAUcAJEFHQCSBQAAAAAABQcAjgUaAI8FGwCQBRwAkQUdAJIFAAAFBwCXBRoAmAUbAJkFHACaBR0AmwUAAAAAAAUHAJcFGgCYBRsAmQUcAJoFHQCbBQAAAAUHAKEFGgCiBRsAowUcAKQFHQClBQAAAAAABQcAoQUaAKIFGwCjBRwApAUdAKUFAd8GAN0DAd8GAN0DBQcAqgUaAKsFGwCsBRwArQUdAK4FAAAAAAAFBwCqBRoAqwUbAKwFHACtBR0ArgUC3gYA3APfBgDdAwLeBgDcA98GAN0DBQcAswUaALQFGwC1BRwAtgUdALcFAAAAAAAFBwCzBRoAtAUbALUFHAC2BR0AtwUB3gYA3AMB3gYA3AMDBwC8BRwAvQUdAL4FAAAAAwcAvAUcAL0FHQC-BQLeBgDcA-EGAOEDAt4GANwD4QYA4QMFBwDDBRoAxAUbAMUFHADGBR0AxwUAAAAAAAUHAMMFGgDEBRsAxQUcAMYFHQDHBQLeBgDcA-4GANwDAt4GANwD7gYA3AMFBwDMBRoAzQUbAM4FHADPBR0A0AUAAAAAAAUHAMwFGgDNBRsAzgUcAM8FHQDQBQLcBgDXA94GANwDAtwGANcD3gYA3AMDBwDVBRwA1gUdANcFAAAAAwcA1QUcANYFHQDXBQAABQcA3AUaAN0FGwDeBRwA3wUdAOAFAAAAAAAFBwDcBRoA3QUbAN4FHADfBR0A4AUB4QYA4QMB4QYA4QMFBwDlBRoA5gUbAOcFHADoBR0A6QUAAAAAAAUHAOUFGgDmBRsA5wUcAOgFHQDpBQPeBgDcA98GAN0D4gYA4AMD3gYA3APfBgDdA-IGAOADBQcA7gUaAO8FGwDwBRwA8QUdAPIFAAAAAAAFBwDuBRoA7wUbAPAFHADxBR0A8gUAAAAFBwD4BRoA-QUbAPoFHAD7BR0A_AUAAAAAAAUHAPgFGgD5BRsA-gUcAPsFHQD8BQPeBgDcA-EGAOED4gYA4AMD3gYA3APhBgDhA-IGAOADBQcAgQYaAIIGGwCDBhwAhAYdAIUGAAAAAAAFBwCBBhoAggYbAIMGHACEBh0AhQYC3gYA3APhBgDhAwLeBgDcA-EGAOEDBQcAigYaAIsGGwCMBhwAjQYdAI4GAAAAAAAFBwCKBhoAiwYbAIwGHACNBh0AjgYAAAADBwCUBhwAlQYdAJYGAAAAAwcAlAYcAJUGHQCWBggCAQkSAQoVAQsWAQwXAQ4ZAQ8bBhAcBxEeARIgBhMhCBYiARcjARgkBh4nCR8oDyApAiEqAiIrAiMsAiQtAiUvAiYxBicyECg0Aik2Bio3ESs4Aiw5Ai06Bi49Ei8-FjJAFzNGFzRJFzVKFzZLFzdNFzhPBjlQGjpSFztUBjxVGz1WFz5XFz9YBkBbHEFcIkJdGENeGERfGEVgGEZhGEdjGEhlBklmI0poGEtqBkxrJE1sGE5tGE9uBlBxJVFyK1J0LFN1LFR4LFV5LFZ6LFd8LFh-Bll_LVqBASxbgwEGXIQBLl2FASxehgEsX4cBBmCKAS9hiwEzYo0BNGOOATRkkQE0ZZIBNGaTATRnlQE0aJcBBmmYATVqmgE0a5wBBmydATZtngE0bp8BNG-gAQZwowE3caQBPXKmAT5zpwE-dKoBPnWrAT52rAE-d64BPniwAQZ5sQE_erMBPnu1AQZ8tgFAfbcBPn64AT5_uQEGgAG8AUGBAb0BR4IBvwFIgwHAAUiEAcMBSIUBxAFIhgHFAUiHAccBSIgByQEGiQHKAUmKAcwBSIsBzgEGjAHPAUqNAdABSI4B0QFIjwHSAQaQAdUBS5EB1gFRkgHYAVKTAdkBUpQB3AFSlQHdAVKWAd4BUpcB4AFSmAHiAQaZAeMBU5oB5QFSmwHnAQacAegBVJ0B6QFSngHqAVKfAesBBqAB7gFVoQHvAVuyAfEBXLMBnwJctAGgAly1AaECXLYBogJctwGkAly4AaYCBrkBpwJpugGqAly7AawCBrwBrQJqvQGvAly-AbACXL8BsQIGwAG0AmvBAbUCb8IBtgIDwwG3AgPEAbgCA8UBuQIDxgG6AgPHAbwCA8gBvgIGyQG_AnDKAcECA8sBwwIGzAHEAnHNAcUCA84BxgIDzwHHAgbQAcoCctEBywJ20gHMAgTTAc0CBNQBzgIE1QHPAgTWAdACBNcB0gIE2AHUAgbZAdUCd9oB1wIE2wHZAgbcAdoCeN0B2wIE3gHcAgTfAd0CBuAB4AJ54QHhAn_iAeMCgAHjAeQCgAHkAecCgAHlAegCgAHmAekCgAHnAesCgAHoAe0CBukB7gKBAeoB8AKAAesB8gIG7AHzAoIB7QH0AoAB7gH1AoAB7wH2AgbwAfkCgwHxAfoChwHyAfwCXfMB_QJd9AH_Al31AYADXfYBgQNd9wGDA134AYUDBvkBhgOIAfoBiANd-wGKAwb8AYsDiQH9AYwDXf4BjQNd_wGOAwaAApEDigGBApIDkAGCApQDX4MClQNfhAKYA1-FApkDX4YCmgNfhwKcA1-IAp4DBokCnwORAYoCoQNfiwKjAwaMAqQDkgGNAqUDX44CpgNfjwKnAwaQAqoDkwGRAqsDlwGSAqwDXpMCrQNelAKuA16VAq8DXpYCsANelwKyA16YArQDBpkCtQOYAZoCtwNemwK5AwacAroDmQGdArsDXp4CvANenwK9AwagAsADmgGhAsEDngGiAsMDnwGjAsQDnwGkAscDnwGlAsgDnwGmAskDnwGnAssDnwGoAs0DBqkCzgOgAaoC0AOfAasC0gMGrALTA6EBrQLUA58BrgLVA58BrwLWAwawAtkDogGxAtoDqAGyAtsDYbMC3ANhtALdA2G1At4DYbYC3wNhtwLhA2G4AuMDBrkC5AOpAboC5gNhuwLoAwa8AukDqgG9AuoDYb4C6wNhvwLsAwbAAu8DqwHBAvADrwHCAvEDYsMC8gNixALzA2LFAvQDYsYC9QNixwL3A2LIAvkDBskC-gOwAcoC_ANiywL-AwbMAv8DsQHNAoAEYs4CgQRizwKCBAbQAoUEsgHRAoYEuAHSAocEY9MCiARj1AKJBGPVAooEY9YCiwRj1wKNBGPYAo8EBtkCkAS5AdoCkgRj2wKUBAbcApUEugHdApYEY94ClwRj3wKYBAbgApsEuwHhApwEvwHiAp0EZOMCngRk5AKfBGTlAqAEZOYCoQRk5wKjBGToAqUEBukCpgTAAeoCqARk6wKqBAbsAqsEwQHtAqwEZO4CrQRk7wKuBAbwArEEwgHxArIExgHyArMEZfMCtARl9AK1BGX1ArYEZfYCtwRl9wK5BGX4ArsEBvkCvATHAfoCvgRl-wLABAb8AsEEyAH9AsIEZf4CwwRl_wLEBAaAA8cEyQGBA8gEzQGCA8kEZ4MDygRnhAPLBGeFA8wEZ4YDzQRnhwPPBGeIA9EEBokD0gTOAYoD1ARniwPWBAaMA9cEzwGNA9gEZ44D2QRnjwPaBAaQA90E0AGRA94E1AGSA-AE1QGTA-EE1QGUA-QE1QGVA-UE1QGWA-YE1QGXA-gE1QGYA-oEBpkD6wTWAZoD7QTVAZsD7wQGnAPwBNcBnQPxBNUBngPyBNUBnwPzBAagA_YE2AGhA_cE3AGiA_kE3QGjA_oE3QGkA_0E3QGlA_4E3QGmA_8E3QGnA4EF3QGoA4MFBqkDhAXeAaoDhgXdAasDiAUGrAOJBd8BrQOKBd0BrgOLBd0BrwOMBQawA48F4AGxA5AF5AG8A5IF5QG9A9oF5QG-A9wF5QG_A90F5QHAA94F5QHBA-AF5QHCA-IFBsMD4wX6AcQD5QXlAcUD5wUGxgPoBfsBxwPpBeUByAPqBeUByQPrBQbKA-4F_AHLA-8FggLMA_AF5gHNA_EF5gHOA_IF5gHPA_MF5gHQA_QF5gHRA_YF5gHSA_gFBtMD-QWDAtQD-wXmAdUD_QUG1gP-BYQC1wP_BeYB2AOABuYB2QOBBgbaA4QGhQLbA4UGiQLcA4YG5wHdA4cG5wHeA4gG5wHfA4kG5wHgA4oG5wHhA4wG5wHiA44GBuMDjwaKAuQDkQbnAeUDkwYG5gOUBosC5wOVBucB6AOWBucB6QOXBgbqA5oGjALrA5sGkgLsA5wG6AHtA50G6AHuA54G6AHvA58G6AHwA6AG6AHxA6IG6AHyA6QGBvMDpQaTAvQDpwboAfUDqQYG9gOqBpQC9wOrBugB-AOsBugB-QOtBgb6A7AGlQL7A7EGmQL8A7IG6QH9A7MG6QH-A7QG6QH_A7UG6QGABLYG6QGBBLgG6QGCBLoGBoMEuwaaAoQEvQbpAYUEvwYGhgTABpsChwTBBukBiATCBukBiQTDBgaKBMYGnAKLBMcGoAKMBMgG6gGNBMkG6gGOBMoG6gGPBMsG6gGQBMwG6gGRBM4G6gGSBNAGBpME0QahApQE0wbqAZUE1QYGlgTWBqIClwTXBuoBmATYBuoBmQTZBgaaBNwGowKbBN0GpwKcBN4G9wGdBN8G9wGeBOAG9wGfBOEG9wGgBOIG9wGhBOQG9wGiBOYGBqME5waoAqQE6Qb3AaUE6wYGpgTsBqkCpwTtBvcBqATuBvcBqQTvBgaqBPIGqgKrBPMGsAKsBPQG7AGtBPUG7AGuBPYG7AGvBPcG7AGwBPgG7AGxBPoG7AGyBPwGBrME_QaxArQE_wbsAbUEgQcGtgSCB7ICtwSDB-wBuASEB-wBuQSFBwa6BIgHswK7BIkHtwK8BIoH7QG9BIsH7QG-BIwH7QG_BI0H7QHABI4H7QHBBJAH7QHCBJIHBsMEkwe4AsQElQftAcUElwcGxgSYB7kCxwSZB-0ByASaB-0ByQSbBwbKBJ4HugLLBJ8HvgLMBKEHvwLNBKIHvwLOBKUHvwLPBKYHvwLQBKcHvwLRBKkHvwLSBKsHBtMErAfAAtQErge_AtUEsAcG1gSxB8EC1wSyB78C2ASzB78C2QS0BwbaBLcHwgLbBLgHxgLcBLkH7gHdBLoH7gHeBLsH7gHfBLwH7gHgBL0H7gHhBL8H7gHiBMEHBuMEwgfHAuQExQfuAeUExwcG5gTIB8gC5wTKB-4B6ATLB-4B6QTMBwbqBM8HyQLrBNAHzwLsBNIH8AHtBNMH8AHuBNYH8AHvBNcH8AHwBNgH8AHxBNoH8AHyBNwHBvME3QfQAvQE3wfwAfUE4QcG9gTiB9EC9wTjB_AB-ATkB_AB-QTlBwb6BOgH0gL7BOkH2AL8BOoH8QH9BOsH8QH-BOwH8QH_BO0H8QGABe4H8QGBBfAH8QGCBfIHBoMF8wfZAoQF9QfxAYUF9wcGhgX4B9oChwX5B_EBiAX6B_EBiQX7BwaKBf4H2wKLBf8H3wKMBYAI7wGNBYEI7wGOBYII7wGPBYMI7wGQBYQI7wGRBYYI7wGSBYgIBpMFiQjgApQFiwjvAZUFjQgGlgWOCOEClwWPCO8BmAWQCO8BmQWRCAaaBZQI4gKbBZUI5gKcBZYI8wGdBZcI8wGeBZgI8wGfBZkI8wGgBZoI8wGhBZwI8wGiBZ4IBqMFnwjnAqQFoQjzAaUFowgGpgWkCOgCpwWlCPMBqAWmCPMBqQWnCAaqBaoI6QKrBasI7QKuBa0I7gKvBbMI7gKwBbYI7gKxBbcI7gKyBbgI7gKzBboI7gK0BbwIBrUFvQjxArYFvwjuArcFwQgGuAXCCPICuQXDCO4CugXECO4CuwXFCAa8BcgI8wK9BckI-QK-BcoI7wK_BcsI7wLABcwI7wLBBc0I7wLCBc4I7wLDBdAI7wLEBdIIBsUF0wj6AsYF1QjvAscF1wgGyAXYCPsCyQXZCO8CygXaCO8CywXbCAbMBd4I_ALNBd8IggPZBeEIgwPaBYAJgwPbBYMJgwPcBYQJgwPdBYUJgwPeBYcJgwPfBYkJBuAFigmQA-EFjAmDA-IFjgkG4wWPCZED5AWQCYMD5QWRCYMD5gWSCQbnBZUJkgPoBZYJmAPpBZgJ9QHqBZkJ9QHrBZwJ9QHsBZ0J9QHtBZ4J9QHuBaAJ9QHvBaIJBvAFowmZA_EFpQn1AfIFpwkG8wWoCZoD9AWpCfUB9QWqCfUB9gWrCQb3Ba4JmwP4Ba8JoQP5BbAJ9AH6BbEJ9AH7BbIJ9AH8BbMJ9AH9BbQJ9AH-BbYJ9AH_BbgJBoAGuQmiA4EGuwn0AYIGvQkGgwa-CaMDhAa_CfQBhQbACfQBhgbBCQaHBsQJpAOIBsUJqAOJBscJqQOKBsgJqQOLBssJqQOMBswJqQONBs0JqQOOBs8JqQOPBtEJBpAG0gmqA5EG1AmpA5IG1gkGkwbXCasDlAbYCakDlQbZCakDlgbaCQaXBt0JrAOYBt4JsgOZBuAJswOaBuEJswObBuQJswOcBuUJswOdBuYJswOeBugJswOfBuoJBqAG6wm0A6EG7QmzA6IG7wkGowbwCbUDpAbxCbMDpQbyCbMDpgbzCQanBvYJtgOoBvcJvAOpBvkJvQOqBvoJvQOrBv0JvQOsBv4JvQOtBv8JvQOuBoEKvQOvBoMKBrAGhAq-A7EGhgq9A7IGiAoGswaJCr8DtAaKCr0DtQaLCr0DtgaMCga3Bo8KwAO4BpAKxAO5BpIKxQO6BpMKxQO7BpYKxQO8BpcKxQO9BpgKxQO-BpoKxQO_BpwKBsAGnQrGA8EGnwrFA8IGoQoGwwaiCscDxAajCsUDxQakCsUDxgalCgbHBqgKyAPIBqkKzgPJBqsKzwPKBqwKzwPLBq8KzwPMBrAKzwPNBrEKzwPOBrMKzwPPBrUKBtAGtgrQA9EGuArPA9IGugoG0wa7CtED1Aa8Cs8D1Qa9Cs8D1ga-CgbXBsEK0gPYBsIK1gP0BsQK1wP1Bq4L1wP2BrEL1wP3BrIL1wP4BrML1wP5BrUL1wP6BrcLBvsGuAvyA_wGugvXA_0GvAsG_ga9C_MD_wa-C9cDgAe_C9cDgQfACwaCB8ML9AODB8QL-gOEB8UL2AOFB8YL2AOGB8cL2AOHB8gL2AOIB8kL2AOJB8sL2AOKB80LBosHzgv7A4wH0AvYA40H0gsGjgfTC_wDjwfUC9gDkAfVC9gDkQfWCwaSB9kL_QOTB9oLgQSUB9sL2QOVB9wL2QOWB90L2QOXB94L2QOYB98L2QOZB-EL2QOaB-MLBpsH5AuCBJwH5gvZA50H6AsGngfpC4MEnwfqC9kDoAfrC9kDoQfsCwaiB-8LhASjB_ALigSkB_EL2gOlB_IL2gOmB_ML2gOnB_QL2gOoB_UL2gOpB_cL2gOqB_kLBqsH-guLBKwH_AvaA60H_gsGrgf_C4wErweADNoDsAeBDNoDsQeCDAayB4UMjQSzB4YMkwS0B4gM7wO1B4kM7wO2B4sM7wO3B4wM7wO4B40M7wO5B48M7wO6B5EMBrsHkgyUBLwHlAzvA70HlgwGvgeXDJUEvweYDO8DwAeZDO8DwQeaDAbCB50MlgTDB54MnATEB6AM8APFB6EM8APGB6MM8APHB6QM8APIB6UM8APJB6cM8APKB6kMBssHqgydBMwHrAzwA80HrgwGzgevDJ4EzwewDPAD0AexDPAD0QeyDAbSB7UMnwTTB7YMpQTUB7gMpgTVB7kMpgTWB7wMpgTXB70MpgTYB74MpgTZB8AMpgTaB8IMBtsHwwynBNwHxQymBN0HxwwG3gfIDKgE3wfJDKYE4AfKDKYE4QfLDAbiB84MqQTjB88MrwTkB9EMhgPlB9IMhgPmB9UMhgPnB9YMhgPoB9cMhgPpB9kMhgPqB9sMBusH3AywBOwH3gyGA-0H4AwG7gfhDLEE7wfiDIYD8AfjDIYD8QfkDAbyB-cMsgTzB-gMuAT0B-kMhAP1B-oMhAP2B-sMhAP3B-wMhAP4B-0MhAP5B-8MhAP6B_EMBvsH8gy5BPwH9AyEA_0H9gwG_gf3DLoE_wf4DIQDgAj5DIQDgQj6DAaCCP0MuwSDCP4MwQSECP8MhQOFCIANhQOGCIENhQOHCIINhQOICIMNhQOJCIUNhQOKCIcNBosIiA3CBIwIig2FA40IjA0GjgiNDcMEjwiODYUDkAiPDYUDkQiQDQaSCJMNxASTCJQNygSUCJYNiAOVCJcNiAOWCJoNiAOXCJsNiAOYCJwNiAOZCJ4NiAOaCKANBpsIoQ3LBJwIow2IA50IpQ0GngimDcwEnwinDYgDoAioDYgDoQipDQaiCKwNzQSjCK0N0wSkCK4NhwOlCK8NhwOmCLANhwOnCLENhwOoCLINhwOpCLQNhwOqCLYNBqsItw3UBKwIuQ2HA60Iuw0Grgi8DdUErwi9DYcDsAi-DYcDsQi_DQayCMIN1gSzCMMN3AS0CMUN3QS1CMYN3QS2CMkN3QS3CMoN3QS4CMsN3QS5CM0N3QS6CM8NBrsI0A3eBLwI0g3dBL0I1A0GvgjVDd8EvwjWDd0EwAjXDd0EwQjYDQbCCNsN4ATDCNwN5gTECN4NiwPFCN8NiwPGCOINiwPHCOMNiwPICOQNiwPJCOYNiwPKCOgNBssI6Q3nBMwI6w2LA80I7Q0GzgjuDegEzwjvDYsD0AjwDYsD0QjxDQbSCPQN6QTTCPUN7wTUCPYNigPVCPcNigPWCPgNigPXCPkNigPYCPoNigPZCPwNigPaCP4NBtsI_w3wBNwIgQ6KA90Igw4G3giEDvEE3wiFDooD4AiGDooD4QiHDgbiCIoO8gTjCIsO-ATkCI0O6APlCI4O6APmCJEO6APnCJIO6APoCJMO6APpCJUO6APqCJcOBusImA75BOwImg7oA-0InA4G7gidDvoE7wieDugD8AifDugD8QigDgbyCKMO-wTzCKQOgQX0CKUO5wP1CKYO5wP2CKcO5wP3CKgO5wP4CKkO5wP5CKsO5wP6CK0OBvsIrg6CBfwIsA7nA_0Isg4G_gizDoMF_wi0DucDgAm1DucDgQm2DgaCCbkOhAWDCboOigWECbsO6gOFCbwO6gOGCb0O6gOHCb4O6gOICb8O6gOJCcEO6gOKCcMOBosJxA6LBYwJxg7qA40JyA4GjgnJDowFjwnKDuoDkAnLDuoDkQnMDgaSCc8OjQWTCdAOkwWUCdIO3QOVCdMO3QOWCdYO3QOXCdcO3QOYCdgO3QOZCdoO3QOaCdwOBpsJ3Q6UBZwJ3w7dA50J4Q4GngniDpUFnwnjDt0DoAnkDt0DoQnlDgaiCegOlgWjCekOnAWkCesOnQWlCewOnQWmCe8OnQWnCfAOnQWoCfEOnQWpCfMOnQWqCfUOBqsJ9g6eBawJ-A6dBa0J-g4Grgn7Dp8Frwn8Dp0FsAn9Dp0FsQn-DgayCYEPoAWzCYIPpgW0CYMP3AO1CYQP3AO2CYUP3AO3CYYP3AO4CYcP3AO5CYkP3AO6CYsPBrsJjA-nBbwJjg_cA70JkA8GvgmRD6gFvwmSD9wDwAmTD9wDwQmUDwbCCZcPqQXDCZgPrwXECZkP3gPFCZoP3gPGCZsP3gPHCZwP3gPICZ0P3gPJCZ8P3gPKCaEPBssJog-wBcwJpA_eA80Jpg8GzgmnD7EFzwmoD94D0AmpD94D0QmqDwbSCa0PsgXTCa4PuAXUCa8P7APVCbAP7APWCbEP7APXCbIP7APYCbMP7APZCbUP7APaCbcPBtsJuA-5BdwJug_sA90JvA8G3gm9D7oF3wm-D-wD4Am_D-wD4QnADwbiCcMPuwXjCcQPvwXkCcUP5APlCcYP5APmCccP5APnCcgP5APoCckP5APpCcsP5APqCc0PBusJzg_ABewJ0A_kA-0J0g8G7gnTD8EF7wnUD-QD8AnVD-QD8QnWDwbyCdkPwgXzCdoPyAX0CdsP7QP1CdwP7QP2Cd0P7QP3Cd4P7QP4Cd8P7QP5CeEP7QP6CeMPBvsJ5A_JBfwJ5g_tA_0J6A8G_gnpD8oF_wnqD-0DgArrD-0DgQrsDwaCCu8PywWDCvAP0QWECvEP2wOFCvIP2wOGCvMP2wOHCvQP2wOICvUP2wOJCvcP2wOKCvkPBosK-g_SBYwK_A_bA40K_g8Gjgr_D9MFjwqAENsDkAqBENsDkQqCEAaSCoUQ1AWTCoYQ2AWUCogQ4QOVCokQ4QOWCowQ4QOXCo0Q4QOYCo4Q4QOZCpAQ4QOaCpIQBpsKkxDZBZwKlRDhA50KlxAGngqYENoFnwqZEOEDoAqaEOEDoQqbEAaiCp4Q2wWjCp8Q4QWkCqAQ4AOlCqEQ4AOmCqIQ4AOnCqMQ4AOoCqQQ4AOpCqYQ4AOqCqgQBqsKqRDiBawKqxDgA60KrRAGrgquEOMFrwqvEOADsAqwEOADsQqxEAayCrQQ5AWzCrUQ6gW0CrYQ3wO1CrcQ3wO2CrgQ3wO3CrkQ3wO4CroQ3wO5CrwQ3wO6Cr4QBrsKvxDrBbwKwRDfA70KwxAGvgrEEOwFvwrFEN8DwArGEN8DwQrHEAbCCsoQ7QXDCssQ8wXECs0Q9AXFCs4Q9AXGCtEQ9AXHCtIQ9AXICtMQ9AXJCtUQ9AXKCtcQBssK2BD1BcwK2hD0Bc0K3BAGzgrdEPYFzwreEPQF0ArfEPQF0QrgEAbSCuMQ9wXTCuQQ_QXUCuUQ4gPVCuYQ4gPWCucQ4gPXCugQ4gPYCukQ4gPZCusQ4gPaCu0QBtsK7hD-BdwK8BDiA90K8hAG3grzEP8F3wr0EOID4Ar1EOID4Qr2EAbiCvkQgAbjCvoQhgbkCvsQ4wPlCvwQ4wPmCv0Q4wPnCv4Q4wPoCv8Q4wPpCoER4wPqCoMRBusKhBGHBuwKhhHjA-0KiBEG7gqJEYgG7wqKEeMD8AqLEeMD8QqMEQbyCo8RiQbzCpARjwb0CpIRkAb1CpMRkAb2CpYRkAb3CpcRkAb4CpgRkAb5CpoRkAb6CpwRBvsKnRGRBvwKnxGQBv0KoREG_gqiEZIG_wqjEZAGgAukEZAGgQulEQaCC6gRkwaDC6kRlwY"
};
async function decodeBase64AsWasm(wasmBase64) {
  const { Buffer: Buffer2 } = await import("buffer");
  const wasmArray = Buffer2.from(wasmBase64, "base64");
  return new WebAssembly.Module(wasmArray);
}
config.compilerWasm = {
  getRuntime: async () => await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.mjs"),
  getQueryCompilerWasmModule: async () => {
    const { wasm } = await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.wasm-base64.mjs");
    return await decodeBase64AsWasm(wasm);
  },
  importName: "./query_compiler_fast_bg.js"
};
function getPrismaClientClass() {
  return runtime.getPrismaClient(config);
}

// src/generated/prisma/internal/prismaNamespace.ts
var prismaNamespace_exports = {};
__export(prismaNamespace_exports, {
  AddonScalarFieldEnum: () => AddonScalarFieldEnum,
  AnnualBudgetLineScalarFieldEnum: () => AnnualBudgetLineScalarFieldEnum,
  AnnualBudgetScalarFieldEnum: () => AnnualBudgetScalarFieldEnum,
  AnyNull: () => AnyNull2,
  AuditLogScalarFieldEnum: () => AuditLogScalarFieldEnum,
  BranchScalarFieldEnum: () => BranchScalarFieldEnum,
  BudgetDistributionMethodScalarFieldEnum: () => BudgetDistributionMethodScalarFieldEnum,
  BudgetHeadScalarFieldEnum: () => BudgetHeadScalarFieldEnum,
  BudgetProposalLineScalarFieldEnum: () => BudgetProposalLineScalarFieldEnum,
  BudgetProposalScalarFieldEnum: () => BudgetProposalScalarFieldEnum,
  BudgetScenarioLineScalarFieldEnum: () => BudgetScenarioLineScalarFieldEnum,
  BudgetScenarioScalarFieldEnum: () => BudgetScenarioScalarFieldEnum,
  CatalogueFeatureScalarFieldEnum: () => CatalogueFeatureScalarFieldEnum,
  CatalogueModuleScalarFieldEnum: () => CatalogueModuleScalarFieldEnum,
  CataloguePermissionScalarFieldEnum: () => CataloguePermissionScalarFieldEnum,
  CostCentreScalarFieldEnum: () => CostCentreScalarFieldEnum,
  CountryPackScalarFieldEnum: () => CountryPackScalarFieldEnum,
  CredentialScalarFieldEnum: () => CredentialScalarFieldEnum,
  CustomerProfileScalarFieldEnum: () => CustomerProfileScalarFieldEnum,
  DbNull: () => DbNull2,
  Decimal: () => Decimal2,
  DepartmentScalarFieldEnum: () => DepartmentScalarFieldEnum,
  DocumentCounterScalarFieldEnum: () => DocumentCounterScalarFieldEnum,
  EmailChangeScalarFieldEnum: () => EmailChangeScalarFieldEnum,
  EntitlementChangeSetScalarFieldEnum: () => EntitlementChangeSetScalarFieldEnum,
  FeatureFlagScalarFieldEnum: () => FeatureFlagScalarFieldEnum,
  IndustryTemplateScalarFieldEnum: () => IndustryTemplateScalarFieldEnum,
  InvitationScalarFieldEnum: () => InvitationScalarFieldEnum,
  ItemAlternativeScalarFieldEnum: () => ItemAlternativeScalarFieldEnum,
  ItemBarcodeScalarFieldEnum: () => ItemBarcodeScalarFieldEnum,
  ItemCategoryScalarFieldEnum: () => ItemCategoryScalarFieldEnum,
  ItemScalarFieldEnum: () => ItemScalarFieldEnum,
  ItemUnitScalarFieldEnum: () => ItemUnitScalarFieldEnum,
  ItemWarehouseScalarFieldEnum: () => ItemWarehouseScalarFieldEnum,
  JsonNull: () => JsonNull2,
  JsonNullValueFilter: () => JsonNullValueFilter,
  JsonNullValueInput: () => JsonNullValueInput,
  LegalEntityScalarFieldEnum: () => LegalEntityScalarFieldEnum,
  LoginAttemptScalarFieldEnum: () => LoginAttemptScalarFieldEnum,
  MembershipExceptionScalarFieldEnum: () => MembershipExceptionScalarFieldEnum,
  MembershipRoleScalarFieldEnum: () => MembershipRoleScalarFieldEnum,
  MembershipScalarFieldEnum: () => MembershipScalarFieldEnum,
  MfaFactorScalarFieldEnum: () => MfaFactorScalarFieldEnum,
  ModelName: () => ModelName,
  NullTypes: () => NullTypes2,
  NullableJsonNullValueInput: () => NullableJsonNullValueInput,
  NullsOrder: () => NullsOrder,
  OutboxEventScalarFieldEnum: () => OutboxEventScalarFieldEnum,
  PartyAddressScalarFieldEnum: () => PartyAddressScalarFieldEnum,
  PartyContactScalarFieldEnum: () => PartyContactScalarFieldEnum,
  PartyRoleScalarFieldEnum: () => PartyRoleScalarFieldEnum,
  PartyScalarFieldEnum: () => PartyScalarFieldEnum,
  PasswordResetScalarFieldEnum: () => PasswordResetScalarFieldEnum,
  PlanScalarFieldEnum: () => PlanScalarFieldEnum,
  PlatformAuditLogScalarFieldEnum: () => PlatformAuditLogScalarFieldEnum,
  PositionScalarFieldEnum: () => PositionScalarFieldEnum,
  PriceListItemScalarFieldEnum: () => PriceListItemScalarFieldEnum,
  PriceListScalarFieldEnum: () => PriceListScalarFieldEnum,
  PrismaClientInitializationError: () => PrismaClientInitializationError2,
  PrismaClientKnownRequestError: () => PrismaClientKnownRequestError2,
  PrismaClientRustPanicError: () => PrismaClientRustPanicError2,
  PrismaClientUnknownRequestError: () => PrismaClientUnknownRequestError2,
  PrismaClientValidationError: () => PrismaClientValidationError2,
  ProcessedEventScalarFieldEnum: () => ProcessedEventScalarFieldEnum,
  QueryMode: () => QueryMode,
  RecoveryCodeScalarFieldEnum: () => RecoveryCodeScalarFieldEnum,
  RefreshTokenScalarFieldEnum: () => RefreshTokenScalarFieldEnum,
  RoleGrantScalarFieldEnum: () => RoleGrantScalarFieldEnum,
  RoleScalarFieldEnum: () => RoleScalarFieldEnum,
  SessionScalarFieldEnum: () => SessionScalarFieldEnum,
  SettingScalarFieldEnum: () => SettingScalarFieldEnum,
  SortOrder: () => SortOrder,
  SpecialPriceScalarFieldEnum: () => SpecialPriceScalarFieldEnum,
  Sql: () => Sql2,
  StaffApprovalScalarFieldEnum: () => StaffApprovalScalarFieldEnum,
  StaffCredentialScalarFieldEnum: () => StaffCredentialScalarFieldEnum,
  StaffLoginAttemptScalarFieldEnum: () => StaffLoginAttemptScalarFieldEnum,
  StaffMfaFactorScalarFieldEnum: () => StaffMfaFactorScalarFieldEnum,
  StaffRecoveryCodeScalarFieldEnum: () => StaffRecoveryCodeScalarFieldEnum,
  StaffRefreshTokenScalarFieldEnum: () => StaffRefreshTokenScalarFieldEnum,
  StaffRoleAssignmentScalarFieldEnum: () => StaffRoleAssignmentScalarFieldEnum,
  StaffRoleScalarFieldEnum: () => StaffRoleScalarFieldEnum,
  StaffSessionScalarFieldEnum: () => StaffSessionScalarFieldEnum,
  StaffSetupTokenScalarFieldEnum: () => StaffSetupTokenScalarFieldEnum,
  StaffUserScalarFieldEnum: () => StaffUserScalarFieldEnum,
  StockBalanceScalarFieldEnum: () => StockBalanceScalarFieldEnum,
  StockDocumentLineScalarFieldEnum: () => StockDocumentLineScalarFieldEnum,
  StockDocumentScalarFieldEnum: () => StockDocumentScalarFieldEnum,
  StockMoveScalarFieldEnum: () => StockMoveScalarFieldEnum,
  SupplierCatalogNumberScalarFieldEnum: () => SupplierCatalogNumberScalarFieldEnum,
  SupplierProfileScalarFieldEnum: () => SupplierProfileScalarFieldEnum,
  TeamMemberScalarFieldEnum: () => TeamMemberScalarFieldEnum,
  TeamScalarFieldEnum: () => TeamScalarFieldEnum,
  TenantDomainScalarFieldEnum: () => TenantDomainScalarFieldEnum,
  TenantEntitlementScalarFieldEnum: () => TenantEntitlementScalarFieldEnum,
  TenantLimitScalarFieldEnum: () => TenantLimitScalarFieldEnum,
  TenantModuleStateScalarFieldEnum: () => TenantModuleStateScalarFieldEnum,
  TenantScalarFieldEnum: () => TenantScalarFieldEnum,
  TransactionIsolationLevel: () => TransactionIsolationLevel,
  UnitScalarFieldEnum: () => UnitScalarFieldEnum,
  UserScalarFieldEnum: () => UserScalarFieldEnum,
  WarehouseScalarFieldEnum: () => WarehouseScalarFieldEnum,
  defineExtension: () => defineExtension,
  empty: () => empty2,
  getExtensionContext: () => getExtensionContext,
  join: () => join2,
  prismaVersion: () => prismaVersion,
  raw: () => raw2,
  sql: () => sql
});
var runtime2 = __toESM(require("@prisma/client/runtime/client"), 1);
var PrismaClientKnownRequestError2 = runtime2.PrismaClientKnownRequestError;
var PrismaClientUnknownRequestError2 = runtime2.PrismaClientUnknownRequestError;
var PrismaClientRustPanicError2 = runtime2.PrismaClientRustPanicError;
var PrismaClientInitializationError2 = runtime2.PrismaClientInitializationError;
var PrismaClientValidationError2 = runtime2.PrismaClientValidationError;
var sql = runtime2.sqltag;
var empty2 = runtime2.empty;
var join2 = runtime2.join;
var raw2 = runtime2.raw;
var Sql2 = runtime2.Sql;
var Decimal2 = runtime2.Decimal;
var getExtensionContext = runtime2.Extensions.getExtensionContext;
var prismaVersion = {
  client: "7.10.1",
  engine: "d1b3f377ca835d73fd50954a5e22128b9ebdd6b8"
};
var NullTypes2 = {
  DbNull: runtime2.NullTypes.DbNull,
  JsonNull: runtime2.NullTypes.JsonNull,
  AnyNull: runtime2.NullTypes.AnyNull
};
var DbNull2 = runtime2.DbNull;
var JsonNull2 = runtime2.JsonNull;
var AnyNull2 = runtime2.AnyNull;
var ModelName = {
  Tenant: "Tenant",
  TenantDomain: "TenantDomain",
  CatalogueModule: "CatalogueModule",
  CatalogueFeature: "CatalogueFeature",
  CataloguePermission: "CataloguePermission",
  Plan: "Plan",
  Addon: "Addon",
  IndustryTemplate: "IndustryTemplate",
  CountryPack: "CountryPack",
  StaffApproval: "StaffApproval",
  TenantEntitlement: "TenantEntitlement",
  TenantLimit: "TenantLimit",
  EntitlementChangeSet: "EntitlementChangeSet",
  StaffUser: "StaffUser",
  StaffRole: "StaffRole",
  StaffRoleAssignment: "StaffRoleAssignment",
  PlatformAuditLog: "PlatformAuditLog",
  StaffCredential: "StaffCredential",
  StaffMfaFactor: "StaffMfaFactor",
  StaffRecoveryCode: "StaffRecoveryCode",
  StaffSession: "StaffSession",
  StaffRefreshToken: "StaffRefreshToken",
  StaffSetupToken: "StaffSetupToken",
  StaffLoginAttempt: "StaffLoginAttempt",
  FeatureFlag: "FeatureFlag",
  User: "User",
  Credential: "Credential",
  MfaFactor: "MfaFactor",
  RecoveryCode: "RecoveryCode",
  Session: "Session",
  RefreshToken: "RefreshToken",
  Invitation: "Invitation",
  PasswordReset: "PasswordReset",
  EmailChange: "EmailChange",
  LoginAttempt: "LoginAttempt",
  Membership: "Membership",
  Role: "Role",
  RoleGrant: "RoleGrant",
  MembershipRole: "MembershipRole",
  MembershipException: "MembershipException",
  LegalEntity: "LegalEntity",
  Branch: "Branch",
  Department: "Department",
  Team: "Team",
  TeamMember: "TeamMember",
  Position: "Position",
  Setting: "Setting",
  AuditLog: "AuditLog",
  OutboxEvent: "OutboxEvent",
  ProcessedEvent: "ProcessedEvent",
  Party: "Party",
  PartyRole: "PartyRole",
  PartyContact: "PartyContact",
  PartyAddress: "PartyAddress",
  CustomerProfile: "CustomerProfile",
  SupplierProfile: "SupplierProfile",
  CostCentre: "CostCentre",
  BudgetHead: "BudgetHead",
  BudgetProposal: "BudgetProposal",
  BudgetProposalLine: "BudgetProposalLine",
  AnnualBudget: "AnnualBudget",
  AnnualBudgetLine: "AnnualBudgetLine",
  BudgetDistributionMethod: "BudgetDistributionMethod",
  BudgetScenario: "BudgetScenario",
  BudgetScenarioLine: "BudgetScenarioLine",
  PriceList: "PriceList",
  PriceListItem: "PriceListItem",
  SpecialPrice: "SpecialPrice",
  Unit: "Unit",
  ItemCategory: "ItemCategory",
  Item: "Item",
  ItemUnit: "ItemUnit",
  ItemBarcode: "ItemBarcode",
  ItemWarehouse: "ItemWarehouse",
  ItemAlternative: "ItemAlternative",
  SupplierCatalogNumber: "SupplierCatalogNumber",
  Warehouse: "Warehouse",
  StockDocument: "StockDocument",
  StockDocumentLine: "StockDocumentLine",
  DocumentCounter: "DocumentCounter",
  StockMove: "StockMove",
  StockBalance: "StockBalance",
  TenantModuleState: "TenantModuleState"
};
var TransactionIsolationLevel = runtime2.makeStrictEnum({
  ReadUncommitted: "ReadUncommitted",
  ReadCommitted: "ReadCommitted",
  RepeatableRead: "RepeatableRead",
  Serializable: "Serializable"
});
var TenantScalarFieldEnum = {
  id: "id",
  code: "code",
  slug: "slug",
  displayName: "displayName",
  legalName: "legalName",
  country: "country",
  baseCurrency: "baseCurrency",
  timezone: "timezone",
  locale: "locale",
  industryKey: "industryKey",
  templateKey: "templateKey",
  templateVersion: "templateVersion",
  status: "status",
  isolationModel: "isolationModel",
  region: "region",
  databaseRef: "databaseRef",
  ownerUserId: "ownerUserId",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  activatedAt: "activatedAt",
  suspendedAt: "suspendedAt",
  terminatedAt: "terminatedAt",
  version: "version",
  entitlementsVersion: "entitlementsVersion"
};
var TenantDomainScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  domain: "domain",
  kind: "kind",
  verifiedAt: "verifiedAt",
  certificateStatus: "certificateStatus",
  retiredAt: "retiredAt",
  redirectsUntil: "redirectsUntil",
  reusableAfter: "reusableAfter",
  createdAt: "createdAt"
};
var CatalogueModuleScalarFieldEnum = {
  key: "key",
  name: "name",
  category: "category",
  groupName: "groupName",
  status: "status",
  sortOrder: "sortOrder",
  removedAt: "removedAt",
  syncedAt: "syncedAt",
  displayName: "displayName",
  description: "description",
  icon: "icon",
  displayOrder: "displayOrder",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy"
};
var CatalogueFeatureScalarFieldEnum = {
  key: "key",
  moduleKey: "moduleKey",
  name: "name",
  release: "release",
  status: "status",
  alwaysOn: "alwaysOn",
  requires: "requires",
  requiresAnyOf: "requiresAnyOf",
  recommends: "recommends",
  conflicts: "conflicts",
  limits: "limits",
  scopes: "scopes",
  menu: "menu",
  sortOrder: "sortOrder",
  removedAt: "removedAt",
  syncedAt: "syncedAt",
  displayName: "displayName",
  description: "description",
  icon: "icon",
  displayOrder: "displayOrder",
  countries: "countries",
  statusOverride: "statusOverride",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy"
};
var CataloguePermissionScalarFieldEnum = {
  key: "key",
  moduleKey: "moduleKey",
  resource: "resource",
  action: "action",
  featureKeys: "featureKeys",
  sensitive: "sensitive",
  removedAt: "removedAt",
  syncedAt: "syncedAt"
};
var PlanScalarFieldEnum = {
  key: "key",
  name: "name",
  tier: "tier",
  limits: "limits",
  featureKeys: "featureKeys",
  prices: "prices",
  visibility: "visibility",
  effectiveFrom: "effectiveFrom",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  archivedAt: "archivedAt",
  version: "version"
};
var AddonScalarFieldEnum = {
  key: "key",
  name: "name",
  limits: "limits",
  featureKeys: "featureKeys",
  prices: "prices",
  visibility: "visibility",
  effectiveFrom: "effectiveFrom",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  archivedAt: "archivedAt",
  version: "version"
};
var IndustryTemplateScalarFieldEnum = {
  key: "key",
  version: "version",
  status: "status",
  definition: "definition",
  publishedAt: "publishedAt",
  publishedBy: "publishedBy",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  revision: "revision"
};
var CountryPackScalarFieldEnum = {
  country: "country",
  version: "version",
  status: "status",
  effectiveFrom: "effectiveFrom",
  data: "data",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  publishedAt: "publishedAt",
  publishedBy: "publishedBy",
  revision: "revision"
};
var StaffApprovalScalarFieldEnum = {
  id: "id",
  action: "action",
  targetType: "targetType",
  targetId: "targetId",
  payload: "payload",
  reason: "reason",
  status: "status",
  requestedBy: "requestedBy",
  requestedAt: "requestedAt",
  expiresAt: "expiresAt",
  decidedBy: "decidedBy",
  decidedAt: "decidedAt",
  decisionNote: "decisionNote",
  executedAt: "executedAt",
  result: "result"
};
var TenantEntitlementScalarFieldEnum = {
  tenantId: "tenantId",
  featureKey: "featureKey",
  state: "state",
  source: "source",
  limits: "limits",
  validFrom: "validFrom",
  validTo: "validTo",
  reason: "reason",
  changedBy: "changedBy",
  changedAt: "changedAt"
};
var TenantLimitScalarFieldEnum = {
  tenantId: "tenantId",
  limitKey: "limitKey",
  value: "value",
  source: "source",
  validTo: "validTo",
  reason: "reason",
  changedBy: "changedBy",
  changedAt: "changedAt"
};
var EntitlementChangeSetScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  items: "items",
  mode: "mode",
  effectiveAt: "effectiveAt",
  reason: "reason",
  requestedBy: "requestedBy",
  approvedBy: "approvedBy",
  appliedAt: "appliedAt",
  createdAt: "createdAt"
};
var StaffUserScalarFieldEnum = {
  id: "id",
  email: "email",
  emailNormalized: "emailNormalized",
  name: "name",
  status: "status",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  lastSignInAt: "lastSignInAt",
  version: "version"
};
var StaffRoleScalarFieldEnum = {
  key: "key",
  name: "name",
  description: "description"
};
var StaffRoleAssignmentScalarFieldEnum = {
  staffUserId: "staffUserId",
  roleKey: "roleKey",
  assignedBy: "assignedBy",
  assignedAt: "assignedAt"
};
var PlatformAuditLogScalarFieldEnum = {
  seq: "seq",
  id: "id",
  at: "at",
  actorStaffId: "actorStaffId",
  action: "action",
  targetTenantId: "targetTenantId",
  targetType: "targetType",
  targetId: "targetId",
  before: "before",
  after: "after",
  reason: "reason",
  correlationId: "correlationId",
  result: "result",
  prevHash: "prevHash",
  hash: "hash"
};
var StaffCredentialScalarFieldEnum = {
  id: "id",
  userId: "userId",
  kind: "kind",
  hash: "hash",
  algorithm: "algorithm",
  params: "params",
  singleFactorOk: "singleFactorOk",
  changedAt: "changedAt"
};
var StaffMfaFactorScalarFieldEnum = {
  id: "id",
  userId: "userId",
  kind: "kind",
  secret: "secret",
  publicKey: "publicKey",
  label: "label",
  createdAt: "createdAt",
  lastUsedAt: "lastUsedAt",
  confirmedAt: "confirmedAt",
  lastUsedStep: "lastUsedStep",
  disabledAt: "disabledAt"
};
var StaffRecoveryCodeScalarFieldEnum = {
  id: "id",
  userId: "userId",
  codeHash: "codeHash",
  createdAt: "createdAt",
  usedAt: "usedAt"
};
var StaffSessionScalarFieldEnum = {
  id: "id",
  userId: "userId",
  client: "client",
  ip: "ip",
  userAgent: "userAgent",
  deviceHash: "deviceHash",
  amr: "amr",
  mfaVerifiedAt: "mfaVerifiedAt",
  createdAt: "createdAt",
  lastSeenAt: "lastSeenAt",
  expiresAt: "expiresAt",
  revokedAt: "revokedAt",
  revokeReason: "revokeReason"
};
var StaffRefreshTokenScalarFieldEnum = {
  id: "id",
  sessionId: "sessionId",
  familyId: "familyId",
  tokenHash: "tokenHash",
  issuedAt: "issuedAt",
  expiresAt: "expiresAt",
  usedAt: "usedAt",
  revokedAt: "revokedAt"
};
var StaffSetupTokenScalarFieldEnum = {
  id: "id",
  userId: "userId",
  kind: "kind",
  tokenHash: "tokenHash",
  expiresAt: "expiresAt",
  usedAt: "usedAt",
  createdAt: "createdAt"
};
var StaffLoginAttemptScalarFieldEnum = {
  id: "id",
  emailNormalized: "emailNormalized",
  ip: "ip",
  at: "at",
  success: "success",
  reason: "reason"
};
var FeatureFlagScalarFieldEnum = {
  key: "key",
  description: "description",
  enabled: "enabled",
  rules: "rules",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy"
};
var UserScalarFieldEnum = {
  id: "id",
  email: "email",
  emailNormalized: "emailNormalized",
  accountKind: "accountKind",
  name: "name",
  locale: "locale",
  status: "status",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  lastSignInAt: "lastSignInAt",
  version: "version"
};
var CredentialScalarFieldEnum = {
  id: "id",
  userId: "userId",
  kind: "kind",
  hash: "hash",
  algorithm: "algorithm",
  params: "params",
  singleFactorOk: "singleFactorOk",
  changedAt: "changedAt"
};
var MfaFactorScalarFieldEnum = {
  id: "id",
  userId: "userId",
  kind: "kind",
  secret: "secret",
  publicKey: "publicKey",
  label: "label",
  createdAt: "createdAt",
  lastUsedAt: "lastUsedAt",
  confirmedAt: "confirmedAt",
  lastUsedStep: "lastUsedStep",
  disabledAt: "disabledAt"
};
var RecoveryCodeScalarFieldEnum = {
  id: "id",
  userId: "userId",
  codeHash: "codeHash",
  createdAt: "createdAt",
  usedAt: "usedAt"
};
var SessionScalarFieldEnum = {
  id: "id",
  userId: "userId",
  audience: "audience",
  membershipId: "membershipId",
  deviceLabel: "deviceLabel",
  client: "client",
  ip: "ip",
  userAgent: "userAgent",
  deviceHash: "deviceHash",
  amr: "amr",
  mfaVerifiedAt: "mfaVerifiedAt",
  createdAt: "createdAt",
  lastSeenAt: "lastSeenAt",
  expiresAt: "expiresAt",
  revokedAt: "revokedAt",
  revokeReason: "revokeReason"
};
var RefreshTokenScalarFieldEnum = {
  id: "id",
  sessionId: "sessionId",
  familyId: "familyId",
  tokenHash: "tokenHash",
  issuedAt: "issuedAt",
  expiresAt: "expiresAt",
  usedAt: "usedAt",
  revokedAt: "revokedAt"
};
var InvitationScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  membershipId: "membershipId",
  email: "email",
  kind: "kind",
  tokenHash: "tokenHash",
  expiresAt: "expiresAt",
  sentCount: "sentCount",
  acceptedAt: "acceptedAt",
  revokedAt: "revokedAt",
  createdAt: "createdAt",
  createdBy: "createdBy"
};
var PasswordResetScalarFieldEnum = {
  id: "id",
  userId: "userId",
  kind: "kind",
  tokenHash: "tokenHash",
  expiresAt: "expiresAt",
  usedAt: "usedAt",
  createdAt: "createdAt"
};
var EmailChangeScalarFieldEnum = {
  id: "id",
  userId: "userId",
  newEmail: "newEmail",
  newEmailNormalized: "newEmailNormalized",
  tokenHash: "tokenHash",
  expiresAt: "expiresAt",
  usedAt: "usedAt",
  createdAt: "createdAt"
};
var LoginAttemptScalarFieldEnum = {
  id: "id",
  emailNormalized: "emailNormalized",
  ip: "ip",
  at: "at",
  success: "success",
  reason: "reason"
};
var MembershipScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  userId: "userId",
  kind: "kind",
  displayName: "displayName",
  status: "status",
  primaryBranchId: "primaryBranchId",
  departmentId: "departmentId",
  employeeId: "employeeId",
  startsOn: "startsOn",
  endsOn: "endsOn",
  permissionsVersion: "permissionsVersion",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var RoleScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  key: "key",
  name: "name",
  description: "description",
  origin: "origin",
  templateKey: "templateKey",
  isCustomised: "isCustomised",
  isProtected: "isProtected",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var RoleGrantScalarFieldEnum = {
  tenantId: "tenantId",
  roleId: "roleId",
  permissionKey: "permissionKey",
  scopeType: "scopeType",
  thresholds: "thresholds",
  createdAt: "createdAt",
  createdBy: "createdBy"
};
var MembershipRoleScalarFieldEnum = {
  tenantId: "tenantId",
  membershipId: "membershipId",
  roleId: "roleId",
  scopeValues: "scopeValues",
  createdAt: "createdAt",
  createdBy: "createdBy"
};
var MembershipExceptionScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  membershipId: "membershipId",
  permissionKey: "permissionKey",
  effect: "effect",
  scopeType: "scopeType",
  scopeValues: "scopeValues",
  expiresAt: "expiresAt",
  reason: "reason",
  createdAt: "createdAt",
  createdBy: "createdBy"
};
var LegalEntityScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  legalName: "legalName",
  taxIds: "taxIds",
  baseCurrency: "baseCurrency",
  fiscalYearStartMonth: "fiscalYearStartMonth",
  address: "address",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var BranchScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  legalEntityId: "legalEntityId",
  name: "name",
  code: "code",
  type: "type",
  address: "address",
  phone: "phone",
  timeZone: "timeZone",
  status: "status",
  managerMembershipId: "managerMembershipId",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var DepartmentScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  name: "name",
  code: "code",
  parentId: "parentId",
  headMembershipId: "headMembershipId",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var TeamScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  name: "name",
  leadMembershipId: "leadMembershipId",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var TeamMemberScalarFieldEnum = {
  tenantId: "tenantId",
  teamId: "teamId",
  membershipId: "membershipId",
  createdAt: "createdAt"
};
var PositionScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  title: "title",
  grade: "grade",
  departmentId: "departmentId",
  reportsToPositionId: "reportsToPositionId",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var SettingScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  scopeType: "scopeType",
  scopeId: "scopeId",
  moduleKey: "moduleKey",
  key: "key",
  value: "value",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var AuditLogScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  at: "at",
  actorMembershipId: "actorMembershipId",
  actorStaffId: "actorStaffId",
  supportGrantId: "supportGrantId",
  action: "action",
  recordType: "recordType",
  recordId: "recordId",
  before: "before",
  after: "after",
  ip: "ip",
  deviceId: "deviceId",
  correlationId: "correlationId"
};
var OutboxEventScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  type: "type",
  aggregateType: "aggregateType",
  aggregateId: "aggregateId",
  payload: "payload",
  occurredAt: "occurredAt",
  dispatchedAt: "dispatchedAt",
  attempts: "attempts",
  lastError: "lastError"
};
var ProcessedEventScalarFieldEnum = {
  tenantId: "tenantId",
  consumer: "consumer",
  eventId: "eventId",
  processedAt: "processedAt"
};
var PartyScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  code: "code",
  kind: "kind",
  name: "name",
  otherName: "otherName",
  status: "status",
  nationalIdEncrypted: "nationalIdEncrypted",
  nationalIdHash: "nationalIdHash",
  ntn: "ntn",
  strn: "strn",
  email: "email",
  phone: "phone",
  mobile: "mobile",
  whatsapp: "whatsapp",
  phoneKeys: "phoneKeys",
  website: "website",
  tags: "tags",
  ownerMembershipId: "ownerMembershipId",
  notes: "notes",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var PartyRoleScalarFieldEnum = {
  tenantId: "tenantId",
  partyId: "partyId",
  role: "role",
  createdAt: "createdAt",
  createdBy: "createdBy"
};
var PartyContactScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  partyId: "partyId",
  name: "name",
  position: "position",
  email: "email",
  phone: "phone",
  mobile: "mobile",
  isPrimary: "isPrimary",
  notes: "notes",
  sortOrder: "sortOrder",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var PartyAddressScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  partyId: "partyId",
  kind: "kind",
  label: "label",
  line1: "line1",
  line2: "line2",
  city: "city",
  region: "region",
  postalCode: "postalCode",
  country: "country",
  isDefault: "isDefault",
  sortOrder: "sortOrder",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var CustomerProfileScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  partyId: "partyId",
  customerGroup: "customerGroup",
  currency: "currency",
  paymentTermsDays: "paymentTermsDays",
  creditLimit: "creditLimit",
  creditHold: "creditHold",
  discountPct: "discountPct",
  salesRepMembershipId: "salesRepMembershipId",
  priceListId: "priceListId",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var SupplierProfileScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  partyId: "partyId",
  supplierGroup: "supplierGroup",
  currency: "currency",
  paymentTermsDays: "paymentTermsDays",
  leadTimeDays: "leadTimeDays",
  rating: "rating",
  withholdingProfile: "withholdingProfile",
  bankName: "bankName",
  bankAccountTitle: "bankAccountTitle",
  bankAccountEncrypted: "bankAccountEncrypted",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var CostCentreScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  code: "code",
  name: "name",
  departmentId: "departmentId",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var BudgetHeadScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  code: "code",
  name: "name",
  kind: "kind",
  description: "description",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var BudgetProposalScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  fiscalYear: "fiscalYear",
  departmentId: "departmentId",
  title: "title",
  notes: "notes",
  status: "status",
  total: "total",
  submittedAt: "submittedAt",
  submittedBy: "submittedBy",
  decidedAt: "decidedAt",
  decidedBy: "decidedBy",
  decisionRemark: "decisionRemark",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var BudgetProposalLineScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  proposalId: "proposalId",
  budgetHeadId: "budgetHeadId",
  costCentreId: "costCentreId",
  amount: "amount",
  justification: "justification",
  sortOrder: "sortOrder",
  createdAt: "createdAt"
};
var AnnualBudgetScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  fiscalYear: "fiscalYear",
  title: "title",
  notes: "notes",
  status: "status",
  total: "total",
  submittedAt: "submittedAt",
  submittedBy: "submittedBy",
  approvedAt: "approvedAt",
  approvedBy: "approvedBy",
  remark: "remark",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var AnnualBudgetLineScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  annualBudgetId: "annualBudgetId",
  proposalId: "proposalId",
  departmentId: "departmentId",
  budgetHeadId: "budgetHeadId",
  amount: "amount"
};
var BudgetDistributionMethodScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  code: "code",
  name: "name",
  ratios: "ratios",
  description: "description",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var BudgetScenarioScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  code: "code",
  name: "name",
  fiscalYear: "fiscalYear",
  basedOnId: "basedOnId",
  ratio: "ratio",
  isMain: "isMain",
  notes: "notes",
  total: "total",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var BudgetScenarioLineScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  scenarioId: "scenarioId",
  budgetHeadId: "budgetHeadId",
  departmentId: "departmentId",
  costCentreId: "costCentreId",
  distributionMethodId: "distributionMethodId",
  amount: "amount",
  months: "months",
  notes: "notes",
  sortOrder: "sortOrder"
};
var PriceListScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  code: "code",
  name: "name",
  currency: "currency",
  basePriceListId: "basePriceListId",
  factor: "factor",
  rounding: "rounding",
  pricesIncludeTax: "pricesIncludeTax",
  isDefault: "isDefault",
  validFrom: "validFrom",
  validTo: "validTo",
  description: "description",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var PriceListItemScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  priceListId: "priceListId",
  itemId: "itemId",
  unitId: "unitId",
  minQuantity: "minQuantity",
  price: "price",
  validFrom: "validFrom",
  validTo: "validTo"
};
var SpecialPriceScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  partyId: "partyId",
  itemId: "itemId",
  unitId: "unitId",
  minQuantity: "minQuantity",
  price: "price",
  discountPct: "discountPct",
  validFrom: "validFrom",
  validTo: "validTo"
};
var UnitScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  code: "code",
  name: "name",
  decimals: "decimals",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var ItemCategoryScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  code: "code",
  name: "name",
  parentId: "parentId",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var ItemScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  code: "code",
  name: "name",
  type: "type",
  categoryId: "categoryId",
  unitId: "unitId",
  otherName: "otherName",
  status: "status",
  manufacturer: "manufacturer",
  purchaseUnitId: "purchaseUnitId",
  salesUnitId: "salesUnitId",
  preferredSupplierId: "preferredSupplierId",
  purchasePrice: "purchasePrice",
  salesPrice: "salesPrice",
  weightKg: "weightKg",
  description: "description",
  reorderLevel: "reorderLevel",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var ItemUnitScalarFieldEnum = {
  tenantId: "tenantId",
  itemId: "itemId",
  unitId: "unitId",
  factor: "factor"
};
var ItemBarcodeScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  itemId: "itemId",
  barcode: "barcode",
  unitId: "unitId"
};
var ItemWarehouseScalarFieldEnum = {
  tenantId: "tenantId",
  itemId: "itemId",
  warehouseId: "warehouseId",
  minQty: "minQty",
  maxQty: "maxQty",
  reorderPoint: "reorderPoint"
};
var ItemAlternativeScalarFieldEnum = {
  tenantId: "tenantId",
  itemId: "itemId",
  alternativeId: "alternativeId",
  matchPct: "matchPct",
  remarks: "remarks"
};
var SupplierCatalogNumberScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  supplierId: "supplierId",
  itemId: "itemId",
  catalogNumber: "catalogNumber",
  description: "description"
};
var WarehouseScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  code: "code",
  name: "name",
  type: "type",
  branchId: "branchId",
  archivedAt: "archivedAt",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var StockDocumentScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  kind: "kind",
  number: "number",
  status: "status",
  warehouseId: "warehouseId",
  toWarehouseId: "toWarehouseId",
  reason: "reason",
  countScope: "countScope",
  blind: "blind",
  reference: "reference",
  note: "note",
  value: "value",
  decisionRemark: "decisionRemark",
  submittedAt: "submittedAt",
  submittedBy: "submittedBy",
  approvedAt: "approvedAt",
  approvedBy: "approvedBy",
  dispatchedAt: "dispatchedAt",
  dispatchedBy: "dispatchedBy",
  receivedAt: "receivedAt",
  receivedBy: "receivedBy",
  postedAt: "postedAt",
  postedBy: "postedBy",
  createdAt: "createdAt",
  createdBy: "createdBy",
  updatedAt: "updatedAt",
  updatedBy: "updatedBy",
  version: "version"
};
var StockDocumentLineScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  documentId: "documentId",
  itemId: "itemId",
  unitId: "unitId",
  factor: "factor",
  quantity: "quantity",
  baseQuantity: "baseQuantity",
  unitCost: "unitCost",
  receivedQuantity: "receivedQuantity",
  expectedQuantity: "expectedQuantity",
  countedQuantity: "countedQuantity",
  note: "note",
  sortOrder: "sortOrder"
};
var DocumentCounterScalarFieldEnum = {
  tenantId: "tenantId",
  series: "series",
  last: "last"
};
var StockMoveScalarFieldEnum = {
  id: "id",
  tenantId: "tenantId",
  documentId: "documentId",
  kind: "kind",
  itemId: "itemId",
  warehouseId: "warehouseId",
  quantity: "quantity",
  unitCost: "unitCost",
  reference: "reference",
  note: "note",
  movedAt: "movedAt",
  createdBy: "createdBy"
};
var StockBalanceScalarFieldEnum = {
  tenantId: "tenantId",
  itemId: "itemId",
  warehouseId: "warehouseId",
  quantity: "quantity",
  averageCost: "averageCost",
  updatedAt: "updatedAt"
};
var TenantModuleStateScalarFieldEnum = {
  tenantId: "tenantId",
  moduleKey: "moduleKey",
  status: "status",
  version: "version",
  lastRunAt: "lastRunAt",
  error: "error"
};
var SortOrder = {
  asc: "asc",
  desc: "desc"
};
var JsonNullValueInput = {
  JsonNull: JsonNull2
};
var NullableJsonNullValueInput = {
  DbNull: DbNull2,
  JsonNull: JsonNull2
};
var QueryMode = {
  default: "default",
  insensitive: "insensitive"
};
var NullsOrder = {
  first: "first",
  last: "last"
};
var JsonNullValueFilter = {
  DbNull: DbNull2,
  JsonNull: JsonNull2,
  AnyNull: AnyNull2
};
var defineExtension = runtime2.Extensions.defineExtension;

// src/generated/prisma/enums.ts
var enums_exports = {};

// src/generated/prisma/client.ts
globalThis["__dirname"] = path.dirname((0, import_node_url.fileURLToPath)(importMetaUrl));
var PrismaClient = getPrismaClientClass();

// src/client.ts
var import_adapter_pg = require("@prisma/adapter-pg");

// src/local-only.ts
var LOCAL_HOSTS = /* @__PURE__ */ new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
var GUARDED_URLS = [
  "DATABASE_URL",
  "DIRECT_URL",
  "OPS_DATABASE_URL",
  "AUTH_DATABASE_URL",
  "PLATFORM_DATABASE_URL",
  "REDIS_URL"
];
function isLocalOnly(env) {
  if (env.NODE_ENV?.trim() === "production") return false;
  return env.LOCAL_ONLY?.trim() !== "0";
}
function hostOf(url) {
  try {
    return new URL(url).hostname || void 0;
  } catch {
    return void 0;
  }
}
function nonLocalUrls(env) {
  const found = [];
  for (const name of GUARDED_URLS) {
    const value = env[name]?.trim();
    if (!value) continue;
    const host = hostOf(value);
    if (!host || !LOCAL_HOSTS.has(host)) found.push({ name, host: host ?? "not a valid URL" });
  }
  return found;
}
function assertLocalOnly(env, what) {
  if (!isLocalOnly(env)) return;
  const found = nonLocalUrls(env);
  if (found.length === 0) return;
  const list = found.map(({ name, host }) => `${name} points at "${host}"`).join(", ");
  throw new Error(
    `LOCAL_ONLY is on, so ${what} refuses to run: ${list}. Only localhost, 127.0.0.1 and ::1 are allowed (docs/adr/0007-local-only-until-go-live.md).`
  );
}

// src/waking-pool.ts
var import_pg = __toESM(require("pg"), 1);
var WAKING_CODES = /* @__PURE__ */ new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "EHOSTUNREACH",
  "EAI_AGAIN",
  "57P03"
  // cannot_connect_now: the database system is starting up
]);
function isDatabaseWaking(error) {
  if (!error || typeof error !== "object") return false;
  const e = error;
  if (typeof e.code === "string" && WAKING_CODES.has(e.code)) return true;
  if (Array.isArray(e.errors)) return e.errors.some(isDatabaseWaking);
  return typeof e.message === "string" && /timeout expired|Connection terminated unexpectedly/i.test(e.message);
}
var WakingPool = class extends import_pg.default.Pool {
  constructor(config2, patienceMs = 6e4, retryEveryMs = 1e3) {
    super(config2);
    this.patienceMs = patienceMs;
    this.retryEveryMs = retryEveryMs;
  }
  patienceMs;
  retryEveryMs;
  connect(callback) {
    const connected = this.connectWhenAwake();
    if (!callback) return connected;
    connected.then(
      (client) => callback(void 0, client, (release) => client.release(release)),
      (error) => callback(error, void 0, () => void 0)
    );
  }
  async connectWhenAwake() {
    const deadline = Date.now() + this.patienceMs;
    for (; ; ) {
      try {
        return await super.connect();
      } catch (error) {
        if (!isDatabaseWaking(error) || Date.now() + this.retryEveryMs > deadline) throw error;
        await new Promise((resolve) => setTimeout(resolve, this.retryEveryMs));
      }
    }
  }
};

// src/client.ts
function createPrismaClient(url, options = {}) {
  const connection = new URL(url);
  connection.searchParams.delete("schema");
  const local = LOCAL_HOSTS.has(hostOf(url) ?? "");
  const adapter = new import_adapter_pg.PrismaPg(
    // Waits while a sleeping database wakes, instead of failing the request (waking-pool.ts).
    new WakingPool({
      connectionString: connection.toString(),
      max: options.max ?? 10,
      // Hosted databases use TLS with full certificate checks; DATABASE_CA_CERT adds the
      // provider's CA when Node does not know it (PEM, line breaks may be written as \n).
      ssl: local ? false : { ca: process.env.DATABASE_CA_CERT?.replace(/\\n/g, "\n") || void 0 }
    })
  );
  return new PrismaClient({ adapter });
}

// src/migration-guard.ts
var DESTRUCTIVE_COMMANDS = [
  ["migrate", "dev"],
  ["migrate", "reset"],
  ["db", "push"]
];
function destructiveCommand(argv) {
  const words = argv.filter((arg) => !arg.startsWith("-"));
  for (const [first, second] of DESTRUCTIVE_COMMANDS) {
    for (let i = 0; i < words.length - 1; i++) {
      if (words[i] === first && words[i + 1] === second) return `${first} ${second}`;
    }
  }
  return void 0;
}
function assertLocalForDestructive(argv, url) {
  const command = destructiveCommand(argv);
  if (!command) return;
  const host = url ? hostOf(url) : void 0;
  if (host && LOCAL_HOSTS.has(host)) return;
  throw new Error(
    `Refusing "prisma ${command}": the database host is "${host ?? "unknown"}". It is allowed only against localhost. Use "pnpm --filter @erp/db db:migrate:deploy" for any other database.`
  );
}

// src/tenant.ts
var import_node_async_hooks = require("async_hooks");
var TENANT_MODELS = /* @__PURE__ */ new Set([
  "Membership",
  "Role",
  "RoleGrant",
  "MembershipRole",
  "MembershipException",
  "LegalEntity",
  "Branch",
  "Department",
  "Team",
  "TeamMember",
  "Position",
  "Setting",
  "AuditLog",
  "OutboxEvent",
  "ProcessedEvent",
  "TenantModuleState",
  "Party",
  "PartyRole",
  "PartyContact",
  "PartyAddress",
  "CustomerProfile",
  "SupplierProfile",
  "CostCentre",
  "BudgetHead",
  "BudgetProposal",
  "BudgetProposalLine",
  "AnnualBudget",
  "AnnualBudgetLine",
  "Unit",
  "ItemCategory",
  "Item",
  "Warehouse",
  "StockMove",
  "StockBalance",
  "BudgetDistributionMethod",
  "BudgetScenario",
  "BudgetScenarioLine",
  "ItemUnit",
  "ItemBarcode",
  "ItemWarehouse",
  "ItemAlternative",
  "SupplierCatalogNumber",
  "StockDocument",
  "StockDocumentLine",
  "DocumentCounter",
  "PriceList",
  "PriceListItem",
  "SpecialPrice",
  "Invitation"
]);
var TenantContextMissingError = class extends Error {
  constructor(model, operation) {
    super(`No tenant context for ${model}.${operation}: tenant-owned data needs one (fail closed)`);
    this.name = "TenantContextMissingError";
  }
};
var TenantMismatchError = class extends Error {
  constructor(model) {
    super(`${model}: tenant_id in the data does not match the current tenant`);
    this.name = "TenantMismatchError";
  }
};
var storage = new import_node_async_hooks.AsyncLocalStorage();
function currentTenantId() {
  return storage.getStore()?.tenantId;
}
function withTenantData(model, data, tenantId) {
  if (Array.isArray(data)) return data.map((row2) => withTenantData(model, row2, tenantId));
  const row = data ?? {};
  if (row.tenantId !== void 0 && row.tenantId !== tenantId) throw new TenantMismatchError(model);
  return { ...row, tenantId };
}
function scoped(where, tenantId) {
  return where ? { AND: [where, { tenantId }] } : { tenantId };
}
function scopeArgs(model, operation, args, tenantId) {
  switch (operation) {
    case "create":
      return { ...args, data: withTenantData(model, args.data, tenantId) };
    case "createMany":
    case "createManyAndReturn":
      return { ...args, data: withTenantData(model, args.data, tenantId) };
    case "upsert":
      return {
        ...args,
        where: { ...args.where, tenantId },
        create: withTenantData(model, args.create, tenantId)
      };
    case "findUnique":
    case "findUniqueOrThrow":
    case "update":
    case "delete":
      return { ...args, where: { ...args.where, tenantId } };
    case "findFirst":
    case "findFirstOrThrow":
    case "findMany":
    case "count":
    case "aggregate":
    case "groupBy":
    case "updateMany":
    case "updateManyAndReturn":
    case "deleteMany":
      return { ...args, where: scoped(args.where, tenantId) };
    default:
      throw new Error(`Tenant scoping does not know Prisma operation "${operation}" on ${model}`);
  }
}
var tenantScope = prismaNamespace_exports.defineExtension({
  name: "tenant-scope",
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        if (!TENANT_MODELS.has(model)) return query(args);
        const tenantId = currentTenantId();
        if (!tenantId) throw new TenantContextMissingError(model, operation);
        return query(scopeArgs(model, operation, args ?? {}, tenantId));
      }
    }
  }
});
function extendForTenants(client) {
  return client.$extends(tenantScope);
}
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function withTenant(client, tenantId, work, options = {}) {
  if (!UUID.test(tenantId)) throw new Error("withTenant needs a tenant id (uuid)");
  return storage.run(
    { tenantId },
    () => client.$transaction(
      async (tx) => {
        await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;
        return work(tx);
      },
      { timeout: options.timeout ?? 15e3 }
    )
  );
}

// src/catalogue-sync.ts
var import_contracts = require("@erp/contracts");
async function syncCatalogue(prisma, catalogue = import_contracts.CATALOGUE, now = /* @__PURE__ */ new Date()) {
  const sensitive = new Set(import_contracts.SENSITIVE_GROUPS.flatMap((g) => g.permissions));
  const moduleKeys = catalogue.modules.map((m) => m.key);
  const featureKeys = catalogue.features.map((f) => f.key);
  const permissionKeys = [...catalogue.permissionKeys];
  return prisma.$transaction(
    async (tx) => {
      for (const [i, m] of catalogue.modules.entries()) {
        const data = {
          name: m.name,
          category: m.category,
          groupName: m.group,
          status: m.status,
          sortOrder: i,
          removedAt: null,
          syncedAt: now
        };
        await tx.catalogueModule.upsert({
          where: { key: m.key },
          create: { key: m.key, ...data },
          update: data
        });
      }
      for (const [i, f] of catalogue.features.entries()) {
        const data = {
          moduleKey: f.module,
          name: f.name,
          release: f.release,
          status: f.status,
          alwaysOn: f.alwaysOn,
          requires: [...f.requires],
          requiresAnyOf: [...f.requiresAnyOf],
          recommends: [...f.recommends],
          conflicts: [...f.conflicts],
          limits: [...f.limits],
          scopes: [...f.scopes],
          menu: f.menu.map((entry) => ({ ...entry })),
          sortOrder: i,
          removedAt: null,
          syncedAt: now
        };
        await tx.catalogueFeature.upsert({
          where: { key: f.key },
          create: { key: f.key, ...data },
          update: data
        });
      }
      for (const key of permissionKeys) {
        const [moduleKey = "", resource = "", action = ""] = key.split(".");
        const data = {
          moduleKey,
          resource,
          action,
          featureKeys: [...catalogue.featuresOfPermission(key)],
          sensitive: sensitive.has(key) || action === "view_sensitive",
          removedAt: null,
          syncedAt: now
        };
        await tx.cataloguePermission.upsert({
          where: { key },
          create: { key, ...data },
          update: data
        });
      }
      const gone = { removedAt: null };
      const removed = {
        modules: (await tx.catalogueModule.updateMany({
          where: { key: { notIn: moduleKeys }, ...gone },
          data: { removedAt: now }
        })).count,
        features: (await tx.catalogueFeature.updateMany({
          where: { key: { notIn: featureKeys }, ...gone },
          data: { removedAt: now }
        })).count,
        permissions: (await tx.cataloguePermission.updateMany({
          where: { key: { notIn: permissionKeys }, ...gone },
          data: { removedAt: now }
        })).count
      };
      return {
        modules: moduleKeys.length,
        features: featureKeys.length,
        permissions: permissionKeys.length,
        removed
      };
    },
    { timeout: 12e4 }
  );
}

// src/console-seed.ts
var import_contracts2 = require("@erp/contracts");
var PLAN_TIERS = [
  {
    key: "starter",
    name: "Starter",
    tier: 1,
    limits: { "users.max": 5, "branches.max": 1, "storage.gb": 2 }
  },
  {
    key: "business",
    name: "Business",
    tier: 2,
    limits: { "users.max": 25, "branches.max": 3, "storage.gb": 10 }
  },
  {
    key: "premium",
    name: "Premium",
    tier: 3,
    limits: { "users.max": 100, "branches.max": 10, "storage.gb": 50 }
  },
  {
    key: "enterprise",
    name: "Enterprise",
    tier: 4,
    limits: { "users.max": 500, "branches.max": 50, "storage.gb": 500 }
  }
];
async function seedConsoleData(prisma) {
  const result = { templates: [], countryPacks: [], plans: [] };
  const audit = (action, targetType, targetId, after) => prisma.$executeRaw`
      SELECT platform.append_audit(${(0, import_contracts2.uuidv7)()}::uuid, NULL, ${action}, NULL, ${targetType},
        ${targetId}, NULL, ${JSON.stringify(after)}::jsonb, 'shipped with the release', NULL)`;
  for (const template of import_contracts2.SHIPPED_TEMPLATES) {
    if (await prisma.industryTemplate.count({ where: { key: template.key } })) continue;
    await prisma.industryTemplate.create({
      data: {
        key: template.key,
        version: template.version,
        status: "published",
        definition: template,
        publishedAt: /* @__PURE__ */ new Date()
      }
    });
    await audit(
      "release.template_published",
      "industry_template",
      `${template.key}@${template.version}`,
      {
        status: "published",
        roles: template.roles.length,
        entitlements: template.entitlements.length
      }
    );
    result.templates.push(`${template.key}@${template.version}`);
  }
  const pack = import_contracts2.PAKISTAN_1_0;
  if (!await prisma.countryPack.count({ where: { country: pack.country } })) {
    await prisma.countryPack.create({
      data: {
        country: pack.country,
        version: pack.version,
        status: "published",
        effectiveFrom: new Date(pack.effective_from),
        data: pack.data,
        publishedAt: /* @__PURE__ */ new Date()
      }
    });
    await audit(
      "release.country_pack_published",
      "country_pack",
      `${pack.country}@${pack.version}`,
      {
        status: "published",
        effective_from: pack.effective_from
      }
    );
    result.countryPacks.push(`${pack.country}@${pack.version}`);
  }
  if (!await prisma.plan.count()) {
    for (const plan of PLAN_TIERS) {
      await prisma.plan.create({
        data: { ...plan, featureKeys: [], prices: {}, visibility: "private" }
      });
      await audit("release.plan_created", "plan", plan.key, {
        ...plan,
        prices: {},
        visibility: "private"
      });
      result.plans.push(plan.key);
    }
  }
  return result;
}

// src/roles.ts
var import_pg2 = __toESM(require("pg"), 1);
var LOGIN_ROLES = [
  { role: "app_user", url: "DATABASE_URL" },
  { role: "app_ops", url: "OPS_DATABASE_URL" },
  { role: "app_auth", url: "AUTH_DATABASE_URL" },
  { role: "app_platform", url: "PLATFORM_DATABASE_URL" }
];
async function enableLocalLoginRoles(env, adminUrl = env.DIRECT_URL) {
  if (!isLocalOnly(env)) throw new Error("db:local-roles runs only while LOCAL_ONLY is on");
  assertLocalOnly({ ...env, DIRECT_URL: adminUrl }, "db:local-roles");
  if (!adminUrl) throw new Error("db:local-roles needs DIRECT_URL (the database owner)");
  const admin = new import_pg2.default.Client({ connectionString: withoutSchema(adminUrl) });
  await admin.connect();
  const done = [];
  try {
    for (const { role, url } of LOGIN_ROLES) {
      const value = env[url];
      if (!value) continue;
      const parsed = new URL(value);
      if (decodeURIComponent(parsed.username) !== role) {
        throw new Error(`${url} must connect as ${role}, not "${parsed.username}"`);
      }
      const password = decodeURIComponent(parsed.password);
      if (!password) throw new Error(`${url} has no password`);
      const { rows } = await admin.query(
        "SELECT format($$ALTER ROLE %I LOGIN PASSWORD %L$$, $1::text, $2::text) AS sql",
        [role, password]
      );
      await admin.query(rows[0].sql);
      done.push(role);
    }
  } finally {
    await admin.end();
  }
  return done;
}
function withoutSchema(url) {
  const u = new URL(url);
  u.searchParams.delete("schema");
  return u.toString();
}

// src/events.ts
var EVENT_TYPE = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/;
async function addOutboxEvent(tx, event) {
  if (!EVENT_TYPE.test(event.type))
    throw new Error(`event type must be module.entity.verb: ${event.type}`);
  return tx.outboxEvent.create({
    data: {
      type: event.type,
      aggregateType: event.aggregateType,
      aggregateId: event.aggregateId,
      payload: event.payload ?? {}
    }
  });
}
async function runOnce(tx, consumer, eventId, work) {
  const tenantId = currentTenantId();
  if (!tenantId) throw new TenantContextMissingError("ProcessedEvent", "runOnce");
  const inserted = await tx.$executeRaw`
    INSERT INTO app.processed_events (tenant_id, consumer, event_id)
    VALUES (${tenantId}::uuid, ${consumer}, ${eventId}::uuid)
    ON CONFLICT DO NOTHING`;
  if (inserted === 0) return { ran: false };
  return { ran: true, result: await work() };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  $Enums,
  Decimal,
  EVENT_TYPE,
  GUARDED_URLS,
  LOCAL_HOSTS,
  LOGIN_ROLES,
  Prisma,
  PrismaClient,
  TENANT_MODELS,
  TenantContextMissingError,
  TenantMismatchError,
  addOutboxEvent,
  assertLocalForDestructive,
  assertLocalOnly,
  createPrismaClient,
  currentTenantId,
  destructiveCommand,
  enableLocalLoginRoles,
  extendForTenants,
  hostOf,
  isLocalOnly,
  nonLocalUrls,
  runOnce,
  scopeArgs,
  seedConsoleData,
  syncCatalogue,
  tenantScope,
  withTenant,
  withoutSchema
});
