import { Injectable } from '@nestjs/common';
import { ToolHandler } from '@common/interfaces/tool-handler.interface';

@Injectable()
export class ToolRegistryService {
  private readonly handlers = new Map<string, ToolHandler>();

  register(handler: ToolHandler): void {
    this.handlers.set(handler.toolName, handler);
  }

  resolve(toolName: string): ToolHandler | undefined {
    return this.handlers.get(toolName);
  }

  getAllowedTools(): string[] {
    return Array.from(this.handlers.keys());
  }
}
