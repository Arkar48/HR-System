import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from '../entity/employee.entity';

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

  findAll(): Promise<Employee[]> {
    return this.repo.find({
      order: { createdAt: 'DESC' },
    });
  }

  findById(id: string): Promise<Employee | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByEmail(email: string): Promise<Employee | null> {
    return this.repo.findOne({ where: { email } });
  }

  findByEmployeeCode(employeeCode: string): Promise<Employee | null> {
    return this.repo.findOne({ where: { employeeCode } });
  }

  async remove(employee: Employee): Promise<void> {
    await this.repo.remove(employee);
  }
}
