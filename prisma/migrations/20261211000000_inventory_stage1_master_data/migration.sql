DROP TABLE IF EXISTS "item_prices" CASCADE;
DROP TABLE IF EXISTS "item_warehouses" CASCADE;
DROP TABLE IF EXISTS "item_property_definitions" CASCADE;
DROP TABLE IF EXISTS "uom_group_lines" CASCADE;
DROP TABLE IF EXISTS "uom_groups" CASCADE;
DROP TABLE IF EXISTS "units_of_measure" CASCADE;
DROP TABLE IF EXISTS "price_lists" CASCADE;
DROP TABLE IF EXISTS "item_groups" CASCADE;
DROP TABLE IF EXISTS "warehouses" CASCADE;
DROP TABLE IF EXISTS "manufacturers" CASCADE;
DROP TABLE IF EXISTS "shipping_types" CASCADE;
DROP TABLE IF EXISTS "customs_groups" CASCADE;

ALTER TABLE "products"
  DROP COLUMN IF EXISTS "activeFrom",
  DROP COLUMN IF EXISTS "activeTo",
  DROP COLUMN IF EXISTS "additionalIdentifier",
  DROP COLUMN IF EXISTS "barCode",
  DROP COLUMN IF EXISTS "checkingRule",
  DROP COLUMN IF EXISTS "commodityClassification",
  DROP COLUMN IF EXISTS "customsGroupId",
  DROP COLUMN IF EXISTS "defaultWarehouseId",
  DROP COLUMN IF EXISTS "foreignName",
  DROP COLUMN IF EXISTS "glAccountsBy",
  DROP COLUMN IF EXISTS "inactiveFrom",
  DROP COLUMN IF EXISTS "inactiveTo",
  DROP COLUMN IF EXISTS "inventoryUomName",
  DROP COLUMN IF EXISTS "inventoryWeight",
  DROP COLUMN IF EXISTS "isInventoryItem",
  DROP COLUMN IF EXISTS "isPhantom",
  DROP COLUMN IF EXISTS "isPurchaseItem",
  DROP COLUMN IF EXISTS "isSalesItem",
  DROP COLUMN IF EXISTS "issueMethod",
  DROP COLUMN IF EXISTS "itemCode",
  DROP COLUMN IF EXISTS "itemCost",
  DROP COLUMN IF EXISTS "itemGroupId",
  DROP COLUMN IF EXISTS "itemType",
  DROP COLUMN IF EXISTS "leadTimeDays",
  DROP COLUMN IF EXISTS "linkedResourceId",
  DROP COLUMN IF EXISTS "manageByWarehouse",
  DROP COLUMN IF EXISTS "manageItemBy",
  DROP COLUMN IF EXISTS "manufacturerId",
  DROP COLUMN IF EXISTS "maxInventory",
  DROP COLUMN IF EXISTS "mfrCatalogNo",
  DROP COLUMN IF EXISTS "minInventory",
  DROP COLUMN IF EXISTS "minimumOrderQty",
  DROP COLUMN IF EXISTS "noDiscountGroups",
  DROP COLUMN IF EXISTS "orderInterval",
  DROP COLUMN IF EXISTS "orderMultiple",
  DROP COLUMN IF EXISTS "planningMethod",
  DROP COLUMN IF EXISTS "preferredVendorId",
  DROP COLUMN IF EXISTS "procurementMethod",
  DROP COLUMN IF EXISTS "properties",
  DROP COLUMN IF EXISTS "purchaseFactor1",
  DROP COLUMN IF EXISTS "purchaseFactor2",
  DROP COLUMN IF EXISTS "purchaseFactor3",
  DROP COLUMN IF EXISTS "purchaseFactor4",
  DROP COLUMN IF EXISTS "purchaseHeight",
  DROP COLUMN IF EXISTS "purchaseItemsPerUnit",
  DROP COLUMN IF EXISTS "purchaseLength",
  DROP COLUMN IF EXISTS "purchasePackagingUomName",
  DROP COLUMN IF EXISTS "purchaseQtyPerPackage",
  DROP COLUMN IF EXISTS "purchaseTaxCodeId",
  DROP COLUMN IF EXISTS "purchaseUomName",
  DROP COLUMN IF EXISTS "purchaseWeight",
  DROP COLUMN IF EXISTS "purchaseWidth",
  DROP COLUMN IF EXISTS "qrCodeSource",
  DROP COLUMN IF EXISTS "remarks",
  DROP COLUMN IF EXISTS "requiredInventory",
  DROP COLUMN IF EXISTS "salesFactor1",
  DROP COLUMN IF EXISTS "salesFactor2",
  DROP COLUMN IF EXISTS "salesFactor3",
  DROP COLUMN IF EXISTS "salesFactor4",
  DROP COLUMN IF EXISTS "salesHeight",
  DROP COLUMN IF EXISTS "salesItemsPerUnit",
  DROP COLUMN IF EXISTS "salesLength",
  DROP COLUMN IF EXISTS "salesPackagingUomName",
  DROP COLUMN IF EXISTS "salesQtyPerPackage",
  DROP COLUMN IF EXISTS "salesTaxCodeId",
  DROP COLUMN IF EXISTS "salesUomName",
  DROP COLUMN IF EXISTS "salesWeight",
  DROP COLUMN IF EXISTS "salesWidth",
  DROP COLUMN IF EXISTS "serialBatchMethod",
  DROP COLUMN IF EXISTS "seriesId",
  DROP COLUMN IF EXISTS "shippingTypeId",
  DROP COLUMN IF EXISTS "standardItemId",
  DROP COLUMN IF EXISTS "status",
  DROP COLUMN IF EXISTS "statusRemarks",
  DROP COLUMN IF EXISTS "toleranceDays",
  DROP COLUMN IF EXISTS "uomGroupId",
  DROP COLUMN IF EXISTS "valuationMethod",
  DROP COLUMN IF EXISTS "withholdingTaxLiable";

