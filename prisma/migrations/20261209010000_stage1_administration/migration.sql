CREATE TYPE "AuthorizationSubjectType" AS ENUM ('USER', 'USER_GROUP');

CREATE TYPE "AuthorizationLevel" AS ENUM ('FULL', 'READ_ONLY', 'NONE');

CREATE TYPE "FreightDistributionMethod" AS ENUM ('NONE', 'EQUALLY', 'QUANTITY', 'VOLUME', 'WEIGHT', 'ROW_TOTAL');

CREATE TYPE "ExportFileType" AS ENUM ('CSV', 'XML', 'JSON');

CREATE TYPE "ChecklistScope" AS ENUM ('ONBOARDING', 'GENERAL');

ALTER TABLE "onboarding_templates" ADD COLUMN     "scope" "ChecklistScope" NOT NULL DEFAULT 'ONBOARDING';

ALTER TABLE "user_groups" ADD COLUMN     "uiConfigurationTemplateId" TEXT;

ALTER TABLE "users" ADD COLUMN     "authzVersion" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "uiConfigurationTemplateId" TEXT;

CREATE TABLE "password_history" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_history_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "authorization_overrides" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "subjectType" "AuthorizationSubjectType" NOT NULL,
    "subjectId" TEXT NOT NULL,
    "resourceKey" TEXT NOT NULL,
    "level" "AuthorizationLevel" NOT NULL,
    "scope" "PermissionScope" NOT NULL DEFAULT 'ALL',
    "grantedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "authorization_overrides_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "custom_authorizations" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "parentKey" TEXT,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "custom_authorizations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_preferences" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyId" TEXT,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_preferences_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "freight_charges" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "revenueAccountId" TEXT,
    "expenseAccountId" TEXT,
    "taxCodeId" TEXT,
    "distributionMethod" "FreightDistributionMethod" NOT NULL DEFAULT 'NONE',
    "defaultAmount" DECIMAL(19,4) NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_charges_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "reference_field_links" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "referenceField" TEXT NOT NULL,
    "targetDocumentType" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reference_field_links_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "print_layouts" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "definition" JSONB NOT NULL,
    "requiredAuthorization" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "print_layouts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ui_configuration_templates" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "config" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ui_configuration_templates_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "export_formats" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "fileType" "ExportFileType" NOT NULL DEFAULT 'CSV',
    "definition" JSONB NOT NULL DEFAULT '{}',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "export_formats_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "password_history_userId_createdAt_idx" ON "password_history"("userId", "createdAt");

CREATE INDEX "authorization_overrides_companyId_subjectType_subjectId_idx" ON "authorization_overrides"("companyId", "subjectType", "subjectId");

CREATE UNIQUE INDEX "authorization_overrides_companyId_subjectType_subjectId_res_key" ON "authorization_overrides"("companyId", "subjectType", "subjectId", "resourceKey");

CREATE UNIQUE INDEX "custom_authorizations_companyId_code_key" ON "custom_authorizations"("companyId", "code");

CREATE INDEX "user_preferences_userId_idx" ON "user_preferences"("userId");

CREATE UNIQUE INDEX "freight_charges_companyId_code_key" ON "freight_charges"("companyId", "code");

CREATE UNIQUE INDEX "reference_field_links_companyId_documentType_referenceField_key" ON "reference_field_links"("companyId", "documentType", "referenceField");

CREATE INDEX "print_layouts_companyId_documentType_idx" ON "print_layouts"("companyId", "documentType");

CREATE UNIQUE INDEX "print_layouts_companyId_documentType_name_key" ON "print_layouts"("companyId", "documentType", "name");

CREATE UNIQUE INDEX "ui_configuration_templates_companyId_name_key" ON "ui_configuration_templates"("companyId", "name");

CREATE UNIQUE INDEX "export_formats_companyId_code_key" ON "export_formats"("companyId", "code");

