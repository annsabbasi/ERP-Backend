import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  ItemGlMethod,
  ItemManageBy,
  ItemStatus,
  ItemType,
  ItemValuationMethod,
} from '@prisma/client';

export const PLANNING_METHODS = ['NONE', 'MRP'] as const;
export const PROCUREMENT_METHODS = ['BUY', 'MAKE'] as const;
export const ISSUE_METHODS = ['BACKFLUSH', 'MANUAL'] as const;
export const ORDER_INTERVALS = [
  'DAILY',
  'WEEKLY',
  'MONTHLY',
  'QUARTERLY',
] as const;

export class ItemWarehouseRowDto {
  @IsString() @IsNotEmpty() warehouseId!: string;
  @IsOptional() @IsBoolean() isLocked?: boolean;
  @IsOptional() @IsNumber() @Min(0) minStock?: number;
  @IsOptional() @IsNumber() @Min(0) maxStock?: number;
  @IsOptional() @IsNumber() @Min(0) requiredStock?: number;
  @IsOptional() @IsString() inventoryAccountId?: string | null;
  @IsOptional() @IsString() cogsAccountId?: string | null;
  @IsOptional() @IsString() adjustmentAccountId?: string | null;
  @IsOptional() @IsString() priceDifferenceAccountId?: string | null;
}

export class CreateItemDto {
  @IsString()
  @IsNotEmpty({ message: 'Item No. is required' })
  @MaxLength(50)
  itemCode!: string;
  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  @MaxLength(200)
  name!: string;
  @IsOptional() @IsString() @MaxLength(200) foreignName?: string | null;
  @IsOptional() @IsEnum(ItemType) itemType?: ItemType;
  @IsOptional() @IsString() itemGroupId?: string | null;
  @IsOptional() @IsString() uomGroupId?: string | null;
  @IsOptional() @IsString() inventoryUomId?: string | null;
  @IsOptional() @IsString() purchaseUomId?: string | null;
  @IsOptional() @IsString() salesUomId?: string | null;
  @IsOptional() @IsBoolean() isInventoryItem?: boolean;
  @IsOptional() @IsBoolean() isSalesItem?: boolean;
  @IsOptional() @IsBoolean() isPurchaseItem?: boolean;
  @IsOptional() @IsEnum(ItemStatus) status?: ItemStatus;
  @IsOptional() @IsDateString() activeFrom?: string | null;
  @IsOptional() @IsDateString() activeTo?: string | null;
  @IsOptional() @IsBoolean() withholdingTaxLiable?: boolean;
  @IsOptional() @IsBoolean() noDiscountGroups?: boolean;
  @IsOptional() @IsString() manufacturerId?: string | null;
  @IsOptional() @IsString() @MaxLength(100) additionalIdentifier?:
    | string
    | null;
  @IsOptional() @IsString() shippingTypeId?: string | null;
  @IsOptional() @IsEnum(ItemManageBy) manageBy?: ItemManageBy;
  @IsOptional() @IsString() @MaxLength(100) linkedResource?: string | null;
  @IsOptional() @IsString() @MaxLength(100) standardItemId?: string | null;
  @IsOptional() @IsString() @MaxLength(100) commodityClass?: string | null;

  @IsOptional() @IsString() preferredVendorId?: string | null;
  @IsOptional() @IsString() @MaxLength(100) mfrCatalogNo?: string | null;
  @IsOptional() @IsNumber() @Min(0) itemsPerPurchaseUnit?: number;
  @IsOptional() @IsString() purchasePackUomId?: string | null;
  @IsOptional() @IsNumber() @Min(0) purchaseQtyPerPackage?: number;
  @IsOptional() @IsNumber() @Min(0) purchaseLength?: number | null;
  @IsOptional() @IsNumber() @Min(0) purchaseWidth?: number | null;
  @IsOptional() @IsNumber() @Min(0) purchaseHeight?: number | null;
  @IsOptional() @IsString() purchaseLengthUnitId?: string | null;
  @IsOptional() @IsNumber() @Min(0) purchaseVolume?: number | null;
  @IsOptional() @IsString() @MaxLength(20) purchaseVolumeUnit?: string | null;
  @IsOptional() @IsNumber() @Min(0) purchaseWeight?: number | null;
  @IsOptional() @IsString() purchaseWeightUnitId?: string | null;
  @IsOptional() @IsNumber() @Min(0) purchaseFactor1?: number;
  @IsOptional() @IsNumber() @Min(0) purchaseFactor2?: number;
  @IsOptional() @IsNumber() @Min(0) purchaseFactor3?: number;
  @IsOptional() @IsNumber() @Min(0) purchaseFactor4?: number;
  @IsOptional() @IsString() customsGroupId?: string | null;
  @IsOptional() @IsString() purchaseTaxCodeId?: string | null;

