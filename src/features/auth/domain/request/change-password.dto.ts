import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ example: 'current-password', minLength: 6, maxLength: 64 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(64)
  currentPassword: string;

  @ApiProperty({ example: 'newPass12', minLength: 6, maxLength: 64 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(64)
  newPassword: string;
}
