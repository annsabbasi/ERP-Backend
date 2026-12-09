import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { NotificationChannel, NotificationDigest } from '@prisma/client';

export class UpsertPreferenceDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  category?: string; // defaults to "*"

  @IsEnum(NotificationChannel)
  channel: NotificationChannel;

  @IsBoolean()
  enabled: boolean;

  @IsEnum(NotificationDigest)
  @IsOptional()
  digest?: NotificationDigest;
}

export class CreateWebhookEndpointDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsUrl({ require_tld: false })
  @MaxLength(2000)
  url: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @ArrayMaxSize(100)
  @MaxLength(100, { each: true })
  eventFilters?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateWebhookEndpointDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsUrl({ require_tld: false })
  @IsOptional()
  @MaxLength(2000)
  url?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @ArrayMaxSize(100)
  @MaxLength(100, { each: true })
  eventFilters?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  @IsOptional()
  @MaxLength(256)
  secret?: string;
}

export class TestWebhookDto {
  @IsString()
  @MaxLength(100)
  eventKey: string;

  @IsObject()
  @IsOptional()
  payload?: Record<string, unknown>;
}
