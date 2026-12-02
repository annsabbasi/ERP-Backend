-- Inventory transactions (Part 06 §6.6.1 inventory.stock, inventory.transfers,
-- inventory.adjustments, inventory.counts): numbered stock documents with their lines, the
-- document number counters, and the stock ledger tied to its document. Existing receipts and
-- issues become posted documents GR-/GI- numbered in the order they happened, with one line per
-- ledger line, before the ledger's new foreign key is added.
--
-- `prisma migrate dev` proposed dropping the existing *_tenant_fk constraints and the scenario
-- lines' unique index (both written in SQL); those lines were deleted.

-- CreateTable
CREATE TABLE "app"."stock_documents" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "warehouse_id" UUID NOT NULL,
    "to_warehouse_id" UUID,
    "reason" TEXT,
    "count_scope" TEXT,
    "blind" BOOLEAN NOT NULL DEFAULT false,
    "reference" TEXT,
    "note" TEXT,
    "value" DECIMAL(19,4) NOT NULL DEFAULT 0,
    "decision_remark" TEXT,
    "submitted_at" TIMESTAMPTZ(6),
    "submitted_by" UUID,
    "approved_at" TIMESTAMPTZ(6),
    "approved_by" UUID,
    "dispatched_at" TIMESTAMPTZ(6),
    "dispatched_by" UUID,
    "received_at" TIMESTAMPTZ(6),
    "received_by" UUID,
    "posted_at" TIMESTAMPTZ(6),
    "posted_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "stock_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_document_lines" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "unit_id" UUID NOT NULL,
    "factor" DECIMAL(19,6) NOT NULL DEFAULT 1,
    "quantity" DECIMAL(19,4) NOT NULL,
    "base_quantity" DECIMAL(19,4) NOT NULL,
    "unit_cost" DECIMAL(19,4),
    "received_quantity" DECIMAL(19,4),
    "expected_quantity" DECIMAL(19,4),
    "counted_quantity" DECIMAL(19,4),
    "note" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "stock_document_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."document_counters" (
    "tenant_id" UUID NOT NULL,
    "series" TEXT NOT NULL,
    "last" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "document_counters_pkey" PRIMARY KEY ("tenant_id","series")
);

-- CreateIndex
CREATE INDEX "stock_documents_tenant_id_kind_status_idx" ON "app"."stock_documents"("tenant_id", "kind", "status");

-- CreateIndex
CREATE INDEX "stock_documents_tenant_id_warehouse_id_idx" ON "app"."stock_documents"("tenant_id", "warehouse_id");

-- CreateIndex
CREATE INDEX "stock_documents_tenant_id_to_warehouse_id_idx" ON "app"."stock_documents"("tenant_id", "to_warehouse_id");

