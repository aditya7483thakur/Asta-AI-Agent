import { Injectable } from '@nestjs/common';
import { ToolHandler } from '@common/interfaces/tool-handler.interface';
import { ToolResult } from '@common/interfaces/tool-result.interface';
import { CronJobRepository } from '@modules/tasks/domain/repositories/cron-job.repository';
import { ReminderRepository } from '@modules/tasks/domain/repositories/reminder.repository';

@Injectable()
export class ListTasksHandler implements ToolHandler {
  readonly toolName = 'listTasks';

  constructor(
    private readonly reminders: ReminderRepository,
    private readonly cronJobs: CronJobRepository,
  ) {}

  validate(parameters: Record<string, unknown>): boolean {
    return Object.keys(parameters).length === 0;
  }

  async execute(_parameters: Record<string, unknown>): Promise<ToolResult> {
    const [reminders, cronJobs] = await Promise.all([this.reminders.findAll(), this.cronJobs.findAll()]);

    return {
      success: true,
      message: `Found ${reminders.length} reminders and ${cronJobs.length} cron jobs.`,
      data: {
        reminders: reminders.map((item) => ({
          id: item.id,
          task: item.task,
          scheduledAt: item.scheduledAt.toISOString(),
          status: item.status,
        })),
        cronJobs: cronJobs.map((item) => ({
          id: item.id,
          cronExpression: item.cronExpression,
          actionKey: item.actionKey,
          isActive: item.isActive,
        })),
      },
    };
  }
}
