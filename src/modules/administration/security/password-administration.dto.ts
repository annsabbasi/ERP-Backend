import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, Max, Min } from 'class-validator';
import { MIN_PASSWORD_LENGTH_FLOOR } from '../../auth/services/password-policy.service';

export class SavePasswordPolicyDto {
  @ApiPropertyOptional({ minimum: MIN_PASSWORD_LENGTH_FLOOR, maximum: 128 })
  @IsOptional()
  @IsInt()
  @Min(MIN_PASSWORD_LENGTH_FLOOR)
  @Max(128)
  passwordMinLength?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  passwordRequireUppercase?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  passwordRequireNumber?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  passwordRequireSymbol?: boolean;

  @ApiPropertyOptional({
    description: '0 switches expiry off',
    minimum: 0,
    maximum: 3650,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(3650)
  passwordExpiryDays?: number;

  @ApiPropertyOptional({
    description:
      'How many recent passwords, the current one included, may not be reused',
    minimum: 0,
    maximum: 24,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(24)
  passwordHistoryCount?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  maxFailedAttempts?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: 1440 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1440)
  lockoutMinutes?: number;
}
