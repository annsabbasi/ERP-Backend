-- Price lists (Part 06 §6.4.1 sales.pricing): price lists, possibly derived from a base list
-- by a factor and rounding; their prices per item and unit, from a quantity on and within dates
-- (period and volume prices); customers' special prices (a price or a discount); and the
-- customer's own price list (§6.2.1 customer role).
--
-- `prisma migrate dev` proposed dropping the existing *_tenant_fk constraints and the scenario
-- lines' unique index (both written in SQL); those lines were deleted. Two indexes below are
-- written in SQL only (one default price list; one price per item, unit, quantity and start
-- date); a later `migrate dev` will propose dropping them too: delete those lines as well.

-- AlterTable
ALTER TABLE "app"."customer_profiles" ADD COLUMN     "price_list_id" UUID;

-- CreateTable
CREATE TABLE "app"."price_lists" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'PKR',
    "base_price_list_id" UUID,
    "factor" DECIMAL(9,4) NOT NULL DEFAULT 1,
    "rounding" TEXT NOT NULL DEFAULT 'none',
    "prices_include_tax" BOOLEAN NOT NULL DEFAULT false,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "valid_from" DATE,
    "valid_to" DATE,
    "description" TEXT,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "price_lists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."price_list_items" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "price_list_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "unit_id" UUID NOT NULL,
    "min_quantity" DECIMAL(19,4) NOT NULL DEFAULT 1,
    "price" DECIMAL(19,4) NOT NULL,
    "valid_from" DATE,
    "valid_to" DATE,

    CONSTRAINT "price_list_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."special_prices" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "party_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "unit_id" UUID NOT NULL,
    "min_quantity" DECIMAL(19,4) NOT NULL DEFAULT 1,
    "price" DECIMAL(19,4),
    "discount_pct" DECIMAL(7,4),
    "valid_from" DATE,
    "valid_to" DATE,

    CONSTRAINT "special_prices_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "price_lists_tenant_id_base_price_list_id_idx" ON "app"."price_lists"("tenant_id", "base_price_list_id");

-- CreateIndex
CREATE UNIQUE INDEX "price_lists_tenant_id_id_key" ON "app"."price_lists"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "price_lists_tenant_id_code_key" ON "app"."price_lists"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "price_list_items_tenant_id_price_list_id_item_id_idx" ON "app"."price_list_items"("tenant_id", "price_list_id", "item_id");

-- CreateIndex
CREATE INDEX "price_list_items_tenant_id_item_id_idx" ON "app"."price_list_items"("tenant_id", "item_id");

-- CreateIndex
CREATE INDEX "price_list_items_tenant_id_unit_id_idx" ON "app"."price_list_items"("tenant_id", "unit_id");

-- CreateIndex
CREATE UNIQUE INDEX "price_list_items_tenant_id_id_key" ON "app"."price_list_items"("tenant_id", "id");

-- CreateIndex
CREATE INDEX "special_prices_tenant_id_party_id_item_id_idx" ON "app"."special_prices"("tenant_id", "party_id", "item_id");

-- CreateIndex
CREATE INDEX "special_prices_tenant_id_item_id_idx" ON "app"."special_prices"("tenant_id", "item_id");

-- CreateIndex
CREATE INDEX "special_prices_tenant_id_unit_id_idx" ON "app"."special_prices"("tenant_id", "unit_id");

-- CreateIndex
CREATE UNIQUE INDEX "special_prices_tenant_id_id_key" ON "app"."special_prices"("tenant_id", "id");

-- CreateIndex
CREATE INDEX "customer_profiles_tenant_id_price_list_id_idx" ON "app"."customer_profiles"("tenant_id", "price_list_id");

