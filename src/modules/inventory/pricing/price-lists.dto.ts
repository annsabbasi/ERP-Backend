import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export const ROUNDING_METHODS = [
  'NONE',
  'INTEGER',
  'ONE_DECIMAL',
  'TWO_DECIMALS',
] as const;

export class PriceListDto {
  @IsString() @IsNotEmpty() @MaxLength(20) code!: string;
  @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @IsOptional() @IsString() basePriceListId?: string | null;
  @IsOptional() @IsNumber() @Min(0) factor?: number;
  @IsOptional() @IsIn(ROUNDING_METHODS) roundingMethod?: string;
  @IsOptional() @IsString() currencyId?: string | null;
  @IsOptional() @IsBoolean() isGross?: boolean;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class PriceListItemDto {
  @IsString() @IsNotEmpty() itemId!: string;
  @IsNumber() @Min(0) price!: number;
  @IsOptional() @IsBoolean() isManual?: boolean;
  @IsOptional() @IsString() uomId?: string | null;
  @IsOptional() @IsString() currencyId?: string | null;
}

export class SavePriceListItemsDto {
  @IsArray()
  @ArrayMaxSize(5000)
  @ValidateNested({ each: true })
  @Type(() => PriceListItemDto)
  items!: PriceListItemDto[];
}
