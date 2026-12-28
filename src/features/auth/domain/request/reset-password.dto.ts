import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Length, MaxLength, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ example: 'arkar@company.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '123456', description: '6-digit OTP from email' })
  @IsString()
  @Length(6, 6)
  otp: string;

  @ApiProperty({ example: 'newPass12', minLength: 6, maxLength: 64 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(64)
  newPassword: string;
}
