import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { createReadStream } from 'fs';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import {
  ApiDataResponse,
  ApiEmptyDataResponse,
} from '../../../common/decorators/api-data-response.decorator';
import { PaginationResponse } from '../../../common/dto/pagination-response.dto';
import { AttachmentType } from '../../../common/enum/attachment-type.enum';
import {
  absoluteAttachmentPath,
  attachmentMulterOptions,
} from '../../../config/file-storage';
import { AuthUser } from '../../auth/domain/types/auth-user';
import { AttachmentFilterQueryDto } from '../domain/request/attachment-filter-query.dto';
import { CreateAttachmentDto } from '../domain/request/create-attachment.dto';
import { AttachmentListResponse } from '../domain/response/attachment-list-response.dto';
import { AttachmentResponse } from '../domain/response/attachment-response.dto';
import { AttachmentService } from '../domain/service/attachment.service';

@ApiTags('Attachments')
@ApiBearerAuth()
@Controller('attachments')
export class AttachmentController {
  constructor(private readonly attachments: AttachmentService) {}

  @Post()
  @ApiOperation({ summary: 'Upload an attachment for an employee' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['employeeId', 'file'],
      properties: {
        employeeId: {
          type: 'string',
          format: 'uuid',
          description: 'Employee this file belongs to',
        },
        type: {
          type: 'string',
          enum: Object.values(AttachmentType),
          default: AttachmentType.OTHER,
        },
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', attachmentMulterOptions))
  @ApiDataResponse(AttachmentResponse, 201)
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateAttachmentDto,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<AttachmentResponse> {
    return this.attachments.create(user, dto.employeeId, dto.type, file);
  }

  @Get()
  @ApiOperation({ summary: 'List attachments' })
  @ApiDataResponse(AttachmentListResponse)
  findAll(
    @CurrentUser() user: AuthUser,
    @Query() query: AttachmentFilterQueryDto,
  ): Promise<PaginationResponse<AttachmentResponse>> {
    return this.attachments.findAll(user, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get attachment metadata' })
  @ApiDataResponse(AttachmentResponse)
  @ApiNotFoundResponse()
  findOne(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AttachmentResponse> {
    return this.attachments.findOne(user, id);
  }

  @Get(':id/file')
  @ApiOperation({ summary: 'Download the attachment file' })
  @ApiNotFoundResponse()
  async download(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<StreamableFile> {
    const attachment = await this.attachments.getFile(user, id);
    const stream = createReadStream(absoluteAttachmentPath(attachment.path));
    return new StreamableFile(stream, {
      type: attachment.mimeType,
      disposition: `attachment; filename="${attachment.originalName}"`,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an attachment and its file' })
  @ApiEmptyDataResponse()
  @ApiNotFoundResponse()
  remove(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.attachments.remove(user, id);
  }
}
