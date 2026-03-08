import { ToolResult } from './tool-result.interface';

export interface ToolHandler {
  readonly toolName: string;
  validate(parameters: Record<string, unknown>): boolean;
  execute(parameters: Record<string, unknown>): Promise<ToolResult>;
}
