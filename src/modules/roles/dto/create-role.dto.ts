import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PermissionScope } from '@prisma/client';

export class RolePermissionAssignmentDto {
  @IsString()
  @MaxLength(100)
  permissionKey: string;

  @IsEnum(PermissionScope)
  @IsOptional()
  scope?: PermissionScope;
}

export class CreateRoleDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  domain?: string;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @IsEnum(PermissionScope)
  @IsOptional()
  defaultScope?: PermissionScope;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RolePermissionAssignmentDto)
  @ArrayUnique(
    (p: RolePermissionAssignmentDto) =>
      `${p.permissionKey}:${p.scope ?? 'ALL'}`,
  )
  @IsOptional()
  @ArrayMaxSize(1000)
  permissions?: RolePermissionAssignmentDto[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @ArrayMaxSize(100)
  @MaxLength(64, { each: true })
  permissionSetIds?: string[];
}

export class UpdateRoleDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  domain?: string;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @IsEnum(PermissionScope)
  @IsOptional()
  defaultScope?: PermissionScope;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RolePermissionAssignmentDto)
  @IsOptional()
  @ArrayMaxSize(1000)
  permissions?: RolePermissionAssignmentDto[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @ArrayMaxSize(100)
  @MaxLength(64, { each: true })
  permissionSetIds?: string[];
}

export class CloneRoleDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;
}
