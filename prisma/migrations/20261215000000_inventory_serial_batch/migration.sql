-- CreateEnum
CREATE TYPE "SerialBatchStatus" AS ENUM ('RELEASED', 'NOT_ACCESSIBLE', 'LOCKED');

-- CreateEnum
CREATE TYPE "SerialBatchDirection" AS ENUM ('IN', 'OUT');

-- CreateTable
CREATE TABLE "item_serials" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "systemNo" INTEGER NOT NULL,
    "serialNo" TEXT NOT NULL,
    "mfrSerialNo" TEXT,
    "lotNo" TEXT,
    "warehouseId" TEXT,
    "inStock" BOOLEAN NOT NULL DEFAULT false,
    "status" "SerialBatchStatus" NOT NULL DEFAULT 'RELEASED',
    "admissionDate" TIMESTAMP(3),
    "manufacturingDate" TIMESTAMP(3),
    "expirationDate" TIMESTAMP(3),
    "mfrWarrantyStart" TIMESTAMP(3),
    "mfrWarrantyEnd" TIMESTAMP(3),
    "location" TEXT,
    "details" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "item_serials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "item_batches" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "systemNo" INTEGER NOT NULL,
    "batchNo" TEXT NOT NULL,
    "attribute1" TEXT,
    "attribute2" TEXT,
    "status" "SerialBatchStatus" NOT NULL DEFAULT 'RELEASED',
    "admissionDate" TIMESTAMP(3),
    "manufacturingDate" TIMESTAMP(3),
    "expirationDate" TIMESTAMP(3),
    "details" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "item_batches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "item_batch_quantities" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "warehouseId" TEXT NOT NULL,
    "quantity" DECIMAL(19,6) NOT NULL DEFAULT 0,
    "committed" DECIMAL(19,6) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "item_batch_quantities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "serial_batch_allocations" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "documentLineId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "warehouseId" TEXT NOT NULL,
    "serialId" TEXT,
    "batchId" TEXT,
    "quantity" DECIMAL(19,6) NOT NULL,
    "direction" "SerialBatchDirection" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "serial_batch_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "item_serials_companyId_idx" ON "item_serials"("companyId");

-- CreateIndex
CREATE INDEX "item_serials_itemId_idx" ON "item_serials"("itemId");

-- CreateIndex
CREATE INDEX "item_serials_warehouseId_idx" ON "item_serials"("warehouseId");

-- CreateIndex
CREATE UNIQUE INDEX "item_serials_companyId_itemId_serialNo_key" ON "item_serials"("companyId", "itemId", "serialNo");

-- CreateIndex
CREATE UNIQUE INDEX "item_serials_companyId_itemId_systemNo_key" ON "item_serials"("companyId", "itemId", "systemNo");

-- CreateIndex
CREATE INDEX "item_batches_companyId_idx" ON "item_batches"("companyId");

-- CreateIndex
CREATE INDEX "item_batches_itemId_idx" ON "item_batches"("itemId");

-- CreateIndex
CREATE UNIQUE INDEX "item_batches_companyId_itemId_batchNo_key" ON "item_batches"("companyId", "itemId", "batchNo");

-- CreateIndex
CREATE UNIQUE INDEX "item_batches_companyId_itemId_systemNo_key" ON "item_batches"("companyId", "itemId", "systemNo");

-- CreateIndex
CREATE INDEX "item_batch_quantities_companyId_idx" ON "item_batch_quantities"("companyId");

-- CreateIndex
CREATE INDEX "item_batch_quantities_warehouseId_idx" ON "item_batch_quantities"("warehouseId");

-- CreateIndex
CREATE UNIQUE INDEX "item_batch_quantities_batchId_warehouseId_key" ON "item_batch_quantities"("batchId", "warehouseId");

-- CreateIndex
CREATE INDEX "serial_batch_allocations_companyId_documentType_documentId_idx" ON "serial_batch_allocations"("companyId", "documentType", "documentId");

-- CreateIndex
CREATE INDEX "serial_batch_allocations_itemId_idx" ON "serial_batch_allocations"("itemId");

-- CreateIndex
CREATE INDEX "serial_batch_allocations_serialId_idx" ON "serial_batch_allocations"("serialId");

-- CreateIndex
CREATE INDEX "serial_batch_allocations_batchId_idx" ON "serial_batch_allocations"("batchId");

-- AddForeignKey
ALTER TABLE "item_serials" ADD CONSTRAINT "item_serials_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_serials" ADD CONSTRAINT "item_serials_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_serials" ADD CONSTRAINT "item_serials_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "warehouses"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_batches" ADD CONSTRAINT "item_batches_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_batches" ADD CONSTRAINT "item_batches_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_batch_quantities" ADD CONSTRAINT "item_batch_quantities_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_batch_quantities" ADD CONSTRAINT "item_batch_quantities_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "item_batches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_batch_quantities" ADD CONSTRAINT "item_batch_quantities_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "warehouses"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serial_batch_allocations" ADD CONSTRAINT "serial_batch_allocations_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serial_batch_allocations" ADD CONSTRAINT "serial_batch_allocations_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serial_batch_allocations" ADD CONSTRAINT "serial_batch_allocations_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "warehouses"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serial_batch_allocations" ADD CONSTRAINT "serial_batch_allocations_serialId_fkey" FOREIGN KEY ("serialId") REFERENCES "item_serials"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serial_batch_allocations" ADD CONSTRAINT "serial_batch_allocations_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "item_batches"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

