import { Reminder } from '../entities/reminder.entity';
import { ReminderStatus } from '../enums/reminder-status.enum';

export abstract class ReminderRepository {
  abstract save(reminder: Reminder): Promise<Reminder>;
  abstract update(reminder: Reminder): Promise<Reminder>;
  abstract findById(id: string): Promise<Reminder | null>;
  abstract findByStatus(status: ReminderStatus): Promise<Reminder[]>;
  abstract findAll(): Promise<Reminder[]>;
}
