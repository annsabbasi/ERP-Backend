-- Parties (core.parties, Part 06 §6.2.1, Part 11 §11.5): one shared record for every person or
-- organization a company deals with, with its roles, contact persons, addresses and the customer
-- and supplier terms. Replaces the old build's Business Partners.
--
-- `prisma migrate dev` proposed dropping the eight *_tenant_fk constraints of migration
-- tenant_safe_references; those lines were deleted (docs/local-dev.md, "Changing the database
-- schema").

-- CreateTable
CREATE TABLE "app"."parties" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT,
    "kind" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "other_name" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "national_id_encrypted" BYTEA,
    "national_id_hash" TEXT,
    "ntn" TEXT,
    "strn" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "mobile" TEXT,
    "whatsapp" TEXT,
    "phone_keys" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "website" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "owner_membership_id" UUID,
    "notes" TEXT,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "parties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."party_roles" (
    "tenant_id" UUID NOT NULL,
    "party_id" UUID NOT NULL,
    "role" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,

    CONSTRAINT "party_roles_pkey" PRIMARY KEY ("tenant_id","party_id","role")
);

-- CreateTable
CREATE TABLE "app"."party_contacts" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "party_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "position" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "mobile" TEXT,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "party_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."party_addresses" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "party_id" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "label" TEXT,
    "line1" TEXT NOT NULL,
    "line2" TEXT,
    "city" TEXT,
    "region" TEXT,
    "postal_code" TEXT,
    "country" CHAR(2) NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "party_addresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."customer_profiles" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "party_id" UUID NOT NULL,
    "customer_group" TEXT,
    "currency" CHAR(3),
    "payment_terms_days" INTEGER,
    "credit_limit" DECIMAL(19,4),
    "credit_hold" BOOLEAN NOT NULL DEFAULT false,
    "discount_pct" DECIMAL(7,4),
    "sales_rep_membership_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customer_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."supplier_profiles" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "party_id" UUID NOT NULL,
    "supplier_group" TEXT,
    "currency" CHAR(3),
    "payment_terms_days" INTEGER,
    "lead_time_days" INTEGER,
    "rating" SMALLINT,
    "withholding_profile" TEXT,
    "bank_name" TEXT,
    "bank_account_title" TEXT,
    "bank_account_encrypted" BYTEA,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supplier_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "parties_tenant_id_name_id_idx" ON "app"."parties"("tenant_id", "name", "id");

-- CreateIndex
CREATE INDEX "parties_tenant_id_email_idx" ON "app"."parties"("tenant_id", "email");

-- CreateIndex
CREATE INDEX "parties_phone_keys_idx" ON "app"."parties" USING GIN ("phone_keys");

-- CreateIndex
CREATE INDEX "parties_tenant_id_national_id_hash_idx" ON "app"."parties"("tenant_id", "national_id_hash");

-- CreateIndex
CREATE INDEX "parties_tenant_id_owner_membership_id_idx" ON "app"."parties"("tenant_id", "owner_membership_id");

-- CreateIndex
CREATE INDEX "parties_tenant_id_created_by_idx" ON "app"."parties"("tenant_id", "created_by");

-- CreateIndex
CREATE UNIQUE INDEX "parties_tenant_id_id_key" ON "app"."parties"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "parties_tenant_id_code_key" ON "app"."parties"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "party_roles_tenant_id_role_idx" ON "app"."party_roles"("tenant_id", "role");

-- CreateIndex
CREATE INDEX "party_contacts_tenant_id_party_id_idx" ON "app"."party_contacts"("tenant_id", "party_id");

-- CreateIndex
CREATE UNIQUE INDEX "party_contacts_tenant_id_id_key" ON "app"."party_contacts"("tenant_id", "id");

-- CreateIndex
CREATE INDEX "party_addresses_tenant_id_party_id_idx" ON "app"."party_addresses"("tenant_id", "party_id");

-- CreateIndex
CREATE UNIQUE INDEX "party_addresses_tenant_id_id_key" ON "app"."party_addresses"("tenant_id", "id");

-- CreateIndex
CREATE INDEX "customer_profiles_tenant_id_sales_rep_membership_id_idx" ON "app"."customer_profiles"("tenant_id", "sales_rep_membership_id");

-- CreateIndex
CREATE UNIQUE INDEX "customer_profiles_tenant_id_id_key" ON "app"."customer_profiles"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "customer_profiles_tenant_id_party_id_key" ON "app"."customer_profiles"("tenant_id", "party_id");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_profiles_tenant_id_id_key" ON "app"."supplier_profiles"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_profiles_tenant_id_party_id_key" ON "app"."supplier_profiles"("tenant_id", "party_id");

