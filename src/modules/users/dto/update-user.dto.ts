import {
  IsEmail,
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  ArrayMaxSize,
} from 'class-validator';
import { UserRoleType } from '@prisma/client';

export class UpdateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  @IsOptional()
  name?: string;

  @IsEmail()
  @MaxLength(254)
  @IsOptional()
  email?: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @IsOptional()
  password?: string;

  @IsEnum(UserRoleType)
  @IsOptional()
  roleType?: UserRoleType;

  @IsString()
  @IsOptional()
  @MaxLength(64)
  departmentId?: string;

  @IsArray()
  @ArrayMaxSize(200)
  @IsString({ each: true })
  @IsOptional()
  @MaxLength(64, { each: true })
  roleIds?: string[];

  @IsArray()
  @ArrayMaxSize(200)
  @IsString({ each: true })
  @IsOptional()
  @MaxLength(64, { each: true })
  moduleIds?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
