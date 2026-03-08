import { Injectable } from '@nestjs/common';
import { PrismaService } from '@modules/database/prisma.service';
import { Reminder } from '../../domain/entities/reminder.entity';
import { ReminderStatus } from '../../domain/enums/reminder-status.enum';
import { ReminderRepository } from '../../domain/repositories/reminder.repository';

@Injectable()
export class PrismaReminderRepository extends ReminderRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async save(reminder: Reminder): Promise<Reminder> {
    const row = await this.prisma.reminder.create({
      data: {
        id: reminder.id,
        task: reminder.task,
        scheduledAt: reminder.scheduledAt,
        status: reminder.status,
        whatsappMessageId: reminder.whatsappMessageId,
        createdAt: reminder.createdAt,
      },
    });

    return this.toDomain(row);
  }

  async update(reminder: Reminder): Promise<Reminder> {
    const row = await this.prisma.reminder.update({
      where: { id: reminder.id },
      data: {
        task: reminder.task,
        scheduledAt: reminder.scheduledAt,
        status: reminder.status,
        whatsappMessageId: reminder.whatsappMessageId,
      },
    });

    return this.toDomain(row);
  }

  async findById(id: string): Promise<Reminder | null> {
    const row = await this.prisma.reminder.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByStatus(status: ReminderStatus): Promise<Reminder[]> {
    const rows = await this.prisma.reminder.findMany({
      where: { status },
      orderBy: { scheduledAt: 'asc' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  async findAll(): Promise<Reminder[]> {
    const rows = await this.prisma.reminder.findMany({
      orderBy: { scheduledAt: 'asc' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  private toDomain(row: {
    id: string;
    task: string;
    scheduledAt: Date;
    status: string;
    whatsappMessageId: string | null;
    createdAt: Date;
  }): Reminder {
    const status = this.toReminderStatus(row.status);
    return Reminder.rehydrate({
      id: row.id,
      task: row.task,
      scheduledAt: row.scheduledAt,
      status,
      whatsappMessageId: row.whatsappMessageId,
      createdAt: row.createdAt,
    });
  }

  private toReminderStatus(value: string): ReminderStatus {
    if (value in ReminderStatus) {
      return ReminderStatus[value as keyof typeof ReminderStatus];
    }
    return ReminderStatus.PENDING;
  }
}
