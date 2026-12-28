import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmployeeRole } from '../../../../common/enum/employee-role.enum';
import { Employee } from '../entity/employee.entity';

export class ReportsToResponse {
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

  @ApiPropertyOptional({ nullable: true, type: String })
  position: string | null;

  @ApiProperty({ enum: EmployeeRole })
  role: EmployeeRole;

  static from(employee: Employee): ReportsToResponse {
    const response = new ReportsToResponse();
    response.id = employee.id;
    response.employeeCode = employee.employeeCode;
    response.firstName = employee.firstName;
    response.lastName = employee.lastName;
    response.email = employee.email;
    response.position = employee.position;
    response.role = employee.role;
    return response;
  }
}
