import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(4)
  @MaxLength(1024)
  password: string;

  // Company slug required for non-super-admin logins (e.g. "demo")
  @IsString()
  @IsOptional()
  @MaxLength(100)
  companySlug?: string;
}
