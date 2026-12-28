import { ApiProperty } from '@nestjs/swagger';
import { EmployeeRole } from '../../../../common/enum/employee-role.enum';

export class TokenResponse {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  refreshToken: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType: string;

  @ApiProperty({ example: 900, description: 'Access token lifetime in seconds' })
  expiresIn: number;

  @ApiProperty({ enum: EmployeeRole })
  role: EmployeeRole;

  @ApiProperty()
  mustChangePassword: boolean;
}
