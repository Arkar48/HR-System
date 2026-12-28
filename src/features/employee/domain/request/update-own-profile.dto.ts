import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { AttachmentType } from '../../../../common/enum/attachment-type.enum';

const emptyToUndefined = ({ value }: { value: unknown }) =>
  value === '' ? undefined : value;

export class UpdateOwnProfileDto {
  @ApiPropertyOptional({ example: 'Arkar' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Nyein' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  lastName?: string;

  @ApiPropertyOptional({ example: '+959123456789' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional({
    enum: AttachmentType,
    default: AttachmentType.PHOTO,
    description: 'Type applied to uploaded profile files',
  })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEnum(AttachmentType)
  attachmentType?: AttachmentType;
}
