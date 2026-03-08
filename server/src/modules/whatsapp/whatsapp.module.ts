import { Module } from '@nestjs/common';
import { AiModule } from '@modules/ai/ai.module';
import { ProcessMessageUseCase } from '@modules/tasks/application/process-message.use-case';
import { TasksModule } from '@modules/tasks/tasks.module';
import { ToolsModule } from '@modules/tools/tools.module';
import { WhatsAppWebhookController } from './interface/whatsapp-webhook.controller';
import { WhatsAppApiClient } from './infrastructure/whatsapp-api.client';

@Module({
  imports: [TasksModule, AiModule, ToolsModule],
  controllers: [WhatsAppWebhookController],
  providers: [WhatsAppApiClient, ProcessMessageUseCase],
  exports: [WhatsAppApiClient, ProcessMessageUseCase],
})
export class WhatsAppModule {}
