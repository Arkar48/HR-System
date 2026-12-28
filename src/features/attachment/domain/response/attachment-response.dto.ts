import { ApiProperty } from '@nestjs/swagger';
import { AttachmentType } from '../../../../common/enum/attachment-type.enum';
import { Attachment } from '../entity/attachment.entity';

export class AttachmentResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  originalName: string;

  @ApiProperty()
  storedName: string;

  @ApiProperty({ example: 'attachment/<employee-id>/<file>' })
  path: string;

  @ApiProperty()
  mimeType: string;

  @ApiProperty()
  size: number;

  @ApiProperty()
  extension: string;

  @ApiProperty({ enum: AttachmentType })
  type: AttachmentType;

  @ApiProperty()
  employeeId: string;

  @ApiProperty()
  createdAt: Date;

  static from(attachment: Attachment): AttachmentResponse {
    const response = new AttachmentResponse();
    response.id = attachment.id;
    response.originalName = attachment.originalName;
    response.storedName = attachment.storedName;
    response.path = attachment.path;
    response.mimeType = attachment.mimeType;
    response.size = attachment.size;
    response.extension = attachment.extension;
    response.type = attachment.type;
    response.employeeId = attachment.employeeId;
    response.createdAt = attachment.createdAt;
    return response;
  }
}
