import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiDataResponse,
  ApiEmptyDataResponse,
} from '../../../common/decorators/api-data-response.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { PaginationResponse } from '../../../common/dto/pagination-response.dto';
import { AttachmentType } from '../../../common/enum/attachment-type.enum';
import { EmployeeRole } from '../../../common/enum/employee-role.enum';
import { EmployeeStatus } from '../../../common/enum/employee-status.enum';
import {
  ATTACHMENT_MAX_FILES,
  attachmentMulterOptions,
} from '../../../config/file-storage';
import { EmployeeService } from '../domain/service/employee.service';
import { CreateEmployeeDto } from '../domain/request/create-employee.dto';
import { UpdateEmployeeDto } from '../domain/request/update-employee.dto';
import { EmployeeFilterQueryDto } from '../domain/request/employee-filter-query.dto';
import { EmployeeListResponse } from '../domain/response/employee-list-response.dto';
import { EmployeeResponse } from '../domain/response/employee-response.dto';

const employeeFormProperties = {
  employeeCode: { type: 'string', example: 'EMP-001' },
  firstName: { type: 'string', example: 'Arkar' },
  lastName: { type: 'string', example: 'Nyein' },
  email: { type: 'string', example: 'arkar@company.com' },
  phone: { type: 'string', example: '+959123456789' },
  jobTitle: { type: 'string' },
  position: { type: 'string' },
  role: { type: 'string', enum: Object.values(EmployeeRole) },
  reportsToId: { type: 'string', format: 'uuid' },
  department: { type: 'string' },
  hireDate: { type: 'string', example: '2026-01-15' },
  status: { type: 'string', enum: Object.values(EmployeeStatus) },
  attachmentType: { type: 'string', enum: Object.values(AttachmentType) },
  files: {
    type: 'array',
    items: { type: 'string', format: 'binary' },
  },
};

@ApiTags('Employees')
@ApiBearerAuth()
@Controller('employees')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  @Roles(EmployeeRole.HR, EmployeeRole.MANAGER)
  @ApiOperation({ summary: 'Create employee (multipart form, optional files)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['employeeCode', 'firstName', 'lastName', 'email'],
      properties: employeeFormProperties,
    },
  })
  @UseInterceptors(
    FilesInterceptor('files', ATTACHMENT_MAX_FILES, attachmentMulterOptions),
  )
  @ApiDataResponse(EmployeeResponse, 201)
  create(
    @Body() dto: CreateEmployeeDto,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<EmployeeResponse> {
    return this.employeeService.create(dto, files);
  }

  @Get()
  @ApiOperation({ summary: 'List employees' })
  @ApiDataResponse(EmployeeListResponse)
  findAll(
    @Query() query: EmployeeFilterQueryDto,
  ): Promise<PaginationResponse<EmployeeResponse>> {
    return this.employeeService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee by id' })
  @ApiDataResponse(EmployeeResponse)
  @ApiNotFoundResponse()
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<EmployeeResponse> {
    return this.employeeService.findOne(id);
  }

  @Put(':id')
  @Roles(EmployeeRole.HR, EmployeeRole.MANAGER)
  @ApiOperation({ summary: 'Update employee (multipart form, optional files)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: employeeFormProperties,
    },
  })
  @UseInterceptors(
    FilesInterceptor('files', ATTACHMENT_MAX_FILES, attachmentMulterOptions),
  )
  @ApiDataResponse(EmployeeResponse)
  @ApiNotFoundResponse()
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEmployeeDto,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<EmployeeResponse> {
    return this.employeeService.update(id, dto, files);
  }

  @Delete(':id')
  @Roles(EmployeeRole.HR, EmployeeRole.MANAGER)
  @ApiOperation({ summary: 'Delete employee' })
  @ApiEmptyDataResponse()
  @ApiNotFoundResponse()
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.employeeService.remove(id);
  }
}
