import { Module } from '@nestjs/common';
import { DatabaseModule } from '@modules/database/database.module';
import { CronJobRepository } from './domain/repositories/cron-job.repository';
import { ExecutionLogRepository } from './domain/repositories/execution-log.repository';
import { ReminderRepository } from './domain/repositories/reminder.repository';
import { PrismaCronJobRepository } from './infrastructure/prisma/prisma-cron-job.repository';
import { PrismaExecutionLogRepository } from './infrastructure/prisma/prisma-execution-log.repository';
import { PrismaReminderRepository } from './infrastructure/prisma/prisma-reminder.repository';

@Module({
  imports: [DatabaseModule],
  providers: [
    {
      provide: ReminderRepository,
      useClass: PrismaReminderRepository,
    },
    {
      provide: CronJobRepository,
      useClass: PrismaCronJobRepository,
    },
    {
      provide: ExecutionLogRepository,
      useClass: PrismaExecutionLogRepository,
    },
  ],
  exports: [ReminderRepository, CronJobRepository, ExecutionLogRepository],
})
export class TasksModule {}
