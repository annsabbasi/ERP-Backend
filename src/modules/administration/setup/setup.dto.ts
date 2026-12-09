import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ExportFileType, FreightDistributionMethod } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  Allow,
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PRINTABLE_DOCUMENT_TYPES } from '../../financials/document-printing/document-printing.dto';

// ─── FREIGHT ─────────────────────────────────────────────────────────────────
export class CreateFreightChargeDto {
  @ApiProperty() @IsString() @MaxLength(20) code!: string;
  @ApiProperty() @IsString() @MaxLength(100) name!: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() revenueAccountId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() expenseAccountId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() taxCodeId?: string;
  @ApiPropertyOptional({ enum: FreightDistributionMethod })
  @IsOptional()
  @IsEnum(FreightDistributionMethod)
  distributionMethod?: FreightDistributionMethod;
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0)
  @Max(999_999_999_999)
  defaultAmount?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}
export class UpdateFreightChargeDto extends PartialType(
  CreateFreightChargeDto,
) {}

// ─── REFERENCE FIELD LINKS ───────────────────────────────────────────────────
/** Which reference fields a document type has, and what a link can point at. */
export const REFERENCE_SOURCES: Record<string, string[]> = {
  journal_entry: ['reference', 'ref1', 'ref2', 'ref3'],
};
export const REFERENCE_TARGETS = [
  'journal_entry',
  'ar_invoice',
  'ap_invoice',
] as const;

export class CreateReferenceFieldLinkDto {
  @ApiProperty({ enum: Object.keys(REFERENCE_SOURCES) })
  @IsIn(Object.keys(REFERENCE_SOURCES))
  documentType!: string;
  @ApiProperty() @IsString() @MaxLength(40) referenceField!: string;
  @ApiProperty({ enum: REFERENCE_TARGETS })
  @IsIn(REFERENCE_TARGETS)
  targetDocumentType!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  description?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}
export class UpdateReferenceFieldLinkDto extends PartialType(
  CreateReferenceFieldLinkDto,
) {}

// ─── PRINT LAYOUTS ───────────────────────────────────────────────────────────
export class CreatePrintLayoutDto {
  @ApiProperty({ enum: PRINTABLE_DOCUMENT_TYPES })
  @IsIn(PRINTABLE_DOCUMENT_TYPES)
  documentType!: string;
  @ApiProperty() @IsString() @MaxLength(100) name!: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isDefault?: boolean;
  @ApiProperty({ description: 'The layout format, see print-layout.format.ts' })
  @IsObject()
  definition!: Record<string, unknown>;
  @ApiPropertyOptional({
    description:
      'Code of an additional authorization the printing user must hold',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  requiredAuthorization?: string;
}
export class UpdatePrintLayoutDto extends PartialType(CreatePrintLayoutDto) {}

export class DuplicatePrintLayoutDto {
  @ApiProperty() @IsString() @MaxLength(100) name!: string;
  @ApiPropertyOptional({
    enum: PRINTABLE_DOCUMENT_TYPES,
    description: 'Copy to another document type; the same one if omitted',
  })
  @IsOptional()
  @IsIn(PRINTABLE_DOCUMENT_TYPES)
  documentType?: string;
}

export class PreviewPrintLayoutDto {
  @ApiProperty({ description: 'A layout definition, saved or not' })
  @IsObject()
  definition!: Record<string, unknown>;
}

// ─── SERVER PRINT CONFIGURATION ──────────────────────────────────────────────
export class SaveServerPrintDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() enabled?: boolean;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(253)
  host?: string;
  @ApiPropertyOptional({ enum: [25, 465, 587, 2525] })
  @IsOptional()
  @IsIn([25, 465, 587, 2525])
  port?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() secure?: boolean;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  username?: string;
  @ApiPropertyOptional({
    description:
      'Write-only. Omit to keep the stored one; an empty string removes it.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  password?: string;
  @ApiPropertyOptional() @IsOptional() @IsEmail() fromAddress?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fromName?: string;
}

export class TestEmailDto {
  @ApiProperty() @IsEmail() to!: string;
}

// ─── EXPORT FORMATS (ELECTRONIC FILE MANAGER) ────────────────────────────────
export class CreateExportFormatDto {
  @ApiProperty() @IsString() @MaxLength(20) code!: string;
  @ApiProperty() @IsString() @MaxLength(100) name!: string;
  @ApiProperty({ enum: PRINTABLE_DOCUMENT_TYPES })
  @IsIn(PRINTABLE_DOCUMENT_TYPES)
  documentType!: string;
  @ApiPropertyOptional({ enum: ExportFileType })
  @IsOptional()
  @IsEnum(ExportFileType)
  fileType?: ExportFileType;
  @ApiProperty() @IsObject() definition!: Record<string, unknown>;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}
export class UpdateExportFormatDto extends PartialType(CreateExportFormatDto) {}

// ─── UI CONFIGURATION TEMPLATES ──────────────────────────────────────────────
export class CreateUiTemplateDto {
  @ApiProperty() @IsString() @MaxLength(100) name!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
  @ApiProperty() @IsObject() config!: Record<string, unknown>;
}
export class UpdateUiTemplateDto extends PartialType(CreateUiTemplateDto) {}

export class AssignUiTemplateDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMaxSize(1000)
  @IsUUID('all', { each: true })
  userIds!: string[];
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMaxSize(500)
  @IsUUID('all', { each: true })
  groupIds!: string[];
}

// ─── PROCESS CHECKLIST TEMPLATES ─────────────────────────────────────────────
export class ChecklistTemplateItemDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(200) title!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  assigneeRole?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3650)
  daysFromStart?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1000)
  ordering?: number;
}

export class CreateChecklistTemplateDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiProperty({ type: [ChecklistTemplateItemDto] })
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => ChecklistTemplateItemDto)
  items!: ChecklistTemplateItemDto[];
}
export class UpdateChecklistTemplateDto extends PartialType(
  CreateChecklistTemplateDto,
) {}

// ─── USER PREFERENCES ────────────────────────────────────────────────────────
export class SavePreferenceDto {
  @ApiProperty({ description: 'Any JSON value, at most 64 KB once serialised' })
  @Allow()
  value!: unknown;
}

export const PREFERENCE_KEY_PATTERN =
  /^(menuStructure|cockpit|printLayout\.[a-z_]{1,40})$/;
