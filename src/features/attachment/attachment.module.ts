import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from '../employee/domain/entity/employee.entity';
import { EmployeeRepository } from '../employee/domain/repository/employee.repository';
import { AttachmentController } from './api/attachment.controller';
import { Attachment } from './domain/entity/attachment.entity';
import { AttachmentRepository } from './domain/repository/attachment.repository';
import { AttachmentService } from './domain/service/attachment.service';

@Module({
  imports: [TypeOrmModule.forFeature([Attachment, Employee])],
  controllers: [AttachmentController],
  providers: [AttachmentService, AttachmentRepository, EmployeeRepository],
  exports: [AttachmentService, AttachmentRepository],
})
export class AttachmentModule {}
