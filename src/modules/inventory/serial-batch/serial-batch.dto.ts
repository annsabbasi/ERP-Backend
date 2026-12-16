import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export const SERIAL_BATCH_STATUSES = [
  'RELEASED',
  'NOT_ACCESSIBLE',
  'LOCKED',
] as const;
export type SerialBatchStatusValue = (typeof SERIAL_BATCH_STATUSES)[number];

export class ListSerialsQueryDto {
  @IsOptional() @IsString() @MaxLength(100) itemId?: string;
  @IsOptional() @IsString() @MaxLength(100) itemCode?: string;
  @IsOptional() @IsString() @MaxLength(200) itemName?: string;
  @IsOptional() @IsString() @MaxLength(100) serialNo?: string;
  @IsOptional() @IsString() @MaxLength(100) mfrSerialNo?: string;
  @IsOptional() @IsString() @MaxLength(100) lotNo?: string;
  @IsOptional() @IsString() @MaxLength(100) warehouseId?: string;
  @IsOptional() @IsIn(SERIAL_BATCH_STATUSES) status?: SerialBatchStatusValue;
}

export class ListBatchesQueryDto {
  @IsOptional() @IsString() @MaxLength(100) itemId?: string;
  @IsOptional() @IsString() @MaxLength(100) itemCode?: string;
  @IsOptional() @IsString() @MaxLength(200) itemName?: string;
  @IsOptional() @IsString() @MaxLength(100) batchNo?: string;
  @IsOptional() @IsString() @MaxLength(100) attribute1?: string;
  @IsOptional() @IsString() @MaxLength(100) attribute2?: string;
  @IsOptional() @IsString() @MaxLength(100) warehouseId?: string;
  @IsOptional() @IsIn(SERIAL_BATCH_STATUSES) status?: SerialBatchStatusValue;
}

export class UpdateSerialDto {
  @IsOptional() @IsString() @MaxLength(100) serialNo?: string;
  @IsOptional() @IsString() @MaxLength(100) mfrSerialNo?: string | null;
  @IsOptional() @IsString() @MaxLength(100) lotNo?: string | null;
  @IsOptional() @IsIn(SERIAL_BATCH_STATUSES) status?: SerialBatchStatusValue;
  @IsOptional() @IsDateString() admissionDate?: string | null;
  @IsOptional() @IsDateString() manufacturingDate?: string | null;
  @IsOptional() @IsDateString() expirationDate?: string | null;
  @IsOptional() @IsDateString() mfrWarrantyStart?: string | null;
  @IsOptional() @IsDateString() mfrWarrantyEnd?: string | null;
  @IsOptional() @IsString() @MaxLength(200) location?: string | null;
  @IsOptional() @IsString() @MaxLength(2000) details?: string | null;
  @IsOptional() itemId?: unknown;
  @IsOptional() systemNo?: unknown;
  @IsOptional() warehouseId?: unknown;
  @IsOptional() inStock?: unknown;
}

export class UpdateBatchDto {
  @IsOptional() @IsString() @MaxLength(100) batchNo?: string;
  @IsOptional() @IsString() @MaxLength(100) attribute1?: string | null;
  @IsOptional() @IsString() @MaxLength(100) attribute2?: string | null;
  @IsOptional() @IsIn(SERIAL_BATCH_STATUSES) status?: SerialBatchStatusValue;
  @IsOptional() @IsDateString() admissionDate?: string | null;
  @IsOptional() @IsDateString() manufacturingDate?: string | null;
  @IsOptional() @IsDateString() expirationDate?: string | null;
  @IsOptional() @IsString() @MaxLength(2000) details?: string | null;
  @IsOptional() itemId?: unknown;
  @IsOptional() systemNo?: unknown;
  @IsOptional() warehouseId?: unknown;
  @IsOptional() quantity?: unknown;
}

export const MANAGEMENT_KINDS = ['serial', 'batch'] as const;
export type ManagementKind = (typeof MANAGEMENT_KINDS)[number];
export const MANAGEMENT_OPERATIONS = ['update', 'complete', 'delete'] as const;
export type ManagementOperation = (typeof MANAGEMENT_OPERATIONS)[number];

export class SerialBatchManagementSearchDto {
  @IsIn(MANAGEMENT_KINDS) kind!: ManagementKind;
  @IsIn(MANAGEMENT_OPERATIONS) operation!: ManagementOperation;
  @IsOptional() @IsString() @MaxLength(100) itemFrom?: string;
  @IsOptional() @IsString() @MaxLength(100) itemTo?: string;
  @IsOptional() @IsString() @MaxLength(100) itemGroupId?: string;
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(64)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(64, { each: true })
  properties?: number[];
  @IsOptional() @IsIn(['and', 'or']) propertyLink?: 'and' | 'or';
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @IsString({ each: true })
  documentTypes!: string[];
  @IsOptional() @IsDateString() dateFrom?: string;
  @IsOptional() @IsDateString() dateTo?: string;
}

export class SerialBatchManagementApplyDto {
  @IsIn(MANAGEMENT_KINDS) kind!: ManagementKind;
  @IsString() @MaxLength(100) documentType!: string;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(1000)
  @IsObject({ each: true })
  @Type(() => Object)
  rows!: Record<string, unknown>[];
}