DROP INDEX IF EXISTS "products_companyId_barCode_idx";
DROP INDEX IF EXISTS "products_companyId_itemGroupId_idx";
DROP INDEX IF EXISTS "products_companyId_itemCode_key";

DROP TYPE IF EXISTS "ItemGlAccountsBy";
DROP TYPE IF EXISTS "ItemIssueMethod";
DROP TYPE IF EXISTS "ItemManageBy";
DROP TYPE IF EXISTS "ItemPlanningMethod";
DROP TYPE IF EXISTS "ItemProcurementMethod";
DROP TYPE IF EXISTS "ItemStatus";
DROP TYPE IF EXISTS "ItemType";
DROP TYPE IF EXISTS "ItemValuationMethod";

CREATE TYPE "ItemType" AS ENUM ('ITEM', 'LABOR', 'TRAVEL', 'FIXED_ASSET');

CREATE TYPE "ItemStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'ADVANCED');

CREATE TYPE "ItemManageBy" AS ENUM ('NONE', 'SERIAL', 'BATCH');

CREATE TYPE "ItemGlMethod" AS ENUM ('ITEM_GROUP', 'WAREHOUSE', 'ITEM_LEVEL');

CREATE TYPE "ItemValuationMethod" AS ENUM ('MOVING_AVERAGE', 'STANDARD', 'FIFO');

