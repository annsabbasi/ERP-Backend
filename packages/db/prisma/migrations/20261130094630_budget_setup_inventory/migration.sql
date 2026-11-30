-- Budget setup (finance.budgets, Part 06 §6.3) and the first inventory slice (inventory.stock,
-- Part 06 §6.6): cost centres, budget heads, department budget proposals with their lines, the
-- annual budget with its frozen lines; units, item categories, items, warehouses, the stock ledger
-- and stock balances.
--
-- `prisma migrate dev` proposed dropping the existing *_tenant_fk constraints; those lines were
-- deleted (docs/local-dev.md, "Changing the database schema").

-- CreateTable
CREATE TABLE "app"."cost_centres" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "department_id" UUID,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "cost_centres_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."budget_heads" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "description" TEXT,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "budget_heads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."budget_proposals" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "fiscal_year" INTEGER NOT NULL,
    "department_id" UUID NOT NULL,
    "title" TEXT,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "total" DECIMAL(19,4) NOT NULL DEFAULT 0,
    "submitted_at" TIMESTAMPTZ(6),
    "submitted_by" UUID,
    "decided_at" TIMESTAMPTZ(6),
    "decided_by" UUID,
    "decision_remark" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "budget_proposals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."budget_proposal_lines" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "proposal_id" UUID NOT NULL,
    "budget_head_id" UUID NOT NULL,
    "cost_centre_id" UUID,
    "amount" DECIMAL(19,4) NOT NULL,
    "justification" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "budget_proposal_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."annual_budgets" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "fiscal_year" INTEGER NOT NULL,
    "title" TEXT,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "total" DECIMAL(19,4) NOT NULL DEFAULT 0,
    "submitted_at" TIMESTAMPTZ(6),
    "submitted_by" UUID,
    "approved_at" TIMESTAMPTZ(6),
    "approved_by" UUID,
    "remark" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "annual_budgets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."annual_budget_lines" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "annual_budget_id" UUID NOT NULL,
    "proposal_id" UUID NOT NULL,
    "department_id" UUID NOT NULL,
    "budget_head_id" UUID NOT NULL,
    "amount" DECIMAL(19,4) NOT NULL,

    CONSTRAINT "annual_budget_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."units" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "decimals" INTEGER NOT NULL DEFAULT 0,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."item_categories" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "parent_id" UUID,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "item_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."items" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "category_id" UUID,
    "unit_id" UUID NOT NULL,
    "barcode" TEXT,
    "description" TEXT,
    "reorder_level" DECIMAL(19,4),
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."warehouses" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'warehouse',
    "branch_id" UUID,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "warehouses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_moves" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "item_id" UUID NOT NULL,
    "warehouse_id" UUID NOT NULL,
    "quantity" DECIMAL(19,4) NOT NULL,
    "unit_cost" DECIMAL(19,4) NOT NULL,
    "reference" TEXT,
    "note" TEXT,
    "moved_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,

    CONSTRAINT "stock_moves_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_balances" (
    "tenant_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "warehouse_id" UUID NOT NULL,
    "quantity" DECIMAL(19,4) NOT NULL DEFAULT 0,
    "average_cost" DECIMAL(19,4) NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_balances_pkey" PRIMARY KEY ("tenant_id","item_id","warehouse_id")
);

-- CreateIndex
CREATE INDEX "cost_centres_tenant_id_department_id_idx" ON "app"."cost_centres"("tenant_id", "department_id");

