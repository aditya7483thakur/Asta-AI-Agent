import { ExecutionLog } from '../entities/execution-log.entity';

export abstract class ExecutionLogRepository {
  abstract save(log: ExecutionLog): Promise<ExecutionLog>;
  abstract findRecent(limit?: number): Promise<ExecutionLog[]>;
}
