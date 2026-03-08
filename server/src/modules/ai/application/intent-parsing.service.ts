import { BadRequestException, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ParsedIntentDto } from '../dto/parsed-intent.dto';
import { LlmClient } from '../infrastructure/llm.client';

const ALLOWED_TOOLS = new Set(['createReminder', 'createCron', 'listTasks', 'unknown']);

@Injectable()
export class IntentParsingService {
  constructor(private readonly llmClient: LlmClient) {}

  async parse(message: string): Promise<ParsedIntentDto> {
    const raw = await this.llmClient.parseIntent(this.buildSystemPrompt(), message);
    const parsed = this.parseRawJson(raw);
    const dto = plainToInstance(ParsedIntentDto, parsed);
    const errors = await validate(dto);

    if (errors.length > 0) {
      throw new BadRequestException('LLM returned invalid intent payload.');
    }

    if (!ALLOWED_TOOLS.has(dto.tool)) {
      throw new BadRequestException(`Unsupported tool returned by LLM: ${dto.tool}`);
    }

    if (dto.tool === 'unknown') {
      throw new BadRequestException(dto.message ?? 'Could not map request to an allowed tool.');
    }

    return dto;
  }

  private parseRawJson(raw: string): Record<string, unknown> {
    const trimmed = raw.trim();
    const unwrapped = trimmed.startsWith('```') ? trimmed.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim() : trimmed;

    try {
      return JSON.parse(unwrapped) as Record<string, unknown>;
    } catch {
      throw new BadRequestException('LLM did not return valid JSON.');
    }
  }

  private buildSystemPrompt(): string {
    return [
      'You are a task extraction assistant.',
      'Given a user message, return ONLY one JSON object and no extra text.',
      'Allowed tools and parameter schemas:',
      '1) createReminder -> {"time":"HH:mm","task":"string"}',
      '2) createCron -> {"schedule":"cron expression","actionKey":"RUN_BACKUP","description":"optional string"}',
      '3) listTasks -> {}',
      'Response format: {"tool":"<toolName>","parameters":{...}}',
      'If message does not map cleanly, return {"tool":"unknown","parameters":{},"message":"reason"}',
      'Never return tools outside the allowed list.',
    ].join('\n');
  }
}
