import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaginationResponse } from '../../../../common/dto/pagination-response.dto';
import { CreateEmployeeDto } from '../request/create-employee.dto';
import { EmployeeFilterQueryDto } from '../request/employee-filter-query.dto';
import { UpdateEmployeeDto } from '../request/update-employee.dto';
import { UpdateOwnProfileDto } from '../request/update-own-profile.dto';
import { EmployeeResponse } from '../response/employee-response.dto';
import { MailService } from '../../../../config/mail.service';
import {
  generateTempPassword,
  hashSecret,
} from '../../../../common/utils/password.util';
import { EmployeeRepository } from '../repository/employee.repository';
import { EmployeeRole } from '../../../../common/enum/employee-role.enum';
import { EmployeeStatus } from '../../../../common/enum/employee-status.enum';
import { AttachmentService } from '../../../attachment/domain/service/attachment.service';
import { AttachmentType } from '../../../../common/enum/attachment-type.enum';

@Injectable()
export class EmployeeService {
  constructor(
    private readonly employeeRepository: EmployeeRepository,
    private readonly mail: MailService,
    private readonly attachments: AttachmentService,
  ) {}

  async create(
    dto: CreateEmployeeDto,
    files?: Express.Multer.File[],
  ): Promise<EmployeeResponse> {
    const { attachmentType, ...data } = dto;
    await this.ensureUnique(data.email, data.employeeCode);
    await this.ensureManager(data.reportsToId);

    const tempPassword = generateTempPassword();
    const employee = this.employeeRepository.create({
      ...data,
      phone: data.phone ?? null,
      jobTitle: data.jobTitle ?? null,
      position: data.position ?? null,
      role: data.role ?? EmployeeRole.EMPLOYEE,
      reportsToId: data.reportsToId ?? null,
      department: data.department ?? null,
      hireDate: data.hireDate ?? null,
      status: data.status ?? EmployeeStatus.ACTIVE,
      passwordHash: await hashSecret(tempPassword),
      mustChangePassword: true,
      refreshTokenHash: null,
      otpHash: null,
      otpExpiresAt: null,
    });

    const saved = await this.employeeRepository.save(employee);
    await this.attachments.saveFiles(saved.id, files, attachmentType);
    await this.mail.sendTemporaryPassword(
      saved.email,
      `${saved.firstName} ${saved.lastName}`,
      tempPassword,
    );
    return this.findOne(saved.id);
  }

  async findAll(
    query: EmployeeFilterQueryDto,
  ): Promise<PaginationResponse<EmployeeResponse>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [employees, total] = await this.employeeRepository.findPage(query);

    return PaginationResponse.of(
      employees.map((employee) => EmployeeResponse.from(employee)),
      page,
      limit,
      total,
    );
  }

  async findOne(id: string): Promise<EmployeeResponse> {
    const employee = await this.employeeRepository.findById(id);
    if (!employee) {
      throw new NotFoundException(`Employee ${id} was not found`);
    }
    return EmployeeResponse.from(employee);
  }

  async update(
    id: string,
    dto: UpdateEmployeeDto,
    files?: Express.Multer.File[],
  ): Promise<EmployeeResponse> {
    const employee = await this.employeeRepository.findById(id);
    if (!employee) {
      throw new NotFoundException(`Employee ${id} was not found`);
    }

    const { attachmentType, ...data } = dto;
    await this.ensureUnique(data.email, data.employeeCode, id);
    const reportsToId =
      data.reportsToId === undefined ? employee.reportsToId : data.reportsToId;
    await this.ensureManager(reportsToId, id);

    Object.assign(employee, data, { reportsToId });
    await this.employeeRepository.save(employee);
    await this.attachments.saveFiles(id, files, attachmentType);
    return this.findOne(id);
  }

  async updateOwnProfile(
    userId: string,
    dto: UpdateOwnProfileDto,
    files?: Express.Multer.File[],
  ): Promise<EmployeeResponse> {
    const employee = await this.employeeRepository.findById(userId);
    if (!employee) {
      throw new NotFoundException(`Employee ${userId} was not found`);
    }

    if (dto.firstName !== undefined) {
      employee.firstName = dto.firstName;
    }
    if (dto.lastName !== undefined) {
      employee.lastName = dto.lastName;
    }
    if (dto.phone !== undefined) {
      employee.phone = dto.phone;
    }

    await this.employeeRepository.save(employee);
    await this.attachments.saveFiles(
      userId,
      files,
      dto.attachmentType ?? AttachmentType.PHOTO,
    );
    return this.findOne(userId);
  }

  async remove(id: string): Promise<void> {
    const employee = await this.employeeRepository.findById(id);
    if (!employee) {
      throw new NotFoundException(`Employee ${id} was not found`);
    }
    await this.attachments.removeForEmployee(id);
    await this.employeeRepository.remove(employee);
  }

  private async ensureManager(
    reportsToId?: string | null,
    currentId?: string,
  ): Promise<void> {
    if (!reportsToId) {
      return;
    }
    if (currentId && reportsToId === currentId) {
      throw new BadRequestException('An employee cannot report to themselves');
    }
    const manager = await this.employeeRepository.findById(reportsToId);
    if (!manager) {
      throw new BadRequestException(
        `Report-to employee ${reportsToId} was not found`,
      );
    }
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