ALTER TABLE "products" ADD COLUMN     "activeFrom" TIMESTAMP(3),
ADD COLUMN     "activeTo" TIMESTAMP(3),
ADD COLUMN     "additionalIdentifier" TEXT,
ADD COLUMN     "adjustmentAccountId" TEXT,
ADD COLUMN     "checkingRule" TEXT,
ADD COLUMN     "cogsAccountId" TEXT,
ADD COLUMN     "commodityClass" TEXT,
ADD COLUMN     "customsGroupId" TEXT,
ADD COLUMN     "defaultWarehouseId" TEXT,
ADD COLUMN     "fixedAssetClassId" TEXT,
ADD COLUMN     "foreignName" TEXT,
ADD COLUMN     "glMethod" "ItemGlMethod" NOT NULL DEFAULT 'WAREHOUSE',
ADD COLUMN     "inventoryAccountId" TEXT,
ADD COLUMN     "inventoryUomId" TEXT,
ADD COLUMN     "inventoryWeight" DECIMAL(19,6),
ADD COLUMN     "isInventoryItem" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "isPhantom" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isPurchaseItem" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "isSalesItem" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "issueMethod" TEXT NOT NULL DEFAULT 'BACKFLUSH',
ADD COLUMN     "itemCode" TEXT,
ADD COLUMN     "itemGroupId" TEXT,
ADD COLUMN     "itemType" "ItemType" NOT NULL DEFAULT 'ITEM',
ADD COLUMN     "itemsPerPurchaseUnit" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "itemsPerSalesUnit" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "leadTimeDays" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "linkedResource" TEXT,
ADD COLUMN     "manageBy" "ItemManageBy" NOT NULL DEFAULT 'NONE',
ADD COLUMN     "manageByWarehouse" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "manufacturerId" TEXT,
ADD COLUMN     "maxStock" DECIMAL(19,6) NOT NULL DEFAULT 0,
ADD COLUMN     "mfrCatalogNo" TEXT,
ADD COLUMN     "minOrderQty" DECIMAL(19,6) NOT NULL DEFAULT 0,
ADD COLUMN     "minStock" DECIMAL(19,6) NOT NULL DEFAULT 0,
ADD COLUMN     "noDiscountGroups" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "orderInterval" TEXT,
ADD COLUMN     "orderMultiple" DECIMAL(19,6) NOT NULL DEFAULT 0,
ADD COLUMN     "planningMethod" TEXT NOT NULL DEFAULT 'NONE',
ADD COLUMN     "preferredVendorId" TEXT,
ADD COLUMN     "priceDifferenceAccountId" TEXT,
ADD COLUMN     "procurementMethod" TEXT NOT NULL DEFAULT 'BUY',
ADD COLUMN     "properties" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
ADD COLUMN     "purchaseFactor1" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "purchaseFactor2" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "purchaseFactor3" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "purchaseFactor4" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "purchaseHeight" DECIMAL(19,6),
ADD COLUMN     "purchaseLength" DECIMAL(19,6),
ADD COLUMN     "purchaseLengthUnitId" TEXT,
ADD COLUMN     "purchasePackUomId" TEXT,
ADD COLUMN     "purchaseQtyPerPackage" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "purchaseTaxCodeId" TEXT,
ADD COLUMN     "purchaseUomId" TEXT,
ADD COLUMN     "purchaseVolume" DECIMAL(19,6),
ADD COLUMN     "purchaseVolumeUnit" TEXT,
ADD COLUMN     "purchaseWeight" DECIMAL(19,6),
ADD COLUMN     "purchaseWeightUnitId" TEXT,
ADD COLUMN     "purchaseWidth" DECIMAL(19,6),
ADD COLUMN     "qrCodeSource" TEXT,
ADD COLUMN     "remarks" TEXT,
ADD COLUMN     "requiredStock" DECIMAL(19,6) NOT NULL DEFAULT 0,
ADD COLUMN     "salesFactor1" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "salesFactor2" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "salesFactor3" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "salesFactor4" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "salesHeight" DECIMAL(19,6),
ADD COLUMN     "salesLength" DECIMAL(19,6),
ADD COLUMN     "salesLengthUnitId" TEXT,
ADD COLUMN     "salesPackUomId" TEXT,
ADD COLUMN     "salesQtyPerPackage" DECIMAL(19,6) NOT NULL DEFAULT 1,
ADD COLUMN     "salesTaxCodeId" TEXT,
ADD COLUMN     "salesUomId" TEXT,
ADD COLUMN     "salesVolume" DECIMAL(19,6),
ADD COLUMN     "salesVolumeUnit" TEXT,
ADD COLUMN     "salesWeight" DECIMAL(19,6),
ADD COLUMN     "salesWeightUnitId" TEXT,
ADD COLUMN     "salesWidth" DECIMAL(19,6),
ADD COLUMN     "shippingTypeId" TEXT,
ADD COLUMN     "standardCost" DECIMAL(19,4) NOT NULL DEFAULT 0,
ADD COLUMN     "standardItemId" TEXT,
ADD COLUMN     "status" "ItemStatus" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN     "toleranceDays" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "uomGroupId" TEXT,
ADD COLUMN     "valuationMethod" "ItemValuationMethod" NOT NULL DEFAULT 'MOVING_AVERAGE',
ADD COLUMN     "withholdingTaxLiable" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "item_groups" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "defaultValuationMethod" "ItemValuationMethod" NOT NULL DEFAULT 'MOVING_AVERAGE',
    "glMethod" "ItemGlMethod" NOT NULL DEFAULT 'WAREHOUSE',
    "inventoryAccountId" TEXT,
    "cogsAccountId" TEXT,
    "adjustmentAccountId" TEXT,
    "priceDifferenceAccountId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "item_groups_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "warehouses" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "street" TEXT,
    "block" TEXT,
    "city" TEXT,
    "zipCode" TEXT,
    "state" TEXT,
    "country" TEXT,
    "isDropShip" BOOLEAN NOT NULL DEFAULT false,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "branchId" TEXT,
    "inventoryAccountId" TEXT,
    "cogsAccountId" TEXT,
    "adjustmentAccountId" TEXT,
    "priceDifferenceAccountId" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "warehouses_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "units_of_measure" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "length" DECIMAL(19,6),
    "width" DECIMAL(19,6),
    "height" DECIMAL(19,6),
    "volume" DECIMAL(19,6),
    "weight" DECIMAL(19,6),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "units_of_measure_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "uom_groups" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "baseUomId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "uom_groups_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "uom_group_lines" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "uomGroupId" TEXT NOT NULL,
    "altUomId" TEXT NOT NULL,
    "altQty" DECIMAL(19,6) NOT NULL DEFAULT 1,
    "baseQty" DECIMAL(19,6) NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "uom_group_lines_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "length_units" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "factor" DECIMAL(19,6) NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "length_units_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "weight_units" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "factor" DECIMAL(19,6) NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "weight_units_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "manufacturers" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "manufacturers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "shipping_types" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shipping_types_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "customs_groups" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "percent" DECIMAL(7,4) NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customs_groups_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "package_types" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "package_types_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "inventory_locations" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_locations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "inventory_cycles" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "frequency" TEXT NOT NULL DEFAULT 'MONTHLY',
    "day" INTEGER,
    "time" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_cycles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "item_property_definitions" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "item_property_definitions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bp_property_definitions" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bp_property_definitions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "item_warehouses" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "warehouseId" TEXT NOT NULL,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "minStock" DECIMAL(19,6) NOT NULL DEFAULT 0,
    "maxStock" DECIMAL(19,6) NOT NULL DEFAULT 0,
    "requiredStock" DECIMAL(19,6) NOT NULL DEFAULT 0,
    "onHand" DECIMAL(19,6) NOT NULL DEFAULT 0,
    "committed" DECIMAL(19,6) NOT NULL DEFAULT 0,
    "ordered" DECIMAL(19,6) NOT NULL DEFAULT 0,
    "avgCost" DECIMAL(19,4) NOT NULL DEFAULT 0,
    "inventoryAccountId" TEXT,
    "cogsAccountId" TEXT,
    "adjustmentAccountId" TEXT,
    "priceDifferenceAccountId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "item_warehouses_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "item_barcodes" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "uomId" TEXT,
    "barcode" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "item_barcodes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "item_attachments" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT,
    "sizeBytes" INTEGER NOT NULL DEFAULT 0,
    "uploadedById" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "item_attachments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "alternative_items" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "altItemId" TEXT NOT NULL,
    "matchFactor" DECIMAL(7,4) NOT NULL DEFAULT 100,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "alternative_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bp_catalog_numbers" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "bpId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "catalogNo" TEXT NOT NULL,
    "description" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bp_catalog_numbers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "price_lists" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "basePriceListId" TEXT,
    "factor" DECIMAL(19,6) NOT NULL DEFAULT 1,
    "roundingMethod" TEXT NOT NULL DEFAULT 'NONE',
    "currencyId" TEXT,
    "isGross" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "price_lists_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "price_list_items" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "priceListId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "uomId" TEXT,
    "price" DECIMAL(19,4) NOT NULL DEFAULT 0,
    "currencyId" TEXT,
    "isManual" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "price_list_items_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "item_groups_companyId_idx" ON "item_groups"("companyId");

