import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmployeeStatus } from '../../../../common/enum/employee-status.enum';
import { Employee } from '../entity/employee.entity';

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

  @ApiPropertyOptional({ nullable: true })
  phone: string | null;

  @ApiPropertyOptional({ nullable: true })
  jobTitle: string | null;

  @ApiPropertyOptional({ nullable: true })
  department: string | null;

  @ApiPropertyOptional({ nullable: true })
  hireDate: string | null;

  @ApiProperty({ enum: EmployeeStatus })
  status: EmployeeStatus;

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
    response.department = employee.department;
    response.hireDate = employee.hireDate;
    response.status = employee.status;
    response.createdAt = employee.createdAt;
    response.updatedAt = employee.updatedAt;
    return response;
  }
}
