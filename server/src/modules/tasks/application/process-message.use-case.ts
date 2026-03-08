import { Injectable, Logger } from '@nestjs/common';
import { IntentParsingService } from '@modules/ai/application/intent-parsing.service';
import { ToolRouterService } from '@modules/tools/application/tool-router.service';
import { WhatsAppApiClient } from '@modules/whatsapp/infrastructure/whatsapp-api.client';
import { ExecutionLog } from '../domain/entities/execution-log.entity';
import { ExecutionStatus } from '../domain/enums/execution-status.enum';
import { ExecutionLogRepository } from '../domain/repositories/execution-log.repository';

export interface ProcessMessageInput {
  from: string;
  message: string;
  whatsappMessageId?: string;
}

@Injectable()
export class ProcessMessageUseCase {
  private readonly logger = new Logger(ProcessMessageUseCase.name);

  constructor(
    private readonly intentParsingService: IntentParsingService,
    private readonly toolRouter: ToolRouterService,
    private readonly logs: ExecutionLogRepository,
    private readonly whatsappApiClient: WhatsAppApiClient,
  ) {}

  async execute(input: ProcessMessageInput): Promise<void> {
    try {
      const intent = await this.intentParsingService.parse(input.message);
      const result = await this.toolRouter.route(intent);

      await this.logs.save(
        ExecutionLog.record(intent.tool, intent.parameters, result.message, ExecutionStatus.SUCCESS),
      );

      await this.whatsappApiClient.sendTextMessage(input.from, result.message);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to process message: ${message}`);

      await this.logs.save(
        ExecutionLog.record('unknown', { rawMessage: input.message }, message, ExecutionStatus.FAILURE),
      );

      await this.whatsappApiClient.sendTextMessage(
        input.from,
        'I could not process that request. Please try one of: create reminder, create cron, list tasks.',
      );
    }
  }
}
