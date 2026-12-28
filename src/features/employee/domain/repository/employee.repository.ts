import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from '../entity/employee.entity';
import { EmployeeFilterQueryDto } from '../request/employee-filter-query.dto';

@Injectable()
export class EmployeeRepository {
  constructor(
    @InjectRepository(Employee)
    private readonly repo: Repository<Employee>,
  ) {}

  create(data: Partial<Employee>): Employee {
    return this.repo.create(data);
  }

  save(employee: Employee): Promise<Employee> {
    return this.repo.save(employee);
  }

  findPage(query: EmployeeFilterQueryDto): Promise<[Employee[], number]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const sortBy = query.sortBy ?? 'createdAt';
    const sortOrder = query.sortOrder ?? 'DESC';

    const qb = this.repo
      .createQueryBuilder('employee')
      .leftJoinAndSelect('employee.reportsTo', 'reportsTo');

    if (query.search) {
      qb.andWhere(
        `(
          employee.firstName ILIKE :search
          OR employee.lastName ILIKE :search
          OR employee.email ILIKE :search
          OR employee.employeeCode ILIKE :search
          OR employee.phone ILIKE :search
        )`,
        { search: `%${query.search}%` },
      );
    }

    if (query.employeeCode) {
      qb.andWhere('employee.employeeCode ILIKE :employeeCode', {
        employeeCode: `%${query.employeeCode}%`,
      });
    }

    if (query.firstName) {
      qb.andWhere('employee.firstName ILIKE :firstName', {
        firstName: `%${query.firstName}%`,
      });
    }

    if (query.lastName) {
      qb.andWhere('employee.lastName ILIKE :lastName', {
        lastName: `%${query.lastName}%`,
      });
    }

    if (query.email) {
      qb.andWhere('employee.email ILIKE :email', {
        email: `%${query.email}%`,
      });
    }

    if (query.phone) {
      qb.andWhere('employee.phone ILIKE :phone', {
        phone: `%${query.phone}%`,
      });
    }

    if (query.jobTitle) {
      qb.andWhere('employee.jobTitle ILIKE :jobTitle', {
        jobTitle: `%${query.jobTitle}%`,
      });
    }

    if (query.position) {
      qb.andWhere('employee.position ILIKE :position', {
        position: `%${query.position}%`,
      });
    }

    if (query.role) {
      qb.andWhere('employee.role = :role', { role: query.role });
    }

    if (query.reportsToId) {
      qb.andWhere('employee.reportsToId = :reportsToId', {
        reportsToId: query.reportsToId,
      });
    }

    if (query.department) {
      qb.andWhere('employee.department ILIKE :department', {
        department: `%${query.department}%`,
      });
    }

    if (query.status) {
      qb.andWhere('employee.status = :status', { status: query.status });
    }

    if (query.hireDateFrom) {
      qb.andWhere('employee.hireDate >= :hireDateFrom', {
        hireDateFrom: query.hireDateFrom,
      });
    }

    if (query.hireDateTo) {
      qb.andWhere('employee.hireDate <= :hireDateTo', {
        hireDateTo: query.hireDateTo,
      });
    }

    if (query.createdFrom) {
      qb.andWhere('employee.createdAt::date >= :createdFrom', {
        createdFrom: query.createdFrom,
      });
    }

    if (query.createdTo) {
      qb.andWhere('employee.createdAt::date <= :createdTo', {
        createdTo: query.createdTo,
      });
    }

    qb.orderBy(`employee.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    return qb.getManyAndCount();
  }

  findById(id: string): Promise<Employee | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['reportsTo', 'attachments'],
    });
  }

  findByEmail(email: string): Promise<Employee | null> {
    return this.repo.findOne({
      where: { email },
      relations: ['reportsTo'],
    });
  }

  findByEmployeeCode(employeeCode: string): Promise<Employee | null> {
    return this.repo.findOne({ where: { employeeCode } });
  }

  count(): Promise<number> {
    return this.repo.count();
  }

  async remove(employee: Employee): Promise<void> {
    await this.repo.remove(employee);
  }
}
