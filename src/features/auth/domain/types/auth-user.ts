import { EmployeeRole } from '../../../../common/enum/employee-role.enum';

export class AuthUser {
  id: string;
  email: string;
  role: EmployeeRole;
  mustChangePassword: boolean;
}
