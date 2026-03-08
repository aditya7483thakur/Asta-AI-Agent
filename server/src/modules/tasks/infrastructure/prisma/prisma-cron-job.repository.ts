import { Injectable } from '@nestjs/common';
import { PrismaService } from '@modules/database/prisma.service';
import { CronJob } from '../../domain/entities/cron-job.entity';
import { CronJobRepository } from '../../domain/repositories/cron-job.repository';

@Injectable()
export class PrismaCronJobRepository extends CronJobRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async save(job: CronJob): Promise<CronJob> {
    const row = await this.prisma.cronJob.create({
      data: {
        id: job.id,
        cronExpression: job.cronExpression,
        actionKey: job.actionKey,
        description: job.description,
        isActive: job.isActive,
        createdAt: job.createdAt,
      },
    });

    return this.toDomain(row);
  }

  async update(job: CronJob): Promise<CronJob> {
    const row = await this.prisma.cronJob.update({
      where: { id: job.id },
      data: {
        cronExpression: job.cronExpression,
        actionKey: job.actionKey,
        description: job.description,
        isActive: job.isActive,
      },
    });

    return this.toDomain(row);
  }

  async findById(id: string): Promise<CronJob | null> {
    const row = await this.prisma.cronJob.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findActive(): Promise<CronJob[]> {
    const rows = await this.prisma.cronJob.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  async findAll(): Promise<CronJob[]> {
    const rows = await this.prisma.cronJob.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  private toDomain(row: {
    id: string;
    cronExpression: string;
    actionKey: string;
    description: string | null;
    isActive: boolean;
    createdAt: Date;
  }): CronJob {
    return CronJob.rehydrate({
      id: row.id,
      cronExpression: row.cronExpression,
      actionKey: row.actionKey,
      description: row.description,
      isActive: row.isActive,
      createdAt: row.createdAt,
    });
  }
}