  @IsOptional() @IsString() salesTaxCodeId?: string | null;
  @IsOptional() @IsNumber() @Min(0) itemsPerSalesUnit?: number;
  @IsOptional() @IsString() salesPackUomId?: string | null;
  @IsOptional() @IsNumber() @Min(0) salesQtyPerPackage?: number;
  @IsOptional() @IsNumber() @Min(0) salesLength?: number | null;
  @IsOptional() @IsNumber() @Min(0) salesWidth?: number | null;
  @IsOptional() @IsNumber() @Min(0) salesHeight?: number | null;
  @IsOptional() @IsString() salesLengthUnitId?: string | null;
  @IsOptional() @IsNumber() @Min(0) salesVolume?: number | null;
  @IsOptional() @IsString() @MaxLength(20) salesVolumeUnit?: string | null;
  @IsOptional() @IsNumber() @Min(0) salesWeight?: number | null;
  @IsOptional() @IsString() salesWeightUnitId?: string | null;
  @IsOptional() @IsNumber() @Min(0) salesFactor1?: number;
  @IsOptional() @IsNumber() @Min(0) salesFactor2?: number;
  @IsOptional() @IsNumber() @Min(0) salesFactor3?: number;
  @IsOptional() @IsNumber() @Min(0) salesFactor4?: number;
  @IsOptional() @IsString() @MaxLength(500) qrCodeSource?: string | null;

  @IsOptional() @IsEnum(ItemGlMethod) glMethod?: ItemGlMethod;
  @IsOptional() @IsString() inventoryAccountId?: string | null;
  @IsOptional() @IsString() cogsAccountId?: string | null;
  @IsOptional() @IsString() adjustmentAccountId?: string | null;
  @IsOptional() @IsString() priceDifferenceAccountId?: string | null;
  @IsOptional() @IsNumber() @Min(0) inventoryWeight?: number | null;
  @IsOptional() @IsBoolean() manageByWarehouse?: boolean;
  @IsOptional() @IsNumber() @Min(0) minStock?: number;
  @IsOptional() @IsNumber() @Min(0) maxStock?: number;
  @IsOptional() @IsNumber() @Min(0) requiredStock?: number;
  @IsOptional()
  @IsEnum(ItemValuationMethod)
  valuationMethod?: ItemValuationMethod;
  @IsOptional() @IsNumber() @Min(0) standardCost?: number;
  @IsOptional() @IsString() defaultWarehouseId?: string | null;

  @IsOptional() @IsIn(PLANNING_METHODS) planningMethod?: string;
  @IsOptional() @IsIn(PROCUREMENT_METHODS) procurementMethod?: string;
  @IsOptional() @IsIn(ORDER_INTERVALS) orderInterval?: string | null;
  @IsOptional() @IsNumber() @Min(0) orderMultiple?: number;
  @IsOptional() @IsNumber() @Min(0) minOrderQty?: number;
  @IsOptional() @IsString() @MaxLength(100) checkingRule?: string | null;
  @IsOptional() @IsInt() @Min(0) leadTimeDays?: number;
  @IsOptional() @IsInt() @Min(0) toleranceDays?: number;

  @IsOptional() @IsBoolean() isPhantom?: boolean;
  @IsOptional() @IsIn(ISSUE_METHODS) issueMethod?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(64)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(64, { each: true })
  properties?: number[];
  @IsOptional() @IsString() @MaxLength(5000) remarks?: string | null;
  @IsOptional() @IsString() fixedAssetClassId?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => ItemWarehouseRowDto)
  warehouses?: ItemWarehouseRowDto[];

  @IsOptional() @IsString() priceListId?: string | null;
  @IsOptional() @IsNumber() @Min(0) unitPrice?: number | null;
  @IsOptional() @IsString() @MaxLength(100) barcode?: string | null;
}

export class UpdateItemDto extends PartialType(CreateItemDto) {}

export class SaveItemWarehousesDto {
  @IsArray()
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => ItemWarehouseRowDto)
  warehouses!: ItemWarehouseRowDto[];
}

export class BarcodeRowDto {
  @IsString() @IsNotEmpty() @MaxLength(100) barcode!: string;
  @IsOptional() @IsString() uomId?: string | null;
}

export class SaveBarcodesDto {
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => BarcodeRowDto)
  barcodes!: BarcodeRowDto[];
}
