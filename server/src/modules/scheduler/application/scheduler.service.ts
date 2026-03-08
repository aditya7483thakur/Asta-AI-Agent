import { BadRequestException, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ScheduledTask } from 'node-cron';
import { CronJobRepository } from '@modules/tasks/domain/repositories/cron-job.repository';
import { ReminderRepository } from '@modules/tasks/domain/repositories/reminder.repository';
import { ReminderStatus } from '@modules/tasks/domain/enums/reminder-status.enum';
import { CronAdapter } from '../infrastructure/cron-adapter';

@Injectable()
export class SchedulerService implements OnModuleInit {
  private readonly logger = new Logger(SchedulerService.name);
  private readonly jobs = new Map<string, ScheduledTask>();

  constructor(
    private readonly cronAdapter: CronAdapter,
    private readonly reminders: ReminderRepository,
    private readonly cronJobs: CronJobRepository,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.rehydrateScheduledJobs();
  }

  async scheduleReminder(id: string, date: Date, callback?: () => Promise<void> | void): Promise<void> {
    const expression = this.toCronExpression(date);

    const task = this.cronAdapter.schedule(expression, async () => {
      try {
        if (callback) {
          await callback();
        } else {
          const reminder = await this.reminders.findById(id);
          if (reminder) {
            reminder.markFired();
            await this.reminders.update(reminder);
          }
        }
      } finally {
        this.cancel(id);
      }
    });

    this.jobs.set(id, task);
  }

  async scheduleCron(id: string, expression: string, callback: () => Promise<void> | void): Promise<void> {
    if (!this.cronAdapter.validate(expression)) {
      throw new BadRequestException(`Invalid cron expression: ${expression}`);
    }

    const task = this.cronAdapter.schedule(expression, () => {
      void callback();
    });
    this.jobs.set(id, task);
  }

  cancel(id: string): void {
    const task = this.jobs.get(id);
    if (!task) {
      return;
    }
    task.stop();
    task.destroy();
    this.jobs.delete(id);
  }

  private async rehydrateScheduledJobs(): Promise<void> {
    const [pendingReminders, activeCronJobs] = await Promise.all([
      this.reminders.findByStatus(ReminderStatus.PENDING),
      this.cronJobs.findActive(),
    ]);

    for (const reminder of pendingReminders) {
      if (reminder.scheduledAt <= new Date()) {
        reminder.markFired();
        await this.reminders.update(reminder);
        continue;
      }

      await this.scheduleReminder(reminder.id, reminder.scheduledAt);
    }

    for (const job of activeCronJobs) {
      if (!this.cronAdapter.validate(job.cronExpression)) {
        this.logger.warn(`Skipping invalid cron expression for job ${job.id}: ${job.cronExpression}`);
        continue;
      }

      await this.scheduleCron(job.id, job.cronExpression, async () => {
        // Placeholder execution for whitelisted action keys.
        if (job.actionKey === 'RUN_BACKUP') {
          return;
        }
      });
    }
  }

  private toCronExpression(date: Date): string {
    const minute = date.getMinutes();
    const hour = date.getHours();
    const day = date.getDate();
    const month = date.getMonth() + 1;
    return `${minute} ${hour} ${day} ${month} *`;
  }
}
