import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PermissionScope } from '@prisma/client';

export class PermissionSetItemDto {
  @IsString()
  @MaxLength(100)
  permissionKey: string;

  @IsEnum(PermissionScope)
  @IsOptional()
  scope?: PermissionScope;
}

export class CreatePermissionSetDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PermissionSetItemDto)
  @IsOptional()
  @ArrayMaxSize(1000)
  items?: PermissionSetItemDto[];
}

export class UpdatePermissionSetDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;
}

export class ReplaceItemsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PermissionSetItemDto)
  @ArrayUnique(
    (item: PermissionSetItemDto) =>
      `${item.permissionKey}:${item.scope ?? 'ALL'}`,
  )
  @ArrayMaxSize(1000)
  items: PermissionSetItemDto[];
}
