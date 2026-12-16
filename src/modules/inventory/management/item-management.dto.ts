import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ItemValuationMethod } from '@prisma/client';

export class AlternativeItemRowDto {
  @IsString() @IsNotEmpty() altItemId!: string;
  @IsOptional() @IsNumber() @Min(0) @Max(100) matchFactor?: number;
  @IsOptional() @IsString() @MaxLength(500) remarks?: string | null;
}

export class SaveAlternativeItemsDto {
  @IsArray()
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => AlternativeItemRowDto)
  alternatives!: AlternativeItemRowDto[];
}

export class BpCatalogRowDto {
  @IsString() @IsNotEmpty() bpId!: string;
  @IsString() @IsNotEmpty() itemId!: string;
  @IsString() @IsNotEmpty() @MaxLength(100) catalogNo!: string;
  @IsOptional() @IsString() @MaxLength(200) description?: string | null;
}

export class SaveBpCatalogDto {
  @IsOptional() @IsString() bpId?: string;
  @IsOptional() @IsString() itemId?: string;
  @IsArray()
  @ArrayMaxSize(2000)
  @ValidateNested({ each: true })
  @Type(() => BpCatalogRowDto)
  rows!: BpCatalogRowDto[];
}

export class GlobalUpdateBpCatalogDto {
  @IsIn(['preview', 'apply']) mode!: 'preview' | 'apply';
  @IsString() @IsNotEmpty() sourceBpId!: string;
  @IsOptional() @IsString() bpCodeFrom?: string;
  @IsOptional() @IsString() bpCodeTo?: string;
  @IsOptional() @IsString() customerGroupId?: string;
  @IsOptional() @IsString() vendorGroupId?: string;
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  bpProperties?: number[];
  @IsOptional() @IsString() itemCodeFrom?: string;
  @IsOptional() @IsString() itemCodeTo?: string;
  @IsOptional() @IsString() vendorCodeFrom?: string;
  @IsOptional() @IsString() vendorCodeTo?: string;
  @IsOptional() @IsString() itemGroupId?: string;
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  itemProperties?: number[];
  @IsIn(['all', 'existing', 'none']) replace!: 'all' | 'existing' | 'none';
}

export class CatalogSettingsDto {
  @IsBoolean() printBpCatalogNo!: boolean;
}

export class ChangeValuationMethodDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(2000)
  @IsString({ each: true })
  itemIds!: string[];
  @IsEnum(ItemValuationMethod) valuationMethod!: ItemValuationMethod;
}
