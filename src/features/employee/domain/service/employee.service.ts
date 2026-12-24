import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateEmployeeDto } from '../request/create-employee.dto';
import { UpdateEmployeeDto } from '../request/update-employee.dto';
import { EmployeeResponse } from '../response/employee-response.dto';
import { EmployeeRepository } from '../repository/employee.repository';
import { EmployeeStatus } from '../../../../common/enum/employee-status.enum';

@Injectable()
export class EmployeeService {
  constructor(private readonly employeeRepository: EmployeeRepository) {}

  async create(dto: CreateEmployeeDto): Promise<EmployeeResponse> {
    await this.ensureUnique(dto.email, dto.employeeCode);

    const employee = this.employeeRepository.create({
      ...dto,
      phone: dto.phone ?? null,
      jobTitle: dto.jobTitle ?? null,
      department: dto.department ?? null,
      hireDate: dto.hireDate ?? null,
      status: dto.status ?? EmployeeStatus.ACTIVE,
    });

    const saved = await this.employeeRepository.save(employee);
    return EmployeeResponse.from(saved);
  }

  async findAll(): Promise<EmployeeResponse[]> {
    const employees = await this.employeeRepository.findAll();
    return employees.map((employee) => EmployeeResponse.from(employee));
  }

  async findOne(id: string): Promise<EmployeeResponse> {
    const employee = await this.employeeRepository.findById(id);
    if (!employee) {
      throw new NotFoundException(`Employee ${id} was not found`);
    }
    return EmployeeResponse.from(employee);
  }

  async update(id: string, dto: UpdateEmployeeDto): Promise<EmployeeResponse> {
    const employee = await this.employeeRepository.findById(id);
    if (!employee) {
      throw new NotFoundException(`Employee ${id} was not found`);
    }

    await this.ensureUnique(dto.email, dto.employeeCode, id);

    Object.assign(employee, dto);
    const saved = await this.employeeRepository.save(employee);
    return EmployeeResponse.from(saved);
  }

  async remove(id: string): Promise<void> {
    const employee = await this.employeeRepository.findById(id);
    if (!employee) {
      throw new NotFoundException(`Employee ${id} was not found`);
    }
    await this.employeeRepository.remove(employee);
  }

  private async ensureUnique(
    email?: string,
    employeeCode?: string,
    currentId?: string,
  ): Promise<void> {
    if (email) {
      const existingEmail = await this.employeeRepository.findByEmail(email);
      if (existingEmail && existingEmail.id !== currentId) {
        throw new ConflictException(`Email ${email} is already in use`);
      }
    }

    if (employeeCode) {
      const existingCode =
        await this.employeeRepository.findByEmployeeCode(employeeCode);
      if (existingCode && existingCode.id !== currentId) {
        throw new ConflictException(
          `Employee code ${employeeCode} is already in use`,
        );
      }
    }
  }
}