-- AddForeignKey
ALTER TABLE "app"."price_list_items" ADD CONSTRAINT "price_list_items_tenant_id_price_list_id_fkey" FOREIGN KEY ("tenant_id", "price_list_id") REFERENCES "app"."price_lists"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."price_list_items" ADD CONSTRAINT "price_list_items_tenant_id_item_id_fkey" FOREIGN KEY ("tenant_id", "item_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."price_list_items" ADD CONSTRAINT "price_list_items_tenant_id_unit_id_fkey" FOREIGN KEY ("tenant_id", "unit_id") REFERENCES "app"."units"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."special_prices" ADD CONSTRAINT "special_prices_tenant_id_party_id_fkey" FOREIGN KEY ("tenant_id", "party_id") REFERENCES "app"."parties"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."special_prices" ADD CONSTRAINT "special_prices_tenant_id_item_id_fkey" FOREIGN KEY ("tenant_id", "item_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."special_prices" ADD CONSTRAINT "special_prices_tenant_id_unit_id_fkey" FOREIGN KEY ("tenant_id", "unit_id") REFERENCES "app"."units"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ── Same-tenant references (QA finding F1) ───────────────────────────────────────────────
ALTER TABLE "app"."customer_profiles"
  ADD CONSTRAINT "customer_profiles_price_list_tenant_fk" FOREIGN KEY ("tenant_id", "price_list_id")
    REFERENCES "app"."price_lists" ("tenant_id", "id") ON DELETE SET NULL ("price_list_id");
ALTER TABLE "app"."price_lists"
  ADD CONSTRAINT "price_lists_base_tenant_fk" FOREIGN KEY ("tenant_id", "base_price_list_id")
    REFERENCES "app"."price_lists" ("tenant_id", "id") ON DELETE SET NULL ("base_price_list_id");

-- ── Uniqueness Prisma cannot express ────────────────────────────────────────────────────
-- One default price list per company among those in use.
CREATE UNIQUE INDEX "price_lists_default_key" ON "app"."price_lists" ("tenant_id")
  WHERE "is_default" AND "archived_at" IS NULL;
-- One price per item, unit, quantity and start date in a list (no start date counts once).
CREATE UNIQUE INDEX "price_list_items_price_key" ON "app"."price_list_items"
  ("tenant_id", "price_list_id", "item_id", "unit_id", "min_quantity", "valid_from") NULLS NOT DISTINCT;

-- ── CHECK constraints (§11.1) ───────────────────────────────────────────────────────────
ALTER TABLE "app"."price_lists"
  ADD CONSTRAINT "price_lists_code_check" CHECK ("code" = upper("code")),
  ADD CONSTRAINT "price_lists_currency_check" CHECK ("currency" ~ '^[A-Z]{3}$'),
  ADD CONSTRAINT "price_lists_factor_check" CHECK ("factor" > 0),
  ADD CONSTRAINT "price_lists_rounding_check"
    CHECK ("rounding" IN ('none', '0.01', '0.05', '0.1', '0.5', '1', '5', '10', '50', '100')),
  ADD CONSTRAINT "price_lists_dates_check"
    CHECK ("valid_from" IS NULL OR "valid_to" IS NULL OR "valid_to" >= "valid_from"),
  ADD CONSTRAINT "price_lists_base_check" CHECK ("base_price_list_id" IS NULL OR "base_price_list_id" <> "id");
ALTER TABLE "app"."price_list_items"
  ADD CONSTRAINT "price_list_items_price_check" CHECK ("price" >= 0),
  ADD CONSTRAINT "price_list_items_min_quantity_check" CHECK ("min_quantity" > 0),
  ADD CONSTRAINT "price_list_items_dates_check"
    CHECK ("valid_from" IS NULL OR "valid_to" IS NULL OR "valid_to" >= "valid_from");
ALTER TABLE "app"."special_prices"
  ADD CONSTRAINT "special_prices_one_of_check" CHECK (("price" IS NULL) <> ("discount_pct" IS NULL)),
  ADD CONSTRAINT "special_prices_price_check" CHECK ("price" IS NULL OR "price" >= 0),
  ADD CONSTRAINT "special_prices_discount_check"
    CHECK ("discount_pct" IS NULL OR "discount_pct" BETWEEN 0 AND 100),
  ADD CONSTRAINT "special_prices_min_quantity_check" CHECK ("min_quantity" > 0),
  ADD CONSTRAINT "special_prices_dates_check"
    CHECK ("valid_from" IS NULL OR "valid_to" IS NULL OR "valid_to" >= "valid_from");

-- RLS, the tenant policy and the grants for the new tables (Part 10 §10.5).
SELECT platform.secure_tenant_tables();
