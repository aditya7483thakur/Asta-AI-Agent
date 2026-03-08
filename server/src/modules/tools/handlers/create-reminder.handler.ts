import { BadRequestException, Injectable } from '@nestjs/common';
import { ToolHandler } from '@common/interfaces/tool-handler.interface';
import { ToolResult } from '@common/interfaces/tool-result.interface';
import { Reminder } from '@modules/tasks/domain/entities/reminder.entity';
import { ReminderRepository } from '@modules/tasks/domain/repositories/reminder.repository';
import { SchedulerService } from '@modules/scheduler/application/scheduler.service';

@Injectable()
export class CreateReminderHandler implements ToolHandler {
  readonly toolName = 'createReminder';

  constructor(
    private readonly reminders: ReminderRepository,
    private readonly scheduler: SchedulerService,
  ) {}

  validate(parameters: Record<string, unknown>): boolean {
    const time = parameters.time;
    const task = parameters.task;
    return typeof time === 'string' && typeof task === 'string' && /^\d{2}:\d{2}$/.test(time) && task.length > 0;
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    if (!this.validate(parameters)) {
      throw new BadRequestException('createReminder expects: { time: "HH:mm", task: "string" }');
    }

    const time = parameters.time as string;
    const task = parameters.task as string;

    const scheduledAt = this.toNextScheduledDate(time);
    const reminder = Reminder.create(task, scheduledAt);
    const savedReminder = await this.reminders.save(reminder);

    await this.scheduler.scheduleReminder(savedReminder.id, savedReminder.scheduledAt, async () => {
      const existing = await this.reminders.findById(savedReminder.id);
      if (!existing) {
        return;
      }
      existing.markFired();
      await this.reminders.update(existing);
    });

    return {
      success: true,
      message: `Reminder created for ${time}: ${task}`,
      data: {
        id: savedReminder.id,
        task: savedReminder.task,
        scheduledAt: savedReminder.scheduledAt.toISOString(),
      },
    };
  }

  private toNextScheduledDate(time: string): Date {
    const [hoursRaw, minutesRaw] = time.split(':');
    const hours = Number(hoursRaw);
    const minutes = Number(minutesRaw);

    if (Number.isNaN(hours) || Number.isNaN(minutes) || hours > 23 || minutes > 59) {
      throw new BadRequestException(`Invalid time format: ${time}. Expected HH:mm.`);
    }

    const now = new Date();
    const scheduled = new Date(now);
    scheduled.setHours(hours, minutes, 0, 0);

    if (scheduled <= now) {
      scheduled.setDate(scheduled.getDate() + 1);
    }

    return scheduled;
  }
}
