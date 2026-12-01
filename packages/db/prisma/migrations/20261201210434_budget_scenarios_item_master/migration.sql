-- Budget scenarios, distribution methods and scenario lines (finance.budgets, Part 06 §6.3.1),
-- and item master data and item management (inventory.stock, inventory.barcodes,
-- inventory.reorder, Part 06 §6.6.1): more item fields, unit conversions, barcodes, warehouse
-- stock levels, alternative items and supplier catalog numbers.
--
-- `prisma migrate dev` proposed dropping the existing *_tenant_fk constraints; those lines were
-- deleted (docs/local-dev.md, "Changing the database schema"). Two indexes below are written in
-- SQL only (one main scenario per year; one line per head, department and cost centre in a
-- scenario); a later `migrate dev` will propose dropping them too: delete those lines as well.
-- Items' single barcode column moves to item_barcodes, keeping its values.

-- AlterTable
ALTER TABLE "app"."items" ADD COLUMN     "manufacturer" TEXT,
ADD COLUMN     "other_name" TEXT,
ADD COLUMN     "preferred_supplier_id" UUID,
ADD COLUMN     "purchase_price" DECIMAL(19,4),
ADD COLUMN     "purchase_unit_id" UUID,
ADD COLUMN     "sales_price" DECIMAL(19,4),
ADD COLUMN     "sales_unit_id" UUID,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'active',
ADD COLUMN     "weight_kg" DECIMAL(12,4);

-- CreateTable
CREATE TABLE "app"."budget_distribution_methods" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ratios" DECIMAL(7,4)[],
    "description" TEXT,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "budget_distribution_methods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."budget_scenarios" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fiscal_year" INTEGER NOT NULL,
    "based_on_id" UUID,
    "ratio" DECIMAL(7,4) NOT NULL DEFAULT 100,
    "is_main" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "total" DECIMAL(19,4) NOT NULL DEFAULT 0,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "budget_scenarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."budget_scenario_lines" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "scenario_id" UUID NOT NULL,
    "budget_head_id" UUID NOT NULL,
    "department_id" UUID,
    "cost_centre_id" UUID,
    "distribution_method_id" UUID,
    "amount" DECIMAL(19,4) NOT NULL,
    "months" DECIMAL(19,4)[],
    "notes" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "budget_scenario_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."item_units" (
    "tenant_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "unit_id" UUID NOT NULL,
    "factor" DECIMAL(19,6) NOT NULL,

    CONSTRAINT "item_units_pkey" PRIMARY KEY ("tenant_id","item_id","unit_id")
);

-- CreateTable
CREATE TABLE "app"."item_barcodes" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "barcode" TEXT NOT NULL,
    "unit_id" UUID,

    CONSTRAINT "item_barcodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."item_warehouses" (
    "tenant_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "warehouse_id" UUID NOT NULL,
    "min_qty" DECIMAL(19,4),
    "max_qty" DECIMAL(19,4),
    "reorder_point" DECIMAL(19,4),

    CONSTRAINT "item_warehouses_pkey" PRIMARY KEY ("tenant_id","item_id","warehouse_id")
);

-- CreateTable
CREATE TABLE "app"."item_alternatives" (
    "tenant_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "alternative_id" UUID NOT NULL,
    "match_pct" INTEGER NOT NULL DEFAULT 100,
    "remarks" TEXT,

    CONSTRAINT "item_alternatives_pkey" PRIMARY KEY ("tenant_id","item_id","alternative_id")
);

-- CreateTable
CREATE TABLE "app"."supplier_catalog_numbers" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "supplier_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "catalog_number" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "supplier_catalog_numbers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "budget_distribution_methods_tenant_id_id_key" ON "app"."budget_distribution_methods"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "budget_distribution_methods_tenant_id_code_key" ON "app"."budget_distribution_methods"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "budget_scenarios_tenant_id_fiscal_year_idx" ON "app"."budget_scenarios"("tenant_id", "fiscal_year");

-- CreateIndex
CREATE INDEX "budget_scenarios_tenant_id_based_on_id_idx" ON "app"."budget_scenarios"("tenant_id", "based_on_id");