-- CreateIndex
CREATE UNIQUE INDEX "cost_centres_tenant_id_id_key" ON "app"."cost_centres"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "cost_centres_tenant_id_code_key" ON "app"."cost_centres"("tenant_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "budget_heads_tenant_id_id_key" ON "app"."budget_heads"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "budget_heads_tenant_id_code_key" ON "app"."budget_heads"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "budget_proposals_tenant_id_fiscal_year_status_idx" ON "app"."budget_proposals"("tenant_id", "fiscal_year", "status");

-- CreateIndex
CREATE UNIQUE INDEX "budget_proposals_tenant_id_id_key" ON "app"."budget_proposals"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "budget_proposals_tenant_id_fiscal_year_department_id_key" ON "app"."budget_proposals"("tenant_id", "fiscal_year", "department_id");

-- CreateIndex
CREATE INDEX "budget_proposal_lines_tenant_id_proposal_id_idx" ON "app"."budget_proposal_lines"("tenant_id", "proposal_id");

-- CreateIndex
CREATE INDEX "budget_proposal_lines_tenant_id_budget_head_id_idx" ON "app"."budget_proposal_lines"("tenant_id", "budget_head_id");

-- CreateIndex
CREATE INDEX "budget_proposal_lines_tenant_id_cost_centre_id_idx" ON "app"."budget_proposal_lines"("tenant_id", "cost_centre_id");

-- CreateIndex
CREATE UNIQUE INDEX "budget_proposal_lines_tenant_id_id_key" ON "app"."budget_proposal_lines"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "annual_budgets_tenant_id_id_key" ON "app"."annual_budgets"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "annual_budgets_tenant_id_fiscal_year_key" ON "app"."annual_budgets"("tenant_id", "fiscal_year");

-- CreateIndex
CREATE INDEX "annual_budget_lines_tenant_id_annual_budget_id_idx" ON "app"."annual_budget_lines"("tenant_id", "annual_budget_id");

-- CreateIndex
CREATE INDEX "annual_budget_lines_tenant_id_proposal_id_idx" ON "app"."annual_budget_lines"("tenant_id", "proposal_id");

-- CreateIndex
CREATE INDEX "annual_budget_lines_tenant_id_department_id_idx" ON "app"."annual_budget_lines"("tenant_id", "department_id");

-- CreateIndex
CREATE INDEX "annual_budget_lines_tenant_id_budget_head_id_idx" ON "app"."annual_budget_lines"("tenant_id", "budget_head_id");

-- CreateIndex
CREATE UNIQUE INDEX "annual_budget_lines_tenant_id_id_key" ON "app"."annual_budget_lines"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "units_tenant_id_id_key" ON "app"."units"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "units_tenant_id_code_key" ON "app"."units"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "item_categories_tenant_id_parent_id_idx" ON "app"."item_categories"("tenant_id", "parent_id");

-- CreateIndex
CREATE UNIQUE INDEX "item_categories_tenant_id_id_key" ON "app"."item_categories"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "item_categories_tenant_id_code_key" ON "app"."item_categories"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "items_tenant_id_name_id_idx" ON "app"."items"("tenant_id", "name", "id");

-- CreateIndex
CREATE INDEX "items_tenant_id_category_id_idx" ON "app"."items"("tenant_id", "category_id");

-- CreateIndex
CREATE INDEX "items_tenant_id_unit_id_idx" ON "app"."items"("tenant_id", "unit_id");

-- CreateIndex
CREATE INDEX "items_tenant_id_barcode_idx" ON "app"."items"("tenant_id", "barcode");

-- CreateIndex
CREATE UNIQUE INDEX "items_tenant_id_id_key" ON "app"."items"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "items_tenant_id_code_key" ON "app"."items"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "warehouses_tenant_id_branch_id_idx" ON "app"."warehouses"("tenant_id", "branch_id");

-- CreateIndex
CREATE UNIQUE INDEX "warehouses_tenant_id_id_key" ON "app"."warehouses"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "warehouses_tenant_id_code_key" ON "app"."warehouses"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "stock_moves_tenant_id_item_id_moved_at_idx" ON "app"."stock_moves"("tenant_id", "item_id", "moved_at");

-- CreateIndex
CREATE INDEX "stock_moves_tenant_id_warehouse_id_moved_at_idx" ON "app"."stock_moves"("tenant_id", "warehouse_id", "moved_at");

-- CreateIndex
CREATE INDEX "stock_moves_tenant_id_document_id_idx" ON "app"."stock_moves"("tenant_id", "document_id");

-- CreateIndex
CREATE UNIQUE INDEX "stock_moves_tenant_id_id_key" ON "app"."stock_moves"("tenant_id", "id");

-- CreateIndex
CREATE INDEX "stock_balances_tenant_id_warehouse_id_idx" ON "app"."stock_balances"("tenant_id", "warehouse_id");

-- AddForeignKey
ALTER TABLE "app"."budget_proposals" ADD CONSTRAINT "budget_proposals_tenant_id_department_id_fkey" FOREIGN KEY ("tenant_id", "department_id") REFERENCES "app"."departments"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."budget_proposal_lines" ADD CONSTRAINT "budget_proposal_lines_tenant_id_proposal_id_fkey" FOREIGN KEY ("tenant_id", "proposal_id") REFERENCES "app"."budget_proposals"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."budget_proposal_lines" ADD CONSTRAINT "budget_proposal_lines_tenant_id_budget_head_id_fkey" FOREIGN KEY ("tenant_id", "budget_head_id") REFERENCES "app"."budget_heads"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."annual_budget_lines" ADD CONSTRAINT "annual_budget_lines_tenant_id_annual_budget_id_fkey" FOREIGN KEY ("tenant_id", "annual_budget_id") REFERENCES "app"."annual_budgets"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."annual_budget_lines" ADD CONSTRAINT "annual_budget_lines_tenant_id_proposal_id_fkey" FOREIGN KEY ("tenant_id", "proposal_id") REFERENCES "app"."budget_proposals"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."annual_budget_lines" ADD CONSTRAINT "annual_budget_lines_tenant_id_department_id_fkey" FOREIGN KEY ("tenant_id", "department_id") REFERENCES "app"."departments"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."annual_budget_lines" ADD CONSTRAINT "annual_budget_lines_tenant_id_budget_head_id_fkey" FOREIGN KEY ("tenant_id", "budget_head_id") REFERENCES "app"."budget_heads"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."items" ADD CONSTRAINT "items_tenant_id_unit_id_fkey" FOREIGN KEY ("tenant_id", "unit_id") REFERENCES "app"."units"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_moves" ADD CONSTRAINT "stock_moves_tenant_id_item_id_fkey" FOREIGN KEY ("tenant_id", "item_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_moves" ADD CONSTRAINT "stock_moves_tenant_id_warehouse_id_fkey" FOREIGN KEY ("tenant_id", "warehouse_id") REFERENCES "app"."warehouses"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_balances" ADD CONSTRAINT "stock_balances_tenant_id_item_id_fkey" FOREIGN KEY ("tenant_id", "item_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_balances" ADD CONSTRAINT "stock_balances_tenant_id_warehouse_id_fkey" FOREIGN KEY ("tenant_id", "warehouse_id") REFERENCES "app"."warehouses"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ── Same-tenant references (QA finding F1) ───────────────────────────────────────────────
ALTER TABLE "app"."cost_centres"
  ADD CONSTRAINT "cost_centres_department_tenant_fk" FOREIGN KEY ("tenant_id", "department_id")
    REFERENCES "app"."departments" ("tenant_id", "id") ON DELETE SET NULL ("department_id");
ALTER TABLE "app"."budget_proposal_lines"
  ADD CONSTRAINT "budget_proposal_lines_cost_centre_tenant_fk" FOREIGN KEY ("tenant_id", "cost_centre_id")
    REFERENCES "app"."cost_centres" ("tenant_id", "id") ON DELETE SET NULL ("cost_centre_id");
ALTER TABLE "app"."item_categories"
  ADD CONSTRAINT "item_categories_parent_tenant_fk" FOREIGN KEY ("tenant_id", "parent_id")
    REFERENCES "app"."item_categories" ("tenant_id", "id") ON DELETE SET NULL ("parent_id");
ALTER TABLE "app"."items"
  ADD CONSTRAINT "items_category_tenant_fk" FOREIGN KEY ("tenant_id", "category_id")
    REFERENCES "app"."item_categories" ("tenant_id", "id") ON DELETE SET NULL ("category_id");
ALTER TABLE "app"."warehouses"
  ADD CONSTRAINT "warehouses_branch_tenant_fk" FOREIGN KEY ("tenant_id", "branch_id")
    REFERENCES "app"."branches" ("tenant_id", "id") ON DELETE SET NULL ("branch_id");

-- ── CHECK constraints (§11.1) ───────────────────────────────────────────────────────────
ALTER TABLE "app"."cost_centres" ADD CONSTRAINT "cost_centres_code_check" CHECK ("code" = upper("code"));
ALTER TABLE "app"."budget_heads"
  ADD CONSTRAINT "budget_heads_code_check" CHECK ("code" = upper("code")),
  ADD CONSTRAINT "budget_heads_kind_check" CHECK ("kind" IN ('expense', 'income', 'capital'));
ALTER TABLE "app"."budget_proposals"
  ADD CONSTRAINT "budget_proposals_status_check" CHECK ("status" IN ('draft', 'submitted', 'approved', 'returned')),
  ADD CONSTRAINT "budget_proposals_fiscal_year_check" CHECK ("fiscal_year" BETWEEN 2000 AND 2100),
  ADD CONSTRAINT "budget_proposals_total_check" CHECK ("total" >= 0);
ALTER TABLE "app"."budget_proposal_lines" ADD CONSTRAINT "budget_proposal_lines_amount_check" CHECK ("amount" > 0);
ALTER TABLE "app"."annual_budgets"
  ADD CONSTRAINT "annual_budgets_status_check" CHECK ("status" IN ('draft', 'submitted', 'approved')),
  ADD CONSTRAINT "annual_budgets_fiscal_year_check" CHECK ("fiscal_year" BETWEEN 2000 AND 2100);
ALTER TABLE "app"."annual_budget_lines" ADD CONSTRAINT "annual_budget_lines_amount_check" CHECK ("amount" > 0);
ALTER TABLE "app"."units"
  ADD CONSTRAINT "units_code_check" CHECK ("code" = upper("code")),
  ADD CONSTRAINT "units_decimals_check" CHECK ("decimals" BETWEEN 0 AND 4);
ALTER TABLE "app"."item_categories" ADD CONSTRAINT "item_categories_code_check" CHECK ("code" = upper("code"));
ALTER TABLE "app"."items"
  ADD CONSTRAINT "items_code_check" CHECK ("code" = upper("code")),
  ADD CONSTRAINT "items_type_check" CHECK ("type" IN ('stock', 'ingredient', 'finished', 'consumable', 'service')),
  ADD CONSTRAINT "items_reorder_level_check" CHECK ("reorder_level" IS NULL OR "reorder_level" >= 0);
ALTER TABLE "app"."warehouses"
  ADD CONSTRAINT "warehouses_code_check" CHECK ("code" = upper("code")),
  ADD CONSTRAINT "warehouses_type_check" CHECK ("type" IN ('warehouse', 'store', 'kitchen', 'shop'));
ALTER TABLE "app"."stock_moves"
  ADD CONSTRAINT "stock_moves_kind_check" CHECK ("kind" IN ('receipt', 'issue')),
  ADD CONSTRAINT "stock_moves_quantity_check" CHECK (("kind" = 'receipt' AND "quantity" > 0) OR ("kind" = 'issue' AND "quantity" < 0)),
  ADD CONSTRAINT "stock_moves_unit_cost_check" CHECK ("unit_cost" >= 0);
ALTER TABLE "app"."stock_balances"
  ADD CONSTRAINT "stock_balances_quantity_check" CHECK ("quantity" >= 0),
  ADD CONSTRAINT "stock_balances_average_cost_check" CHECK ("average_cost" >= 0);

-- The stock ledger is history: rows are added, never changed or removed.
COMMENT ON TABLE "app"."stock_moves" IS 'Stock ledger (Part 06 §6.6). @append-only';
CREATE TRIGGER "append_only" BEFORE UPDATE OR DELETE ON "app"."stock_moves"
  FOR EACH ROW EXECUTE FUNCTION "platform"."refuse_change"();
CREATE TRIGGER "append_only_truncate" BEFORE TRUNCATE ON "app"."stock_moves"
  FOR EACH STATEMENT EXECUTE FUNCTION "platform"."refuse_change"();

-- ── Row-Level Security and app_user grants on the new tables (§10.5.3) ────────────────────
SELECT platform.secure_tenant_tables();
