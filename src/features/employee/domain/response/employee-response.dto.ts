import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmployeeRole } from '../../../../common/enum/employee-role.enum';
import { EmployeeStatus } from '../../../../common/enum/employee-status.enum';
import { AttachmentResponse } from '../../../attachment/domain/response/attachment-response.dto';
import { Employee } from '../entity/employee.entity';
import { ReportsToResponse } from './reports-to-response.dto';

export class EmployeeResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  employeeCode: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  email: string;

  @ApiPropertyOptional({ nullable: true, type: String, example: null })
  phone: string | null;

  @ApiPropertyOptional({ nullable: true, type: String, example: null })
  jobTitle: string | null;

  @ApiPropertyOptional({ nullable: true, type: String, example: null })
  position: string | null;

  @ApiProperty({ enum: EmployeeRole })
  role: EmployeeRole;

  @ApiPropertyOptional({ nullable: true, type: String, example: null })
  reportsToId: string | null;

  @ApiPropertyOptional({ type: ReportsToResponse, nullable: true })
  reportsTo: ReportsToResponse | null;

  @ApiPropertyOptional({ nullable: true, type: String, example: null })
  department: string | null;

  @ApiPropertyOptional({ nullable: true, type: String, example: '2026-01-15' })
  hireDate: string | null;

  @ApiProperty({ enum: EmployeeStatus })
  status: EmployeeStatus;

  @ApiProperty({ type: [AttachmentResponse] })
  attachments: AttachmentResponse[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  static from(employee: Employee): EmployeeResponse {
    const response = new EmployeeResponse();
    response.id = employee.id;
    response.employeeCode = employee.employeeCode;
    response.firstName = employee.firstName;
    response.lastName = employee.lastName;
    response.email = employee.email;
    response.phone = employee.phone;
    response.jobTitle = employee.jobTitle;
    response.position = employee.position;
    response.role = employee.role;
    response.reportsToId = employee.reportsToId;
    response.reportsTo = employee.reportsTo
      ? ReportsToResponse.from(employee.reportsTo)
      : null;
    response.department = employee.department;
    response.hireDate = employee.hireDate;
    response.status = employee.status;
    response.attachments = (employee.attachments ?? []).map((item) =>
      AttachmentResponse.from(item),
    );
    response.createdAt = employee.createdAt;
    response.updatedAt = employee.updatedAt;
    return response;
  }
}
