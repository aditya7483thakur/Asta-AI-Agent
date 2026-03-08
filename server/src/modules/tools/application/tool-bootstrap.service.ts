import { Injectable, OnModuleInit } from '@nestjs/common';
import { ToolRegistryService } from './tool-registry.service';
import { CreateCronHandler } from '../handlers/create-cron.handler';
import { CreateReminderHandler } from '../handlers/create-reminder.handler';
import { ListTasksHandler } from '../handlers/list-tasks.handler';

@Injectable()
export class ToolBootstrapService implements OnModuleInit {
  constructor(
    private readonly registry: ToolRegistryService,
    private readonly createReminder: CreateReminderHandler,
    private readonly createCron: CreateCronHandler,
    private readonly listTasks: ListTasksHandler,
  ) {}

  onModuleInit(): void {
    this.registry.register(this.createReminder);
    this.registry.register(this.createCron);
    this.registry.register(this.listTasks);
  }
}