-- AddForeignKey
ALTER TABLE "app"."party_roles" ADD CONSTRAINT "party_roles_tenant_id_party_id_fkey" FOREIGN KEY ("tenant_id", "party_id") REFERENCES "app"."parties"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."party_contacts" ADD CONSTRAINT "party_contacts_tenant_id_party_id_fkey" FOREIGN KEY ("tenant_id", "party_id") REFERENCES "app"."parties"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."party_addresses" ADD CONSTRAINT "party_addresses_tenant_id_party_id_fkey" FOREIGN KEY ("tenant_id", "party_id") REFERENCES "app"."parties"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."customer_profiles" ADD CONSTRAINT "customer_profiles_tenant_id_party_id_fkey" FOREIGN KEY ("tenant_id", "party_id") REFERENCES "app"."parties"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."supplier_profiles" ADD CONSTRAINT "supplier_profiles_tenant_id_party_id_fkey" FOREIGN KEY ("tenant_id", "party_id") REFERENCES "app"."parties"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Same-tenant references (QA finding F1) ───────────────────────────────────────────────
-- The account manager and the sales rep are members of the same company. Optional, so written
-- here as *_tenant_fk; ON DELETE SET NULL (col) clears only the id.
ALTER TABLE "app"."parties"
  ADD CONSTRAINT "parties_owner_membership_tenant_fk" FOREIGN KEY ("tenant_id", "owner_membership_id")
    REFERENCES "app"."memberships" ("tenant_id", "id") ON DELETE SET NULL ("owner_membership_id");

ALTER TABLE "app"."customer_profiles"
  ADD CONSTRAINT "customer_profiles_sales_rep_membership_tenant_fk" FOREIGN KEY ("tenant_id", "sales_rep_membership_id")
    REFERENCES "app"."memberships" ("tenant_id", "id") ON DELETE SET NULL ("sales_rep_membership_id");

-- ── CHECK constraints for kind, status and value columns (§11.1) ──────────────────────────
ALTER TABLE "app"."parties"
  ADD CONSTRAINT "parties_kind_check" CHECK ("kind" IN ('person', 'organization')),
  ADD CONSTRAINT "parties_status_check" CHECK ("status" IN ('active', 'inactive')),
  ADD CONSTRAINT "parties_name_check" CHECK (length(btrim("name")) BETWEEN 1 AND 200),
  ADD CONSTRAINT "parties_code_check" CHECK ("code" IS NULL OR "code" = upper("code")),
  ADD CONSTRAINT "parties_email_check" CHECK ("email" IS NULL OR "email" = lower("email")),
  ADD CONSTRAINT "parties_tags_check" CHECK ("tags" IS NOT NULL AND cardinality("tags") <= 20),
  ADD CONSTRAINT "parties_phone_keys_check" CHECK ("phone_keys" IS NOT NULL),
  ADD CONSTRAINT "parties_national_id_check" CHECK (("national_id_encrypted" IS NULL) = ("national_id_hash" IS NULL));

ALTER TABLE "app"."party_roles"
  ADD CONSTRAINT "party_roles_role_check" CHECK ("role" IN ('customer', 'supplier'));

ALTER TABLE "app"."party_addresses"
  ADD CONSTRAINT "party_addresses_kind_check" CHECK ("kind" IN ('billing', 'shipping', 'office', 'home', 'other')),
  ADD CONSTRAINT "party_addresses_country_check" CHECK ("country" ~ '^[A-Z]{2}$');

ALTER TABLE "app"."customer_profiles"
  ADD CONSTRAINT "customer_profiles_currency_check" CHECK ("currency" IS NULL OR "currency" ~ '^[A-Z]{3}$'),
  ADD CONSTRAINT "customer_profiles_payment_terms_check" CHECK ("payment_terms_days" IS NULL OR "payment_terms_days" BETWEEN 0 AND 365),
  ADD CONSTRAINT "customer_profiles_credit_limit_check" CHECK ("credit_limit" IS NULL OR "credit_limit" >= 0),
  ADD CONSTRAINT "customer_profiles_discount_check" CHECK ("discount_pct" IS NULL OR "discount_pct" BETWEEN 0 AND 100);

ALTER TABLE "app"."supplier_profiles"
  ADD CONSTRAINT "supplier_profiles_currency_check" CHECK ("currency" IS NULL OR "currency" ~ '^[A-Z]{3}$'),
  ADD CONSTRAINT "supplier_profiles_payment_terms_check" CHECK ("payment_terms_days" IS NULL OR "payment_terms_days" BETWEEN 0 AND 365),
  ADD CONSTRAINT "supplier_profiles_lead_time_check" CHECK ("lead_time_days" IS NULL OR "lead_time_days" BETWEEN 0 AND 365),
  ADD CONSTRAINT "supplier_profiles_rating_check" CHECK ("rating" IS NULL OR "rating" BETWEEN 1 AND 5);

COMMENT ON TABLE "app"."parties" IS 'Parties: persons and organizations a company deals with (Part 06 §6.2.1).';
COMMENT ON COLUMN "app"."parties"."national_id_encrypted" IS 'Sensitive (Part 04 §4.9.4): AES-256-GCM ciphertext, never in clear.';
COMMENT ON COLUMN "app"."supplier_profiles"."bank_account_encrypted" IS 'Sensitive (Part 04 §4.9.4): AES-256-GCM ciphertext, never in clear.';

-- ── Row-Level Security and app_user grants on the new tables (§10.5.3) ────────────────────
SELECT platform.secure_tenant_tables();