-- CreateIndex
CREATE UNIQUE INDEX "budget_scenarios_tenant_id_id_key" ON "app"."budget_scenarios"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "budget_scenarios_tenant_id_code_key" ON "app"."budget_scenarios"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "budget_scenario_lines_tenant_id_scenario_id_idx" ON "app"."budget_scenario_lines"("tenant_id", "scenario_id");

-- CreateIndex
CREATE INDEX "budget_scenario_lines_tenant_id_budget_head_id_idx" ON "app"."budget_scenario_lines"("tenant_id", "budget_head_id");

-- CreateIndex
CREATE INDEX "budget_scenario_lines_tenant_id_department_id_idx" ON "app"."budget_scenario_lines"("tenant_id", "department_id");

-- CreateIndex
CREATE INDEX "budget_scenario_lines_tenant_id_cost_centre_id_idx" ON "app"."budget_scenario_lines"("tenant_id", "cost_centre_id");

-- CreateIndex
CREATE INDEX "budget_scenario_lines_tenant_id_distribution_method_id_idx" ON "app"."budget_scenario_lines"("tenant_id", "distribution_method_id");

-- CreateIndex
CREATE UNIQUE INDEX "budget_scenario_lines_tenant_id_id_key" ON "app"."budget_scenario_lines"("tenant_id", "id");

-- CreateIndex
CREATE INDEX "item_units_tenant_id_unit_id_idx" ON "app"."item_units"("tenant_id", "unit_id");

-- CreateIndex
CREATE INDEX "item_barcodes_tenant_id_item_id_idx" ON "app"."item_barcodes"("tenant_id", "item_id");

-- CreateIndex
CREATE INDEX "item_barcodes_tenant_id_unit_id_idx" ON "app"."item_barcodes"("tenant_id", "unit_id");

-- CreateIndex
CREATE UNIQUE INDEX "item_barcodes_tenant_id_id_key" ON "app"."item_barcodes"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "item_barcodes_tenant_id_barcode_key" ON "app"."item_barcodes"("tenant_id", "barcode");

-- CreateIndex
CREATE INDEX "item_warehouses_tenant_id_warehouse_id_idx" ON "app"."item_warehouses"("tenant_id", "warehouse_id");

-- CreateIndex
CREATE INDEX "item_alternatives_tenant_id_alternative_id_idx" ON "app"."item_alternatives"("tenant_id", "alternative_id");

-- CreateIndex
CREATE INDEX "supplier_catalog_numbers_tenant_id_item_id_idx" ON "app"."supplier_catalog_numbers"("tenant_id", "item_id");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_catalog_numbers_tenant_id_id_key" ON "app"."supplier_catalog_numbers"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_catalog_numbers_tenant_id_supplier_id_item_id_key" ON "app"."supplier_catalog_numbers"("tenant_id", "supplier_id", "item_id");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_catalog_numbers_tenant_id_supplier_id_catalog_numb_key" ON "app"."supplier_catalog_numbers"("tenant_id", "supplier_id", "catalog_number");

-- CreateIndex
CREATE INDEX "items_tenant_id_purchase_unit_id_idx" ON "app"."items"("tenant_id", "purchase_unit_id");

-- CreateIndex
CREATE INDEX "items_tenant_id_sales_unit_id_idx" ON "app"."items"("tenant_id", "sales_unit_id");

-- CreateIndex
CREATE INDEX "items_tenant_id_preferred_supplier_id_idx" ON "app"."items"("tenant_id", "preferred_supplier_id");

