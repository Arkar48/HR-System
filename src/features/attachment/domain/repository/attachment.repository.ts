import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attachment } from '../entity/attachment.entity';
import { AttachmentFilterQueryDto } from '../request/attachment-filter-query.dto';

@Injectable()
export class AttachmentRepository {
  constructor(
    @InjectRepository(Attachment)
    private readonly repo: Repository<Attachment>,
  ) {}

  create(data: Partial<Attachment>): Attachment {
    return this.repo.create(data);
  }

  save(attachment: Attachment): Promise<Attachment> {
    return this.repo.save(attachment);
  }

  saveMany(attachments: Attachment[]): Promise<Attachment[]> {
    return this.repo.save(attachments);
  }

  findById(id: string): Promise<Attachment | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByEmployeeId(employeeId: string): Promise<Attachment[]> {
    return this.repo.find({
      where: { employeeId },
      order: { createdAt: 'DESC' },
    });
  }

  findPage(query: AttachmentFilterQueryDto): Promise<[Attachment[], number]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.repo.createQueryBuilder('attachment');

    if (query.employeeId) {
      qb.andWhere('attachment.employeeId = :employeeId', {
        employeeId: query.employeeId,
      });
    }

    if (query.type) {
      qb.andWhere('attachment.type = :type', { type: query.type });
    }

    qb.orderBy('attachment.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    return qb.getManyAndCount();
  }

  async remove(attachment: Attachment): Promise<void> {
    await this.repo.remove(attachment);
  }

  async removeMany(attachments: Attachment[]): Promise<void> {
    if (!attachments.length) {
      return;
    }
    await this.repo.remove(attachments);
  }
}