-- CreateIndex
CREATE UNIQUE INDEX "stock_documents_tenant_id_id_key" ON "app"."stock_documents"("tenant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "stock_documents_tenant_id_number_key" ON "app"."stock_documents"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "stock_document_lines_tenant_id_document_id_idx" ON "app"."stock_document_lines"("tenant_id", "document_id");

-- CreateIndex
CREATE INDEX "stock_document_lines_tenant_id_item_id_idx" ON "app"."stock_document_lines"("tenant_id", "item_id");

-- CreateIndex
CREATE INDEX "stock_document_lines_tenant_id_unit_id_idx" ON "app"."stock_document_lines"("tenant_id", "unit_id");

-- CreateIndex
CREATE UNIQUE INDEX "stock_document_lines_tenant_id_id_key" ON "app"."stock_document_lines"("tenant_id", "id");

-- AddForeignKey
ALTER TABLE "app"."stock_documents" ADD CONSTRAINT "stock_documents_tenant_id_warehouse_id_fkey" FOREIGN KEY ("tenant_id", "warehouse_id") REFERENCES "app"."warehouses"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_document_lines" ADD CONSTRAINT "stock_document_lines_tenant_id_document_id_fkey" FOREIGN KEY ("tenant_id", "document_id") REFERENCES "app"."stock_documents"("tenant_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_document_lines" ADD CONSTRAINT "stock_document_lines_tenant_id_item_id_fkey" FOREIGN KEY ("tenant_id", "item_id") REFERENCES "app"."items"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_document_lines" ADD CONSTRAINT "stock_document_lines_tenant_id_unit_id_fkey" FOREIGN KEY ("tenant_id", "unit_id") REFERENCES "app"."units"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- ── Existing receipts and issues become numbered, posted documents ─────────────────────
INSERT INTO "app"."stock_documents"
  ("id", "tenant_id", "kind", "number", "status", "warehouse_id", "reference", "note", "value",
   "posted_at", "posted_by", "created_at", "created_by", "updated_at")
SELECT d."document_id", d."tenant_id", d."kind",
       CASE d."kind" WHEN 'receipt' THEN 'GR-' ELSE 'GI-' END
         || lpad((row_number() OVER (PARTITION BY d."tenant_id", d."kind"
                                     ORDER BY d."moved_at", d."document_id"))::text, 6, '0'),
       'posted', d."warehouse_id", d."reference", d."note", d."value",
       d."moved_at", d."created_by", d."moved_at", d."created_by", d."moved_at"
FROM (
  SELECT "tenant_id", "document_id", min("kind") AS "kind",
         (array_agg("warehouse_id" ORDER BY "moved_at"))[1] AS "warehouse_id",
         max("reference") AS "reference", max("note") AS "note",
         sum(abs("quantity") * "unit_cost") AS "value", min("moved_at") AS "moved_at",
         (array_agg("created_by" ORDER BY "moved_at"))[1] AS "created_by"
  FROM "app"."stock_moves"
  GROUP BY "tenant_id", "document_id"
) d;

INSERT INTO "app"."stock_document_lines"
  ("id", "tenant_id", "document_id", "item_id", "unit_id", "factor", "quantity", "base_quantity",
   "unit_cost", "sort_order")
SELECT gen_random_uuid(), m."tenant_id", m."document_id", m."item_id", i."unit_id", 1,
       abs(m."quantity"), abs(m."quantity"), m."unit_cost",
       (row_number() OVER (PARTITION BY m."document_id" ORDER BY m."moved_at", m."id") - 1)::int
FROM "app"."stock_moves" m
JOIN "app"."items" i ON i."tenant_id" = m."tenant_id" AND i."id" = m."item_id";

INSERT INTO "app"."document_counters" ("tenant_id", "series", "last")
SELECT "tenant_id", CASE "kind" WHEN 'receipt' THEN 'GR' ELSE 'GI' END, count(*)::int
FROM "app"."stock_documents"
GROUP BY "tenant_id", "kind";

-- ── The ledger: its new kinds, and every line tied to its document ──────────────────────
ALTER TABLE "app"."stock_moves"
  DROP CONSTRAINT "stock_moves_kind_check",
  DROP CONSTRAINT "stock_moves_quantity_check",
  ADD CONSTRAINT "stock_moves_kind_check"
    CHECK ("kind" IN ('receipt', 'issue', 'transfer_out', 'transfer_in', 'adjustment', 'count')),
  ADD CONSTRAINT "stock_moves_quantity_check" CHECK (
    ("kind" IN ('receipt', 'transfer_in') AND "quantity" > 0)
    OR ("kind" IN ('issue', 'transfer_out') AND "quantity" < 0)
    OR ("kind" IN ('adjustment', 'count') AND "quantity" <> 0));
ALTER TABLE "app"."stock_moves" ADD CONSTRAINT "stock_moves_tenant_id_document_id_fkey" FOREIGN KEY ("tenant_id", "document_id") REFERENCES "app"."stock_documents"("tenant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ── Same-tenant references (QA finding F1) ───────────────────────────────────────────────
ALTER TABLE "app"."stock_documents"
  ADD CONSTRAINT "stock_documents_to_warehouse_tenant_fk" FOREIGN KEY ("tenant_id", "to_warehouse_id")
    REFERENCES "app"."warehouses" ("tenant_id", "id") ON DELETE SET NULL ("to_warehouse_id");

-- ── CHECK constraints (§11.1) ───────────────────────────────────────────────────────────
ALTER TABLE "app"."stock_documents"
  ADD CONSTRAINT "stock_documents_kind_check"
    CHECK ("kind" IN ('receipt', 'issue', 'transfer', 'adjustment', 'count')),
  ADD CONSTRAINT "stock_documents_status_check"
    CHECK ("status" IN ('draft', 'submitted', 'approved', 'dispatched', 'received', 'counting',
                        'counted', 'posted', 'cancelled')),
  ADD CONSTRAINT "stock_documents_number_check" CHECK ("number" ~ '^(GR|GI|TR|ADJ|CNT)-[0-9]{6,}$'),
  ADD CONSTRAINT "stock_documents_reason_check" CHECK ("reason" IS NULL OR "reason" IN
    ('wastage', 'damage', 'expiry', 'theft', 'found', 'correction', 'other')),
  ADD CONSTRAINT "stock_documents_count_scope_check"
    CHECK ("count_scope" IS NULL OR "count_scope" IN ('full', 'partial')),
  ADD CONSTRAINT "stock_documents_value_check" CHECK ("value" >= 0),
  ADD CONSTRAINT "stock_documents_transfer_check"
    CHECK ("to_warehouse_id" IS NULL OR "to_warehouse_id" <> "warehouse_id");
ALTER TABLE "app"."stock_document_lines"
  ADD CONSTRAINT "stock_document_lines_factor_check" CHECK ("factor" > 0),
  ADD CONSTRAINT "stock_document_lines_unit_cost_check" CHECK ("unit_cost" IS NULL OR "unit_cost" >= 0),
  ADD CONSTRAINT "stock_document_lines_counts_check" CHECK (
    ("received_quantity" IS NULL OR "received_quantity" >= 0)
    AND ("expected_quantity" IS NULL OR "expected_quantity" >= 0)
    AND ("counted_quantity" IS NULL OR "counted_quantity" >= 0));
ALTER TABLE "app"."document_counters"
  ADD CONSTRAINT "document_counters_last_check" CHECK ("last" >= 0);

-- RLS, the tenant policy and the grants for the new tables (Part 10 §10.5).
SELECT platform.secure_tenant_tables();