CREATE UNIQUE INDEX "item_groups_companyId_code_key" ON "item_groups"("companyId", "code");

CREATE INDEX "warehouses_companyId_idx" ON "warehouses"("companyId");

CREATE UNIQUE INDEX "warehouses_companyId_code_key" ON "warehouses"("companyId", "code");

CREATE INDEX "units_of_measure_companyId_idx" ON "units_of_measure"("companyId");

CREATE UNIQUE INDEX "units_of_measure_companyId_code_key" ON "units_of_measure"("companyId", "code");

CREATE INDEX "uom_groups_companyId_idx" ON "uom_groups"("companyId");

CREATE UNIQUE INDEX "uom_groups_companyId_code_key" ON "uom_groups"("companyId", "code");

CREATE INDEX "uom_group_lines_companyId_idx" ON "uom_group_lines"("companyId");

CREATE INDEX "uom_group_lines_altUomId_idx" ON "uom_group_lines"("altUomId");

CREATE UNIQUE INDEX "uom_group_lines_uomGroupId_altUomId_key" ON "uom_group_lines"("uomGroupId", "altUomId");

CREATE INDEX "length_units_companyId_idx" ON "length_units"("companyId");

CREATE UNIQUE INDEX "length_units_companyId_code_key" ON "length_units"("companyId", "code");

