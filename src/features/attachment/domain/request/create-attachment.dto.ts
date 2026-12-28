import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { AttachmentType } from '../../../../common/enum/attachment-type.enum';

export class CreateAttachmentDto {
  @ApiProperty({
    example: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    description: 'Employee this file belongs to',
  })
  @IsUUID()
  employeeId: string;

  @ApiPropertyOptional({ enum: AttachmentType, default: AttachmentType.OTHER })
  @IsOptional()
  @IsEnum(AttachmentType)
  type?: AttachmentType;
}
