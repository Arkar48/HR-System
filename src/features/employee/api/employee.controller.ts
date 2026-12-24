import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { EmployeeService } from '../domain/service/employee.service';
import { CreateEmployeeDto } from '../domain/request/create-employee.dto';
import { UpdateEmployeeDto } from '../domain/request/update-employee.dto';
import { EmployeeResponse } from '../domain/response/employee-response.dto';

@ApiTags('employees')
@Controller('employees')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  @ApiOperation({ summary: 'Create employee' })
  @ApiCreatedResponse({ type: EmployeeResponse })
  create(@Body() dto: CreateEmployeeDto): Promise<EmployeeResponse> {
    return this.employeeService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List employees' })
  @ApiOkResponse({ type: [EmployeeResponse] })
  findAll(): Promise<EmployeeResponse[]> {
    return this.employeeService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee by id' })
  @ApiOkResponse({ type: EmployeeResponse })
  @ApiNotFoundResponse()
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<EmployeeResponse> {
    return this.employeeService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update employee' })
  @ApiOkResponse({ type: EmployeeResponse })
  @ApiNotFoundResponse()
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEmployeeDto,
  ): Promise<EmployeeResponse> {
    return this.employeeService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete employee' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.employeeService.remove(id);
  }
}
