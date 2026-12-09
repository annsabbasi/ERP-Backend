-- schema.prisma declares these objects but no earlier migration creates them,
-- so a database built from the migrations fails every query that selects them
-- (employees.expiryDate breaks every employee read). Additive only.

CREATE TYPE "InventoryTransactionType" AS ENUM ('RECEIPT', 'ISSUE', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT');

ALTER TYPE "AccountDeterminationArea" ADD VALUE IF NOT EXISTS 'PRODUCTION';
ALTER TYPE "AccountDeterminationArea" ADD VALUE IF NOT EXISTS 'PROJECTS';
ALTER TYPE "AccountDeterminationArea" ADD VALUE IF NOT EXISTS 'SERVICE';

ALTER TABLE "employees" ADD COLUMN IF NOT EXISTS "expiryDate" TIMESTAMP(3);

ALTER TABLE "inventory_items" ADD COLUMN IF NOT EXISTS "averageCost" DECIMAL(19,4) NOT NULL DEFAULT 0;

CREATE TABLE "inventory_transactions" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "type" "InventoryTransactionType" NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitCost" DECIMAL(19,4) NOT NULL,
    "totalCost" DECIMAL(19,4) NOT NULL,
    "sourceDocType" TEXT,
    "sourceDocId" TEXT,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inventory_transactions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "inventory_transactions_companyId_idx" ON "inventory_transactions"("companyId");
CREATE INDEX "inventory_transactions_productId_idx" ON "inventory_transactions"("productId");
CREATE INDEX "inventory_transactions_sourceDocType_sourceDocId_idx" ON "inventory_transactions"("sourceDocType", "sourceDocId");

ALTER TABLE "inventory_transactions" ADD CONSTRAINT "inventory_transactions_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "inventory_transactions" ADD CONSTRAINT "inventory_transactions_companyId_productId_fkey" FOREIGN KEY ("companyId", "productId") REFERENCES "products"("companyId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER INDEX IF EXISTS "leave_requests_company_status_dates_idx" RENAME TO "leave_requests_companyId_status_startDate_endDate_idx";
