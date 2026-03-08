import { BadRequestException, Injectable } from '@nestjs/common';
import { ToolHandler } from '@common/interfaces/tool-handler.interface';
import { ToolResult } from '@common/interfaces/tool-result.interface';
import { SchedulerService } from '@modules/scheduler/application/scheduler.service';
import { CronJob } from '@modules/tasks/domain/entities/cron-job.entity';
import { CronJobRepository } from '@modules/tasks/domain/repositories/cron-job.repository';

const ALLOWED_ACTION_KEYS = new Set(['RUN_BACKUP']);

@Injectable()
export class CreateCronHandler implements ToolHandler {
  readonly toolName = 'createCron';

  constructor(
    private readonly cronJobs: CronJobRepository,
    private readonly scheduler: SchedulerService,
  ) {}

  validate(parameters: Record<string, unknown>): boolean {
    const schedule = parameters.schedule;
    const actionKey = parameters.actionKey;

    return (
      typeof schedule === 'string' &&
      schedule.trim().length > 0 &&
      typeof actionKey === 'string' &&
      ALLOWED_ACTION_KEYS.has(actionKey)
    );
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    if (!this.validate(parameters)) {
      throw new BadRequestException(
        'createCron expects { schedule: "<cron expression>", actionKey: "RUN_BACKUP" } with whitelisted actionKey.',
      );
    }

    const schedule = parameters.schedule as string;
    const actionKey = parameters.actionKey as string;
    const description = typeof parameters.description === 'string' ? parameters.description : undefined;

    const cronJob = CronJob.create(schedule, actionKey, description);
    const savedCronJob = await this.cronJobs.save(cronJob);

    await this.scheduler.scheduleCron(savedCronJob.id, savedCronJob.cronExpression, async () => {
      // In MVP, action handlers are placeholders. This keeps execution constrained to known actions.
      if (savedCronJob.actionKey === 'RUN_BACKUP') {
        return;
      }
    });

    return {
      success: true,
      message: `Cron created (${savedCronJob.cronExpression}) for action ${savedCronJob.actionKey}.`,
      data: {
        id: savedCronJob.id,
        cronExpression: savedCronJob.cronExpression,
        actionKey: savedCronJob.actionKey,
      },
    };
  }
}
