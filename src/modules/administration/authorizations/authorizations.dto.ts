import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  AuthorizationLevel,
  AuthorizationSubjectType,
  PermissionScope,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

const PARENT_KEY = /^module:[a-z][a-z0-9_-]{0,49}$/;

export class AuthorizationSubjectQueryDto {
  @ApiProperty({ enum: AuthorizationSubjectType })
  @IsEnum(AuthorizationSubjectType)
  subjectType!: AuthorizationSubjectType;

  @ApiProperty()
  @IsUUID()
  subjectId!: string;
}

export class OverrideEntryDto {
  @ApiProperty({
    example: 'module:sales',
    description:
      'module:<slug>, a resource such as sales.order, or custom.<code>',
  })
  @IsString()
  @MaxLength(200)
  resourceKey!: string;

  @ApiPropertyOptional({
    enum: AuthorizationLevel,
    nullable: true,
    description: 'null removes the row and the node inherits again',
  })
  @ValidateIf((o: OverrideEntryDto) => o.level !== null)
  @IsEnum(AuthorizationLevel)
  level!: AuthorizationLevel | null;

  @ApiPropertyOptional({
    enum: PermissionScope,
    description:
      'Defaults to the narrowest scope the grantor holds on what the row grants',
  })
  @IsOptional()
  @IsEnum(PermissionScope)
  scope?: PermissionScope;
}

export class SaveOverridesDto extends AuthorizationSubjectQueryDto {
  @ApiProperty({ type: [OverrideEntryDto] })
  @IsArray()
  @ArrayMaxSize(2000)
  @ValidateNested({ each: true })
  @Type(() => OverrideEntryDto)
  entries!: OverrideEntryDto[];
}

export class CreateCustomAuthorizationDto {
  @ApiProperty({ example: 'approve_discounts' })
  @Matches(/^[a-z][a-z0-9_]{1,49}$/, {
    message:
      'code must start with a letter and use only lower-case letters, digits and underscores (2-50 characters)',
  })
  code!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({
    description: 'Module this authorization is listed under, e.g. module:sales',
  })
  @IsOptional()
  @Matches(PARENT_KEY, { message: 'parentKey must be module:<module>' })
  parentKey?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCustomAuthorizationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ description: 'Empty clears it' })
  @IsOptional()
  @ValidateIf((o: UpdateCustomAuthorizationDto) => o.parentKey !== '')
  @Matches(PARENT_KEY, { message: 'parentKey must be module:<module>' })
  parentKey?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CopyOverridesDto {
  @ApiProperty({ enum: AuthorizationSubjectType })
  @IsEnum(AuthorizationSubjectType)
  fromType!: AuthorizationSubjectType;

  @ApiProperty()
  @IsUUID()
  fromId!: string;

  @ApiProperty({ enum: AuthorizationSubjectType })
  @IsEnum(AuthorizationSubjectType)
  toType!: AuthorizationSubjectType;

  @ApiProperty()
  @IsUUID()
  toId!: string;
}
