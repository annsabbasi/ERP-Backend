import {
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { BillingInterval } from '@prisma/client';

/** Company-onboarding wizard payload (Section 4.3). */
export class OnboardCompanyDto {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsString()
  @Matches(/^[a-z0-9-]+$/, {
    message: 'slug must be lowercase letters, numbers, and hyphens only',
  })
  @MaxLength(100)
  slug: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  industry?: string; // template key — defaults to 'generic'

  @IsString()
  @IsOptional()
  @MaxLength(100)
  country?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  currency?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  locale?: string;

  @IsString()
  @IsOptional()
  @MaxLength(64)
  timezone?: string;

  @IsInt()
  @Min(1)
  @Max(12)
  @IsOptional()
  fiscalYearStart?: number;

  // Subscription
  @IsString()
  @MaxLength(50)
  planKey: string;

  @IsEnum(BillingInterval)
  @IsOptional()
  billingInterval?: BillingInterval;

  // First Company Admin
  @IsString()
  @MaxLength(200)
  adminName: string;

  @IsEmail()
  @MaxLength(254)
  adminEmail: string;

  @IsString()
  @MinLength(8)
  @IsOptional()
  @MaxLength(128)
  adminPassword?: string; // optional — server generates one if omitted
}
