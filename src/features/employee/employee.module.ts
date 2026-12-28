import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AttachmentModule } from '../attachment/attachment.module';
import { EmployeeController } from './api/employee.controller';
import { Employee } from './domain/entity/employee.entity';
import { EmployeeRepository } from './domain/repository/employee.repository';
import { EmployeeService } from './domain/service/employee.service';

@Module({
  imports: [TypeOrmModule.forFeature([Employee]), AttachmentModule],
  controllers: [EmployeeController],
  providers: [EmployeeService, EmployeeRepository],
  exports: [EmployeeService, EmployeeRepository],
})
export class EmployeeModule {}
