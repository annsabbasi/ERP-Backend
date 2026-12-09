import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Enter your current password.' })
  @MaxLength(1024)
  currentPassword!: string;

  // Length and character rules come from the company's password policy.
  @IsString()
  @IsNotEmpty({ message: 'Enter a new password.' })
  @MaxLength(128)
  newPassword!: string;
}
