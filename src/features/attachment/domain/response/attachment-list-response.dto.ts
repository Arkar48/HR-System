import { ApiProperty } from '@nestjs/swagger';
import { PaginationResponse } from '../../../../common/dto/pagination-response.dto';
import { AttachmentResponse } from './attachment-response.dto';

export class AttachmentListResponse extends PaginationResponse<AttachmentResponse> {
  @ApiProperty({ type: [AttachmentResponse] })
  declare content: AttachmentResponse[];
}
