import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ItemGlMethod, ItemValuationMethod } from '@prisma/client';

export class CodeNameDto {
  @IsString() @IsNotEmpty() @MaxLength(20) code!: string;
  @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class GlAccountsDto extends CodeNameDto {
  @IsOptional() @IsString() inventoryAccountId?: string | null;
  @IsOptional() @IsString() cogsAccountId?: string | null;
  @IsOptional() @IsString() adjustmentAccountId?: string | null;
  @IsOptional() @IsString() priceDifferenceAccountId?: string | null;
}

export class ItemGroupDto extends GlAccountsDto {
  @IsOptional()
  @IsEnum(ItemValuationMethod)
  defaultValuationMethod?: ItemValuationMethod;
  @IsOptional() @IsEnum(ItemGlMethod) glMethod?: ItemGlMethod;
}

export class WarehouseDto extends GlAccountsDto {
  @IsOptional() @IsString() @MaxLength(100) street?: string | null;
  @IsOptional() @IsString() @MaxLength(100) block?: string | null;
  @IsOptional() @IsString() @MaxLength(100) city?: string | null;
  @IsOptional() @IsString() @MaxLength(20) zipCode?: string | null;
  @IsOptional() @IsString() @MaxLength(100) state?: string | null;
  @IsOptional() @IsString() @MaxLength(100) country?: string | null;
  @IsOptional() @IsBoolean() isDropShip?: boolean;
  @IsOptional() @IsBoolean() isLocked?: boolean;
  @IsOptional() @IsString() branchId?: string | null;
  @IsOptional() @IsBoolean() isDefault?: boolean;
}

export class UnitOfMeasureDto extends CodeNameDto {
  @IsOptional() @IsNumber() @Min(0) length?: number | null;
  @IsOptional() @IsNumber() @Min(0) width?: number | null;
  @IsOptional() @IsNumber() @Min(0) height?: number | null;
  @IsOptional() @IsNumber() @Min(0) volume?: number | null;
  @IsOptional() @IsNumber() @Min(0) weight?: number | null;
}

export class UomGroupLineDto {
  @IsString() @IsNotEmpty() altUomId!: string;
  @IsNumber() @Min(0.000001) altQty!: number;
  @IsNumber() @Min(0.000001) baseQty!: number;
}

export class UomGroupDto extends CodeNameDto {
  @IsOptional() @IsString() baseUomId?: string | null;
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => UomGroupLineDto)
  lines?: UomGroupLineDto[];
}

export class FactorUnitDto extends CodeNameDto {
  @IsOptional() @IsNumber() @Min(0.000001) factor?: number;
}

export class CustomsGroupDto extends CodeNameDto {
  @IsOptional() @IsNumber() @Min(0) @Max(100) percent?: number;
}

export const CYCLE_FREQUENCIES = [
  'DAILY',
  'WEEKLY',
  'MONTHLY',
  'QUARTERLY',
  'YEARLY',
] as const;

export class InventoryCycleDto extends CodeNameDto {
  @IsOptional() @IsIn(CYCLE_FREQUENCIES) frequency?: string;
  @IsOptional() @IsInt() @Min(1) @Max(31) day?: number | null;
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'time must be HH:mm' })
  time?: string | null;
}

export class PropertyDefinitionDto {
  @IsInt() @Min(1) @Max(64) number!: number;
  @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
}
