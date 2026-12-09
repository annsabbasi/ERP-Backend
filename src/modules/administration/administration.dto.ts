import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  AlertFrequency,
  AlertPriority,
  ApprovalDecision,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ALERT_EVENT_KEYS } from './alerts/alert-events';

// ─── COMPANY SETTINGS ─────────────────────────────────────────────────────────
export class UpsertSettingsDto {
  @ApiProperty({
    example: 'general',
    description:
      'Settings group — mirrors a tab of the General Settings window',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  group!: string;

  @ApiProperty({
    example: { defaultCurrency: 'PKR', useSegmentedAccounts: false },
    description:
      'Flat key → value map. Keys are merged into the group, not replaced wholesale.',
  })
  @IsObject()
  values!: Record<string, unknown>;
}

export class UpdateCompanyDetailsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  logoUrl?: string;
  @ApiPropertyOptional({ example: 'PK' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  country?: string;
  @ApiPropertyOptional({ example: 'PKR' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;
  @ApiPropertyOptional({ example: 'en-US' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  locale?: string;
  @ApiPropertyOptional({ example: 'Asia/Karachi' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;

  @ApiPropertyOptional({
    example: 7,
    description: 'First month of the fiscal year (1-12)',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  fiscalYearStart?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  industry?: string;

  @ApiPropertyOptional({ description: 'Branding and terminology overrides' })
  @IsOptional()
  @IsObject()
  branding?: Record<string, unknown>;

  // Accounting defaults live on Company so posting routines can find them
  // without a settings lookup on every call.
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  defaultArAccountId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  defaultApAccountId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  defaultCashAccountId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  defaultTaxPayableAccountId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  defaultTaxRecoverableAccountId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  defaultRevenueAccountId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  defaultExpenseAccountId?: string;
}

/**
 * Company Details saved as one unit.
 *
 * The window writes to two places — the `companies` row for what the ledger
 * reads, and a settings group for the address/tax/initialization fields. Sending
 * them as two requests meant the first could commit and the second fail, leaving
 * the window reporting an error over a half-applied save. One request, one
 * transaction.
 */
export class SaveCompanyDetailsDto {
  @ApiPropertyOptional({
    description: 'Fields stored on the company record itself',
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => UpdateCompanyDetailsDto)
  company?: UpdateCompanyDetailsDto;

  @ApiPropertyOptional({
    description:
      'SAP address / tax / initialization fields, stored as a settings group',
  })
  @IsOptional()
  @IsObject()
  details?: Record<string, unknown>;
}

export class UpsertDocumentSettingsDto {
  @ApiPropertyOptional({
    description:
      'Document type these settings apply to. Omit for the General tab.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  documentType?: string;

  @ApiProperty() @IsObject() settings!: Record<string, unknown>;
}

// ─── NUMBERING ────────────────────────────────────────────────────────────────
/** The largest number the series columns hold. */
export const MAX_SERIES_NUMBER = 2_147_483_647;

export class CreateNumberingSeriesDto {
  @ApiProperty({ example: 'journal_entry' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  documentType!: string;
  @ApiProperty({ example: 'Primary' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;
  @ApiPropertyOptional({ example: 'JE-' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  prefix?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  suffix?: string;
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_SERIES_NUMBER)
  firstNumber?: number;
  @ApiPropertyOptional({ description: 'Defaults to firstNumber on create' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_SERIES_NUMBER)
  nextNumber?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_SERIES_NUMBER)
  lastNumber?: number;

  @ApiPropertyOptional({
    default: 0,
    description: 'Zero-pad width; 0 disables padding',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(12)
  digits?: number;

  @ApiPropertyOptional() @IsOptional() @IsBoolean() isDefault?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isLocked?: boolean;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  periodIndicator?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() effectiveFrom?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() effectiveTo?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  remarks?: string;
}
export class UpdateNumberingSeriesDto extends PartialType(
  CreateNumberingSeriesDto,
) {}

// ─── USER GROUPS / DEFAULTS ───────────────────────────────────────────────────
export class CreateUserGroupDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(20) code!: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;

  @ApiPropertyOptional({
    type: [String],
    description: 'User ids to place in the group',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(1000)
  @IsUUID('all', { each: true })
  memberIds?: string[];
}
export class UpdateUserGroupDto extends PartialType(CreateUserGroupDto) {}

export class CreateUserDefaultsGroupDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(20) code!: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100) name!: string;

  @ApiPropertyOptional({
    description: 'Grouped defaults keyed by the window tab',
  })
  @IsOptional()
  @IsObject()
  defaults?: Record<string, unknown>;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(1000)
  @MaxLength(64, { each: true })
  userIds?: string[];
}
export class UpdateUserDefaultsGroupDto extends PartialType(
  CreateUserDefaultsGroupDto,
) {}

// ─── PREDEFINED TEXT / GEOGRAPHY ──────────────────────────────────────────────
export class CreatePredefinedTextDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(20) code!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(4000) text!: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}
export class UpdatePredefinedTextDto extends PartialType(
  CreatePredefinedTextDto,
) {}

export class CreateCountryDto {
  @ApiProperty({ example: 'PK' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  code!: string;
  @ApiProperty({ example: 'Pakistan' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  addressFormat?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}
export class UpdateCountryDto extends PartialType(CreateCountryDto) {}

export class CreateStateRegionDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(64) countryId!: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(10) code!: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}

// ─── ALERTS ───────────────────────────────────────────────────────────────────
export class CreateAlertDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
  @ApiPropertyOptional({ enum: AlertPriority })
  @IsOptional()
  @IsEnum(AlertPriority)
  priority?: AlertPriority;
  // Timed alerts need a scheduler the hosting does not provide yet, so only
  // event alerts can be created.
  @ApiPropertyOptional({ enum: [AlertFrequency.ON_EVENT] })
  @IsOptional()
  @IsIn([AlertFrequency.ON_EVENT], {
    message: 'Only event alerts are supported.',
  })
  frequency?: AlertFrequency;

  @ApiProperty({
    enum: ALERT_EVENT_KEYS,
    description: 'Event that fires this alert',
  })
  @IsIn(ALERT_EVENT_KEYS, {
    message: `eventKey must be one of: ${ALERT_EVENT_KEYS.join(', ')}`,
  })
  eventKey!: string;

  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;

  @ApiPropertyOptional({ type: [String], description: 'Users to subscribe' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(500)
  @IsUUID('all', { each: true })
  recipientIds?: string[];
}
export class UpdateAlertDto extends PartialType(CreateAlertDto) {}

// ─── APPROVALS ────────────────────────────────────────────────────────────────
export class CreateApprovalStageDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({
    default: 1,
    description: 'How many approvers must approve',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  requiredApprovals?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  remarks?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;

  @ApiProperty({
    type: [String],
    description: 'Users who may approve at this stage',
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @ArrayMaxSize(100)
  @MaxLength(64, { each: true })
  approverIds!: string[];
}
export class UpdateApprovalStageDto extends PartialType(
  CreateApprovalStageDto,
) {}

export class CreateApprovalTemplateDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;

  @ApiProperty({ type: [String], example: ['ar_invoice', 'purchase_order'] })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @ArrayMaxSize(100)
  @MaxLength(50, { each: true })
  documentTypes!: string[];

  @ApiPropertyOptional({
    description:
      'Trigger terms. { always: true } fires for every document; otherwise ' +
      '{ conditions: [{ field, op, value }], match: "all" | "any" }.',
    example: {
      conditions: [{ field: 'total', op: 'gt', value: 500000 }],
      match: 'all',
    },
  })
  @IsOptional()
  @IsObject()
  terms?: Record<string, unknown>;

  @ApiPropertyOptional() @IsOptional() @IsDateString() validFrom?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() validTo?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Originators this template watches. Empty = everyone.',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(1000)
  @MaxLength(64, { each: true })
  originatorIds?: string[];

  @ApiProperty({
    type: [String],
    description: 'Stage ids, in the order they must clear',
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @ArrayMaxSize(50)
  @MaxLength(64, { each: true })
  stageIds!: string[];
}
export class UpdateApprovalTemplateDto extends PartialType(
  CreateApprovalTemplateDto,
) {}

export class SubmitForApprovalDto {
  @ApiProperty({ example: 'ar_invoice' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  documentType!: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  documentId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  documentNumber?: string;

  @ApiProperty({
    description:
      'The document being submitted; used to evaluate template terms',
  })
  @IsObject()
  document!: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  remarks?: string;
}

export class ApprovalDecisionDto {
  @ApiProperty({ enum: ApprovalDecision })
  @IsEnum(ApprovalDecision)
  decision!: ApprovalDecision;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  remarks?: string;
}

export class CreateSubstituteAuthorizerDto {
  @ApiPropertyOptional({
    description: 'Limit to one template. Omit for all templates.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  templateId?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  originalUserId!: string;
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  substituteUserId!: string;
  @ApiProperty() @IsDateString() validFrom!: string;
  @ApiProperty() @IsDateString() validTo!: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}
export class UpdateSubstituteAuthorizerDto extends PartialType(
  CreateSubstituteAuthorizerDto,
) {}
