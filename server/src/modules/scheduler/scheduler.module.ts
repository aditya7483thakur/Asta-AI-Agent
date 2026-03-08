import { Module } from '@nestjs/common';
import { TasksModule } from '@modules/tasks/tasks.module';
import { SchedulerService } from './application/scheduler.service';
import { CronAdapter } from './infrastructure/cron-adapter';

@Module({
  imports: [TasksModule],
  providers: [CronAdapter, SchedulerService],
  exports: [SchedulerService],
})
export class SchedulerModule {}
