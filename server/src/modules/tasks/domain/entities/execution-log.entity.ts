import { randomUUID } from 'node:crypto';
import { ExecutionStatus } from '../enums/execution-status.enum';

export class ExecutionLog {
  private constructor(
    public readonly id: string,
    public readonly toolName: string,
    public readonly parameters: string,
    public readonly result: string | null,
    public readonly status: ExecutionStatus,
    public readonly executedAt: Date = new Date(),
  ) {}

  static record(
    toolName: string,
    parameters: Record<string, unknown>,
    result: string | null,
    status: ExecutionStatus,
  ): ExecutionLog {
    return new ExecutionLog(randomUUID(), toolName, JSON.stringify(parameters), result, status, new Date());
  }

  static rehydrate(props: {
    id: string;
    toolName: string;
    parameters: string;
    result: string | null;
    status: ExecutionStatus;
    executedAt: Date;
  }): ExecutionLog {
    return new ExecutionLog(props.id, props.toolName, props.parameters, props.result, props.status, props.executedAt);
  }
}
