import { BadRequestException, Injectable } from '@nestjs/common';
import { ToolResult } from '@common/interfaces/tool-result.interface';
import { ParsedIntentDto } from '@modules/ai/dto/parsed-intent.dto';
import { ToolRegistryService } from './tool-registry.service';

@Injectable()
export class ToolRouterService {
  constructor(private readonly toolRegistry: ToolRegistryService) {}

  async route(intent: ParsedIntentDto): Promise<ToolResult> {
    const handler = this.toolRegistry.resolve(intent.tool);

    if (!handler) {
      throw new BadRequestException(`Tool "${intent.tool}" is not allowed.`);
    }

    if (!handler.validate(intent.parameters)) {
      throw new BadRequestException(`Invalid parameters for tool "${intent.tool}".`);
    }

    return handler.execute(intent.parameters);
  }
}