CREATE INDEX "weight_units_companyId_idx" ON "weight_units"("companyId");

CREATE UNIQUE INDEX "weight_units_companyId_code_key" ON "weight_units"("companyId", "code");

CREATE INDEX "manufacturers_companyId_idx" ON "manufacturers"("companyId");

CREATE UNIQUE INDEX "manufacturers_companyId_code_key" ON "manufacturers"("companyId", "code");

CREATE INDEX "shipping_types_companyId_idx" ON "shipping_types"("companyId");

CREATE UNIQUE INDEX "shipping_types_companyId_code_key" ON "shipping_types"("companyId", "code");

CREATE INDEX "customs_groups_companyId_idx" ON "customs_groups"("companyId");

CREATE UNIQUE INDEX "customs_groups_companyId_code_key" ON "customs_groups"("companyId", "code");

CREATE INDEX "package_types_companyId_idx" ON "package_types"("companyId");

CREATE UNIQUE INDEX "package_types_companyId_code_key" ON "package_types"("companyId", "code");

CREATE INDEX "inventory_locations_companyId_idx" ON "inventory_locations"("companyId");

CREATE UNIQUE INDEX "inventory_locations_companyId_code_key" ON "inventory_locations"("companyId", "code");

CREATE INDEX "inventory_cycles_companyId_idx" ON "inventory_cycles"("companyId");

CREATE UNIQUE INDEX "inventory_cycles_companyId_code_key" ON "inventory_cycles"("companyId", "code");

CREATE INDEX "item_property_definitions_companyId_idx" ON "item_property_definitions"("companyId");

CREATE UNIQUE INDEX "item_property_definitions_companyId_number_key" ON "item_property_definitions"("companyId", "number");

CREATE INDEX "bp_property_definitions_companyId_idx" ON "bp_property_definitions"("companyId");

