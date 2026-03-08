import { randomUUID } from 'node:crypto';
import { ReminderStatus } from '../enums/reminder-status.enum';

export class Reminder {
  private constructor(
    public readonly id: string,
    public readonly task: string,
    public readonly scheduledAt: Date,
    public status: ReminderStatus,
    public readonly whatsappMessageId?: string,
    public readonly createdAt: Date = new Date(),
  ) {}

  static create(task: string, scheduledAt: Date, whatsappMessageId?: string): Reminder {
    return new Reminder(randomUUID(), task, scheduledAt, ReminderStatus.PENDING, whatsappMessageId, new Date());
  }

  static rehydrate(props: {
    id: string;
    task: string;
    scheduledAt: Date;
    status: ReminderStatus;
    whatsappMessageId?: string | null;
    createdAt: Date;
  }): Reminder {
    return new Reminder(
      props.id,
      props.task,
      props.scheduledAt,
      props.status,
      props.whatsappMessageId ?? undefined,
      props.createdAt,
    );
  }

  markFired(): void {
    this.status = ReminderStatus.FIRED;
  }

  cancel(): void {
    this.status = ReminderStatus.CANCELLED;
  }
}