-- AddForeignKey
ALTER TABLE "app"."budget_scenario_lines" ADD CONSTRAINT "budget_scenario_lines_tenant_id_scenario_id_fkey" FOREIGN KEY ("tenant_id", "scenario_id") REFERENCES "app"."budget_scenarios"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."budget_scenario_lines" ADD CONSTRAINT "budget_scenario_lines_tenant_id_budget_head_id_fkey" FOREIGN KEY ("tenant_id", "budget_head_id") REFERENCES "app"."budget_heads"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."item_units" ADD CONSTRAINT "item_units_tenant_id_item_id_fkey" FOREIGN KEY ("tenant_id", "item_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."item_units" ADD CONSTRAINT "item_units_tenant_id_unit_id_fkey" FOREIGN KEY ("tenant_id", "unit_id") REFERENCES "app"."units"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."item_barcodes" ADD CONSTRAINT "item_barcodes_tenant_id_item_id_fkey" FOREIGN KEY ("tenant_id", "item_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."item_warehouses" ADD CONSTRAINT "item_warehouses_tenant_id_item_id_fkey" FOREIGN KEY ("tenant_id", "item_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."item_warehouses" ADD CONSTRAINT "item_warehouses_tenant_id_warehouse_id_fkey" FOREIGN KEY ("tenant_id", "warehouse_id") REFERENCES "app"."warehouses"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."item_alternatives" ADD CONSTRAINT "item_alternatives_tenant_id_item_id_fkey" FOREIGN KEY ("tenant_id", "item_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."item_alternatives" ADD CONSTRAINT "item_alternatives_tenant_id_alternative_id_fkey" FOREIGN KEY ("tenant_id", "alternative_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."supplier_catalog_numbers" ADD CONSTRAINT "supplier_catalog_numbers_tenant_id_supplier_id_fkey" FOREIGN KEY ("tenant_id", "supplier_id") REFERENCES "app"."parties"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."supplier_catalog_numbers" ADD CONSTRAINT "supplier_catalog_numbers_tenant_id_item_id_fkey" FOREIGN KEY ("tenant_id", "item_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Barcodes move to their own table (several per item, one per pack unit) ─────────────
INSERT INTO "app"."item_barcodes" ("id", "tenant_id", "item_id", "barcode")
SELECT DISTINCT ON ("tenant_id", "barcode") gen_random_uuid(), "tenant_id", "id", "barcode"
FROM "app"."items"
WHERE "barcode" IS NOT NULL AND btrim("barcode") <> ''
ORDER BY "tenant_id", "barcode", "created_at";
DROP INDEX "app"."items_tenant_id_barcode_idx";
ALTER TABLE "app"."items" DROP COLUMN "barcode";

-- ── Same-tenant references (QA finding F1) ───────────────────────────────────────────────
ALTER TABLE "app"."budget_scenarios"
  ADD CONSTRAINT "budget_scenarios_based_on_tenant_fk" FOREIGN KEY ("tenant_id", "based_on_id")
    REFERENCES "app"."budget_scenarios" ("tenant_id", "id") ON DELETE SET NULL ("based_on_id");
ALTER TABLE "app"."budget_scenario_lines"
  ADD CONSTRAINT "budget_scenario_lines_department_tenant_fk" FOREIGN KEY ("tenant_id", "department_id")
    REFERENCES "app"."departments" ("tenant_id", "id") ON DELETE SET NULL ("department_id"),
  ADD CONSTRAINT "budget_scenario_lines_cost_centre_tenant_fk" FOREIGN KEY ("tenant_id", "cost_centre_id")
    REFERENCES "app"."cost_centres" ("tenant_id", "id") ON DELETE SET NULL ("cost_centre_id"),
  ADD CONSTRAINT "budget_scenario_lines_distribution_method_tenant_fk" FOREIGN KEY ("tenant_id", "distribution_method_id")
    REFERENCES "app"."budget_distribution_methods" ("tenant_id", "id") ON DELETE SET NULL ("distribution_method_id");
ALTER TABLE "app"."items"
  ADD CONSTRAINT "items_purchase_unit_tenant_fk" FOREIGN KEY ("tenant_id", "purchase_unit_id")
    REFERENCES "app"."units" ("tenant_id", "id") ON DELETE SET NULL ("purchase_unit_id"),
  ADD CONSTRAINT "items_sales_unit_tenant_fk" FOREIGN KEY ("tenant_id", "sales_unit_id")
    REFERENCES "app"."units" ("tenant_id", "id") ON DELETE SET NULL ("sales_unit_id"),
  ADD CONSTRAINT "items_preferred_supplier_tenant_fk" FOREIGN KEY ("tenant_id", "preferred_supplier_id")
    REFERENCES "app"."parties" ("tenant_id", "id") ON DELETE SET NULL ("preferred_supplier_id");
ALTER TABLE "app"."item_barcodes"
  ADD CONSTRAINT "item_barcodes_unit_tenant_fk" FOREIGN KEY ("tenant_id", "unit_id")
    REFERENCES "app"."units" ("tenant_id", "id") ON DELETE SET NULL ("unit_id");

-- ── Uniqueness Prisma cannot express ────────────────────────────────────────────────────
-- One main scenario per fiscal year among those in use.
CREATE UNIQUE INDEX "budget_scenarios_main_year_key" ON "app"."budget_scenarios" ("tenant_id", "fiscal_year")
  WHERE "is_main" AND "archived_at" IS NULL;
-- One line per budget head, department and cost centre in a scenario (an empty one counts once).
CREATE UNIQUE INDEX "budget_scenario_lines_dimensions_key" ON "app"."budget_scenario_lines"
  ("tenant_id", "scenario_id", "budget_head_id", "department_id", "cost_centre_id") NULLS NOT DISTINCT;

-- ── CHECK constraints (§11.1) ───────────────────────────────────────────────────────────
ALTER TABLE "app"."budget_distribution_methods"
  ADD CONSTRAINT "budget_distribution_methods_code_check" CHECK ("code" = upper("code")),
  ADD CONSTRAINT "budget_distribution_methods_ratios_check"
    CHECK (array_length("ratios", 1) = 12 AND 0 <= ALL ("ratios"));
ALTER TABLE "app"."budget_scenarios"
  ADD CONSTRAINT "budget_scenarios_code_check" CHECK ("code" = upper("code")),
  ADD CONSTRAINT "budget_scenarios_fiscal_year_check" CHECK ("fiscal_year" BETWEEN 2000 AND 2100),
  ADD CONSTRAINT "budget_scenarios_ratio_check" CHECK ("ratio" > 0),
  ADD CONSTRAINT "budget_scenarios_total_check" CHECK ("total" >= 0),
  ADD CONSTRAINT "budget_scenarios_based_on_check" CHECK ("based_on_id" IS NULL OR "based_on_id" <> "id");
ALTER TABLE "app"."budget_scenario_lines"
  ADD CONSTRAINT "budget_scenario_lines_amount_check" CHECK ("amount" > 0),
  ADD CONSTRAINT "budget_scenario_lines_months_check" CHECK (array_length("months", 1) = 12);
ALTER TABLE "app"."items"
  ADD CONSTRAINT "items_status_check" CHECK ("status" IN ('active', 'inactive')),
  ADD CONSTRAINT "items_purchase_price_check" CHECK ("purchase_price" IS NULL OR "purchase_price" >= 0),
  ADD CONSTRAINT "items_sales_price_check" CHECK ("sales_price" IS NULL OR "sales_price" >= 0),
  ADD CONSTRAINT "items_weight_kg_check" CHECK ("weight_kg" IS NULL OR "weight_kg" >= 0);
ALTER TABLE "app"."item_units" ADD CONSTRAINT "item_units_factor_check" CHECK ("factor" > 0);
ALTER TABLE "app"."item_barcodes"
  ADD CONSTRAINT "item_barcodes_barcode_check" CHECK (length("barcode") BETWEEN 1 AND 64 AND "barcode" = btrim("barcode"));
ALTER TABLE "app"."item_warehouses"
  ADD CONSTRAINT "item_warehouses_levels_check" CHECK (
    ("min_qty" IS NULL OR "min_qty" >= 0) AND ("max_qty" IS NULL OR "max_qty" >= 0)
    AND ("reorder_point" IS NULL OR "reorder_point" >= 0)
    AND ("min_qty" IS NULL OR "max_qty" IS NULL OR "max_qty" >= "min_qty"));
ALTER TABLE "app"."item_alternatives"
  ADD CONSTRAINT "item_alternatives_match_pct_check" CHECK ("match_pct" BETWEEN 1 AND 100),
  ADD CONSTRAINT "item_alternatives_self_check" CHECK ("item_id" <> "alternative_id");
ALTER TABLE "app"."supplier_catalog_numbers"
  ADD CONSTRAINT "supplier_catalog_numbers_number_check" CHECK (length("catalog_number") BETWEEN 1 AND 60);

-- RLS, the tenant policy and the grants for the new tables (Part 10 §10.5).
SELECT platform.secure_tenant_tables();
