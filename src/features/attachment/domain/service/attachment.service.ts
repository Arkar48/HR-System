import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaginationResponse } from '../../../../common/dto/pagination-response.dto';
import { AttachmentType } from '../../../../common/enum/attachment-type.enum';
import { EmployeeRole } from '../../../../common/enum/employee-role.enum';
import {
  attachmentExtension,
  deleteAttachmentFile,
  deleteIncomingFile,
  moveIncomingFile,
} from '../../../../config/file-storage';
import { AuthUser } from '../../../auth/domain/types/auth-user';
import { EmployeeRepository } from '../../../employee/domain/repository/employee.repository';
import { Attachment } from '../entity/attachment.entity';
import { AttachmentRepository } from '../repository/attachment.repository';
import { AttachmentFilterQueryDto } from '../request/attachment-filter-query.dto';
import { AttachmentResponse } from '../response/attachment-response.dto';

@Injectable()
export class AttachmentService {
  constructor(
    private readonly attachments: AttachmentRepository,
    private readonly employees: EmployeeRepository,
  ) {}

  async create(
    user: AuthUser,
    employeeId: string,
    type: AttachmentType | undefined,
    file: Express.Multer.File,
  ): Promise<AttachmentResponse> {
    if (!file) {
      throw new BadRequestException('file is required');
    }
    this.assertCanManage(user, employeeId);
    await this.ensureEmployee(employeeId);

    try {
      const saved = await this.persistFile(
        employeeId,
        type ?? AttachmentType.OTHER,
        file,
      );
      return AttachmentResponse.from(saved);
    } catch (error) {
      deleteIncomingFile(file.filename);
      throw error;
    }
  }

  async saveFiles(
    employeeId: string,
    files: Express.Multer.File[] | undefined,
    type?: AttachmentType,
  ): Promise<Attachment[]> {
    if (!files?.length) {
      return [];
    }

    const saved: Attachment[] = [];
    for (const file of files) {
      saved.push(
        await this.persistFile(employeeId, type ?? AttachmentType.OTHER, file),
      );
    }
    return saved;
  }

  async findAll(
    user: AuthUser,
    query: AttachmentFilterQueryDto,
  ): Promise<PaginationResponse<AttachmentResponse>> {
    const scoped = { ...query };
    if (!this.isHr(user)) {
      scoped.employeeId = user.id;
    }

    const page = scoped.page ?? 1;
    const limit = scoped.limit ?? 10;
    const [items, total] = await this.attachments.findPage(scoped);

    return PaginationResponse.of(
      items.map((item) => AttachmentResponse.from(item)),
      page,
      limit,
      total,
    );
  }

  async findOne(user: AuthUser, id: string): Promise<AttachmentResponse> {
    const attachment = await this.requireAttachment(id);
    this.assertCanManage(user, attachment.employeeId);
    return AttachmentResponse.from(attachment);
  }

  async getFile(user: AuthUser, id: string): Promise<Attachment> {
    const attachment = await this.requireAttachment(id);
    this.assertCanManage(user, attachment.employeeId);
    return attachment;
  }

  async remove(user: AuthUser, id: string): Promise<void> {
    const attachment = await this.requireAttachment(id);
    this.assertCanManage(user, attachment.employeeId);
    deleteAttachmentFile(attachment.path);
    await this.attachments.remove(attachment);
  }

  async removeForEmployee(employeeId: string): Promise<void> {
    const items = await this.attachments.findByEmployeeId(employeeId);
    for (const item of items) {
      deleteAttachmentFile(item.path);
    }
    await this.attachments.removeMany(items);
  }

  private async persistFile(
    employeeId: string,
    type: AttachmentType,
    file: Express.Multer.File,
  ): Promise<Attachment> {
    const relativePath = moveIncomingFile(file.filename, employeeId);
    const attachment = this.attachments.create({
      originalName: file.originalname,
      storedName: file.filename,
      path: relativePath,
      mimeType: file.mimetype,
      size: file.size,
      extension: attachmentExtension(file.originalname),
      type,
      employeeId,
    });
    return this.attachments.save(attachment);
  }

  private async ensureEmployee(employeeId: string): Promise<void> {
    const employee = await this.employees.findById(employeeId);
    if (!employee) {
      throw new NotFoundException(`Employee ${employeeId} was not found`);
    }
  }

  private async requireAttachment(id: string): Promise<Attachment> {
    const attachment = await this.attachments.findById(id);
    if (!attachment) {
      throw new NotFoundException(`Attachment ${id} was not found`);
    }
    return attachment;
  }

  private assertCanManage(user: AuthUser, employeeId: string): void {
    if (this.isHr(user) || user.id === employeeId) {
      return;
    }
    throw new ForbiddenException('You can only manage your own attachments');
  }

  private isHr(user: AuthUser): boolean {
    return user.role === EmployeeRole.HR || user.role === EmployeeRole.MANAGER;
  }
}
