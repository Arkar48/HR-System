import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EmployeeRole } from '../common/enum/employee-role.enum';
import { EmployeeStatus } from '../common/enum/employee-status.enum';
import { hashSecret } from '../common/utils/password.util';
import { EmployeeRepository } from '../features/employee/domain/repository/employee.repository';

@Injectable()
export class AdminSeeder implements OnModuleInit {
  private readonly logger = new Logger(AdminSeeder.name);

  constructor(
    private readonly employees: EmployeeRepository,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const email = this.config.get<string>('DEFAULT_HR_EMAIL');
    const password = this.config.get<string>('DEFAULT_HR_PASSWORD');
    const employeeCode =
      this.config.get<string>('DEFAULT_HR_CODE') ?? 'HR-001';

    if (!email || !password) {
      this.logger.warn(
        'DEFAULT_HR_EMAIL or DEFAULT_HR_PASSWORD is missing. Default HR account was not seeded.',
      );
      return;
    }

    const passwordHash = await hashSecret(password);
    const existing = await this.employees.findByEmail(email);

    if (existing) {
      existing.passwordHash = passwordHash;
      existing.mustChangePassword = false;
      existing.role = EmployeeRole.HR;
      if (!existing.position) {
        existing.position = 'HR Manager';
      }
      if (!existing.jobTitle) {
        existing.jobTitle = 'Head of Human Resources';
      }
      if (!existing.department) {
        existing.department = 'Human Resources';
      }
      existing.status = EmployeeStatus.ACTIVE;
      await this.employees.save(existing);
      this.logger.log(
        `Default HR account ready: ${email} (password is permanent)`,
      );
      return;
    }

    const codeTaken = await this.employees.findByEmployeeCode(employeeCode);
    const employee = this.employees.create({
      employeeCode: codeTaken ? 'HR' : employeeCode,
      firstName: 'Yoke',
      lastName: 'Soe',
      email,
      phone: null,
      jobTitle: 'Head of Human Resources',
      position: 'HR Manager',
      role: EmployeeRole.HR,
      reportsToId: null,
      department: 'Human Resources',
      hireDate: '2026-01-01',
      status: EmployeeStatus.ACTIVE,
      passwordHash,
      mustChangePassword: false,
      refreshTokenHash: null,
      otpHash: null,
      otpExpiresAt: null,
    });
    await this.employees.save(employee);
    this.logger.log(
      `Created default HR account ${email} (no password change required)`,
    );
  }
}