CREATE UNIQUE INDEX "bp_property_definitions_companyId_number_key" ON "bp_property_definitions"("companyId", "number");

CREATE INDEX "item_warehouses_companyId_idx" ON "item_warehouses"("companyId");

CREATE INDEX "item_warehouses_warehouseId_idx" ON "item_warehouses"("warehouseId");

CREATE UNIQUE INDEX "item_warehouses_companyId_itemId_warehouseId_key" ON "item_warehouses"("companyId", "itemId", "warehouseId");

CREATE INDEX "item_barcodes_itemId_idx" ON "item_barcodes"("itemId");

CREATE UNIQUE INDEX "item_barcodes_companyId_barcode_key" ON "item_barcodes"("companyId", "barcode");

CREATE INDEX "item_attachments_companyId_idx" ON "item_attachments"("companyId");

CREATE INDEX "item_attachments_itemId_idx" ON "item_attachments"("itemId");

CREATE INDEX "alternative_items_itemId_idx" ON "alternative_items"("itemId");

CREATE INDEX "alternative_items_altItemId_idx" ON "alternative_items"("altItemId");

CREATE UNIQUE INDEX "alternative_items_companyId_itemId_altItemId_key" ON "alternative_items"("companyId", "itemId", "altItemId");

CREATE INDEX "bp_catalog_numbers_companyId_bpId_idx" ON "bp_catalog_numbers"("companyId", "bpId");

CREATE INDEX "bp_catalog_numbers_itemId_idx" ON "bp_catalog_numbers"("itemId");

CREATE UNIQUE INDEX "bp_catalog_numbers_companyId_bpId_itemId_catalogNo_key" ON "bp_catalog_numbers"("companyId", "bpId", "itemId", "catalogNo");

CREATE INDEX "price_lists_companyId_idx" ON "price_lists"("companyId");

CREATE UNIQUE INDEX "price_lists_companyId_code_key" ON "price_lists"("companyId", "code");

CREATE INDEX "price_list_items_companyId_idx" ON "price_list_items"("companyId");

CREATE INDEX "price_list_items_itemId_idx" ON "price_list_items"("itemId");

CREATE UNIQUE INDEX "price_list_items_priceListId_itemId_uomId_key" ON "price_list_items"("priceListId", "itemId", "uomId");

CREATE INDEX "products_itemGroupId_idx" ON "products"("itemGroupId");

CREATE UNIQUE INDEX "products_companyId_itemCode_key" ON "products"("companyId", "itemCode");

