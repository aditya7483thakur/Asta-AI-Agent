import { Module } from '@nestjs/common';
import { SchedulerModule } from '@modules/scheduler/scheduler.module';
import { TasksModule } from '@modules/tasks/tasks.module';
import { ToolBootstrapService } from './application/tool-bootstrap.service';
import { ToolRegistryService } from './application/tool-registry.service';
import { ToolRouterService } from './application/tool-router.service';
import { CreateCronHandler } from './handlers/create-cron.handler';
import { CreateReminderHandler } from './handlers/create-reminder.handler';
import { ListTasksHandler } from './handlers/list-tasks.handler';

@Module({
  imports: [TasksModule, SchedulerModule],
  providers: [
    ToolRegistryService,
    ToolRouterService,
    CreateReminderHandler,
    CreateCronHandler,
    ListTasksHandler,
    ToolBootstrapService,
  ],
  exports: [ToolRegistryService, ToolRouterService],
})
export class ToolsModule {}
