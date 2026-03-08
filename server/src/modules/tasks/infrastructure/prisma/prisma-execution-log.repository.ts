import { Injectable } from '@nestjs/common';
import { PrismaService } from '@modules/database/prisma.service';
import { ExecutionLog } from '../../domain/entities/execution-log.entity';
import { ExecutionStatus } from '../../domain/enums/execution-status.enum';
import { ExecutionLogRepository } from '../../domain/repositories/execution-log.repository';

@Injectable()
export class PrismaExecutionLogRepository extends ExecutionLogRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async save(log: ExecutionLog): Promise<ExecutionLog> {
    const row = await this.prisma.executionLog.create({
      data: {
        id: log.id,
        toolName: log.toolName,
        parameters: log.parameters,
        result: log.result,
        status: log.status,
        executedAt: log.executedAt,
      },
    });

    return this.toDomain(row);
  }

  async findRecent(limit = 20): Promise<ExecutionLog[]> {
    const rows = await this.prisma.executionLog.findMany({
      orderBy: { executedAt: 'desc' },
      take: limit,
    });
    return rows.map((row) => this.toDomain(row));
  }

  private toDomain(row: {
    id: string;
    toolName: string;
    parameters: string;
    result: string | null;
    status: string;
    executedAt: Date;
  }): ExecutionLog {
    const status = this.toExecutionStatus(row.status);
    return ExecutionLog.rehydrate({
      id: row.id,
      toolName: row.toolName,
      parameters: row.parameters,
      result: row.result,
      status,
      executedAt: row.executedAt,
    });
  }

  private toExecutionStatus(value: string): ExecutionStatus {
    if (value in ExecutionStatus) {
      return ExecutionStatus[value as keyof typeof ExecutionStatus];
    }
    return ExecutionStatus.SUCCESS;
  }
}
