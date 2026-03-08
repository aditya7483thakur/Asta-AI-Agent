import { Module } from '@nestjs/common';
import { IntentParsingService } from './application/intent-parsing.service';
import { LlmClient } from './infrastructure/llm.client';

@Module({
  providers: [LlmClient, IntentParsingService],
  exports: [IntentParsingService],
})
export class AiModule {}