ALTER TABLE "products" ADD CONSTRAINT "products_itemGroupId_fkey" FOREIGN KEY ("itemGroupId") REFERENCES "item_groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "item_groups" ADD CONSTRAINT "item_groups_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "warehouses" ADD CONSTRAINT "warehouses_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "warehouses" ADD CONSTRAINT "warehouses_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "units_of_measure" ADD CONSTRAINT "units_of_measure_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "uom_groups" ADD CONSTRAINT "uom_groups_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "uom_group_lines" ADD CONSTRAINT "uom_group_lines_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "uom_group_lines" ADD CONSTRAINT "uom_group_lines_uomGroupId_fkey" FOREIGN KEY ("uomGroupId") REFERENCES "uom_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "length_units" ADD CONSTRAINT "length_units_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "weight_units" ADD CONSTRAINT "weight_units_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "manufacturers" ADD CONSTRAINT "manufacturers_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "shipping_types" ADD CONSTRAINT "shipping_types_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "customs_groups" ADD CONSTRAINT "customs_groups_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "package_types" ADD CONSTRAINT "package_types_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "inventory_locations" ADD CONSTRAINT "inventory_locations_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "inventory_cycles" ADD CONSTRAINT "inventory_cycles_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "item_property_definitions" ADD CONSTRAINT "item_property_definitions_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "bp_property_definitions" ADD CONSTRAINT "bp_property_definitions_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "item_warehouses" ADD CONSTRAINT "item_warehouses_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "item_warehouses" ADD CONSTRAINT "item_warehouses_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "item_warehouses" ADD CONSTRAINT "item_warehouses_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "warehouses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "item_barcodes" ADD CONSTRAINT "item_barcodes_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "item_barcodes" ADD CONSTRAINT "item_barcodes_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "item_attachments" ADD CONSTRAINT "item_attachments_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "item_attachments" ADD CONSTRAINT "item_attachments_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "alternative_items" ADD CONSTRAINT "alternative_items_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "alternative_items" ADD CONSTRAINT "alternative_items_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "alternative_items" ADD CONSTRAINT "alternative_items_altItemId_fkey" FOREIGN KEY ("altItemId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "bp_catalog_numbers" ADD CONSTRAINT "bp_catalog_numbers_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "bp_catalog_numbers" ADD CONSTRAINT "bp_catalog_numbers_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "price_lists" ADD CONSTRAINT "price_lists_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "price_lists" ADD CONSTRAINT "price_lists_basePriceListId_fkey" FOREIGN KEY ("basePriceListId") REFERENCES "price_lists"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "price_list_items" ADD CONSTRAINT "price_list_items_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "price_list_items" ADD CONSTRAINT "price_list_items_priceListId_fkey" FOREIGN KEY ("priceListId") REFERENCES "price_lists"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "price_list_items" ADD CONSTRAINT "price_list_items_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;


WITH ranked AS (
  SELECT
    id,
    COALESCE(NULLIF(btrim(sku), ''), 'ITM-' || left(id, 8)) AS base,
    row_number() OVER (
      PARTITION BY "companyId", COALESCE(NULLIF(btrim(sku), ''), 'ITM-' || left(id, 8))
      ORDER BY "createdAt", id
    ) AS rn
  FROM "products"
)
UPDATE "products" p
SET "itemCode" = CASE WHEN r.rn = 1 THEN r.base ELSE r.base || '-' || r.rn END
FROM ranked r
WHERE p.id = r.id AND p."itemCode" IS NULL;

INSERT INTO "warehouses" ("id", "companyId", "code", "name", "isDefault", "isActive", "createdAt", "updatedAt")
SELECT gen_random_uuid()::text, c.id, '01', 'General Warehouse', true, true, now(), now()
FROM "companies" c
WHERE EXISTS (SELECT 1 FROM "products" p WHERE p."companyId" = c.id)
ON CONFLICT ("companyId", "code") DO NOTHING;

INSERT INTO "item_warehouses" ("id", "companyId", "itemId", "warehouseId", "onHand", "avgCost", "createdAt", "updatedAt")
SELECT gen_random_uuid()::text, p."companyId", p.id, w.id,
       COALESCE(ii.quantity, 0), COALESCE(ii."averageCost", 0), now(), now()
FROM "products" p
JOIN "warehouses" w ON w."companyId" = p."companyId" AND w.code = '01'
LEFT JOIN "inventory_items" ii ON ii."productId" = p.id
ON CONFLICT ("companyId", "itemId", "warehouseId") DO NOTHING;

UPDATE "products" p
SET "defaultWarehouseId" = w.id
FROM "warehouses" w
WHERE w."companyId" = p."companyId" AND w.code = '01' AND p."defaultWarehouseId" IS NULL;

INSERT INTO "price_lists" ("id", "companyId", "code", "name", "factor", "roundingMethod", "isGross", "isActive", "createdAt", "updatedAt")
SELECT gen_random_uuid()::text, c.id, '01', 'Price List 01', 1, 'NONE', false, true, now(), now()
FROM "companies" c
ON CONFLICT ("companyId", "code") DO NOTHING;

INSERT INTO "price_list_items" ("id", "companyId", "priceListId", "itemId", "price", "isManual", "createdAt", "updatedAt")
SELECT gen_random_uuid()::text, p."companyId", pl.id, p.id, p.price, true, now(), now()
FROM "products" p
JOIN "price_lists" pl ON pl."companyId" = p."companyId" AND pl.code = '01';
