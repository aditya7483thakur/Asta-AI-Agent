import { randomUUID } from 'node:crypto';

export class CronJob {
  private constructor(
    public readonly id: string,
    public readonly cronExpression: string,
    public readonly actionKey: string,
    public readonly description: string | undefined,
    public isActive: boolean,
    public readonly createdAt: Date = new Date(),
  ) {}

  static create(cronExpression: string, actionKey: string, description?: string): CronJob {
    return new CronJob(randomUUID(), cronExpression, actionKey, description, true, new Date());
  }

  static rehydrate(props: {
    id: string;
    cronExpression: string;
    actionKey: string;
    description?: string | null;
    isActive: boolean;
    createdAt: Date;
  }): CronJob {
    return new CronJob(
      props.id,
      props.cronExpression,
      props.actionKey,
      props.description ?? undefined,
      props.isActive,
      props.createdAt,
    );
  }

  deactivate(): void {
    this.isActive = false;
  }

  activate(): void {
    this.isActive = true;
  }
}