ALTER TABLE "users" ADD CONSTRAINT "users_uiConfigurationTemplateId_fkey" FOREIGN KEY ("uiConfigurationTemplateId") REFERENCES "ui_configuration_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "user_groups" ADD CONSTRAINT "user_groups_uiConfigurationTemplateId_fkey" FOREIGN KEY ("uiConfigurationTemplateId") REFERENCES "ui_configuration_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "password_history" ADD CONSTRAINT "password_history_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "authorization_overrides" ADD CONSTRAINT "authorization_overrides_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "custom_authorizations" ADD CONSTRAINT "custom_authorizations_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "freight_charges" ADD CONSTRAINT "freight_charges_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "freight_charges" ADD CONSTRAINT "freight_charges_companyId_revenueAccountId_fkey" FOREIGN KEY ("companyId", "revenueAccountId") REFERENCES "accounts"("companyId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "freight_charges" ADD CONSTRAINT "freight_charges_companyId_expenseAccountId_fkey" FOREIGN KEY ("companyId", "expenseAccountId") REFERENCES "accounts"("companyId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "freight_charges" ADD CONSTRAINT "freight_charges_companyId_taxCodeId_fkey" FOREIGN KEY ("companyId", "taxCodeId") REFERENCES "tax_codes"("companyId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "reference_field_links" ADD CONSTRAINT "reference_field_links_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "print_layouts" ADD CONSTRAINT "print_layouts_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ui_configuration_templates" ADD CONSTRAINT "ui_configuration_templates_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "export_formats" ADD CONSTRAINT "export_formats_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- One preference row per user, company context and key.
CREATE UNIQUE INDEX "user_preferences_userId_companyId_key_key" ON "user_preferences"("userId", COALESCE("companyId", ''), "key");

-- Password expiry counts from the later of this date and the date a policy
-- started, so only missing values are filled, with the account's creation.
UPDATE "users" SET "passwordChangedAt" = "createdAt" WHERE "passwordChangedAt" IS NULL;

-- Alerts no longer run stored queries. Existing query alerts are switched off
-- and keep their text so nothing is lost.
UPDATE "alert_definitions" SET "isActive" = false WHERE "savedQuery" IS NOT NULL AND "isActive" = true;

INSERT INTO "permissions" ("id", "key", "resource", "action", "moduleSlug", "description")
SELECT gen_random_uuid()::TEXT, v.key, v.resource, v.action, 'administration', v.description
FROM (VALUES
  ('administration.authorization.view', 'administration.authorization', 'view', 'View authorizations and additional authorizations'),
  ('administration.authorization.create', 'administration.authorization', 'create', 'Create authorizations and additional authorizations'),
  ('administration.authorization.update', 'administration.authorization', 'update', 'Update authorizations and additional authorizations'),
  ('administration.authorization.delete', 'administration.authorization', 'delete', 'Delete authorizations and additional authorizations'),
  ('administration.authorization.manage', 'administration.authorization', 'manage', 'Manage authorizations and additional authorizations'),
  ('administration.security.view', 'administration.security', 'view', 'View password policy, password resets and unlocks'),
  ('administration.security.create', 'administration.security', 'create', 'Create password policy, password resets and unlocks'),
  ('administration.security.update', 'administration.security', 'update', 'Update password policy, password resets and unlocks'),
  ('administration.security.delete', 'administration.security', 'delete', 'Delete password policy, password resets and unlocks'),
  ('administration.security.manage', 'administration.security', 'manage', 'Manage password policy, password resets and unlocks'),
  ('administration.freight.view', 'administration.freight', 'view', 'View freight charges'),
  ('administration.freight.create', 'administration.freight', 'create', 'Create freight charges'),
  ('administration.freight.update', 'administration.freight', 'update', 'Update freight charges'),
  ('administration.freight.delete', 'administration.freight', 'delete', 'Delete freight charges'),
  ('administration.freight.manage', 'administration.freight', 'manage', 'Manage freight charges'),
  ('administration.reference_field_link.view', 'administration.reference_field_link', 'view', 'View reference field links'),
  ('administration.reference_field_link.create', 'administration.reference_field_link', 'create', 'Create reference field links'),
  ('administration.reference_field_link.update', 'administration.reference_field_link', 'update', 'Update reference field links'),
  ('administration.reference_field_link.delete', 'administration.reference_field_link', 'delete', 'Delete reference field links'),
  ('administration.reference_field_link.manage', 'administration.reference_field_link', 'manage', 'Manage reference field links'),
  ('administration.print_layout.view', 'administration.print_layout', 'view', 'View print layouts'),
  ('administration.print_layout.create', 'administration.print_layout', 'create', 'Create print layouts'),
  ('administration.print_layout.update', 'administration.print_layout', 'update', 'Update print layouts'),
  ('administration.print_layout.delete', 'administration.print_layout', 'delete', 'Delete print layouts'),
  ('administration.print_layout.manage', 'administration.print_layout', 'manage', 'Manage print layouts'),
  ('administration.server_print.view', 'administration.server_print', 'view', 'View server print and email configuration'),
  ('administration.server_print.create', 'administration.server_print', 'create', 'Create server print and email configuration'),
  ('administration.server_print.update', 'administration.server_print', 'update', 'Update server print and email configuration'),
  ('administration.server_print.delete', 'administration.server_print', 'delete', 'Delete server print and email configuration'),
  ('administration.server_print.manage', 'administration.server_print', 'manage', 'Manage server print and email configuration'),
  ('administration.dashboard.view', 'administration.dashboard', 'view', 'View dashboards and dashboard parameters'),
  ('administration.dashboard.create', 'administration.dashboard', 'create', 'Create dashboards and dashboard parameters'),
  ('administration.dashboard.update', 'administration.dashboard', 'update', 'Update dashboards and dashboard parameters'),
  ('administration.dashboard.delete', 'administration.dashboard', 'delete', 'Delete dashboards and dashboard parameters'),
  ('administration.dashboard.manage', 'administration.dashboard', 'manage', 'Manage dashboards and dashboard parameters'),
  ('administration.export_format.view', 'administration.export_format', 'view', 'View electronic file formats'),
  ('administration.export_format.create', 'administration.export_format', 'create', 'Create electronic file formats'),
  ('administration.export_format.update', 'administration.export_format', 'update', 'Update electronic file formats'),
  ('administration.export_format.delete', 'administration.export_format', 'delete', 'Delete electronic file formats'),
  ('administration.export_format.manage', 'administration.export_format', 'manage', 'Manage electronic file formats'),
  ('administration.checklist_template.view', 'administration.checklist_template', 'view', 'View process checklist templates'),
  ('administration.checklist_template.create', 'administration.checklist_template', 'create', 'Create process checklist templates'),
  ('administration.checklist_template.update', 'administration.checklist_template', 'update', 'Update process checklist templates'),
  ('administration.checklist_template.delete', 'administration.checklist_template', 'delete', 'Delete process checklist templates'),
  ('administration.checklist_template.manage', 'administration.checklist_template', 'manage', 'Manage process checklist templates'),
  ('administration.ui_template.view', 'administration.ui_template', 'view', 'View UI configuration templates'),
  ('administration.ui_template.create', 'administration.ui_template', 'create', 'Create UI configuration templates'),
  ('administration.ui_template.update', 'administration.ui_template', 'update', 'Update UI configuration templates'),
  ('administration.ui_template.delete', 'administration.ui_template', 'delete', 'Delete UI configuration templates'),
  ('administration.ui_template.manage', 'administration.ui_template', 'manage', 'Manage UI configuration templates')
) AS v(key, resource, action, description)
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "permission_sets" ("id", "key", "name", "description", "isSystem", "companyId", "createdAt", "updatedAt")
VALUES (gen_random_uuid()::TEXT, 'administration.setup', 'Administration — Setup and Security',
        'Authorizations, password policy, setup catalogs, layouts, dashboards and templates.', true, NULL, now(), now())
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "permission_set_items" ("id", "setId", "permissionId", "scope")
SELECT gen_random_uuid()::TEXT, s."id", p."id", 'ALL'
FROM "permission_sets" s
JOIN "permissions" p ON p."resource" IN ('administration.authorization', 'administration.security', 'administration.freight', 'administration.reference_field_link', 'administration.print_layout', 'administration.server_print', 'administration.dashboard', 'administration.export_format', 'administration.checklist_template', 'administration.ui_template')
WHERE s."key" = 'administration.setup'
ON CONFLICT ("setId", "permissionId", "scope") DO NOTHING;

INSERT INTO "role_permission_sets" ("roleId", "setId")
SELECT ro."id", s."id"
FROM "roles" ro
JOIN "permission_sets" s ON s."key" = 'administration.setup'
WHERE ro."name" IN ('Company Admin', 'Admin')
ON CONFLICT DO NOTHING;