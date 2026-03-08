import { CronJob } from '../entities/cron-job.entity';

export abstract class CronJobRepository {
  abstract save(job: CronJob): Promise<CronJob>;
  abstract update(job: CronJob): Promise<CronJob>;
  abstract findById(id: string): Promise<CronJob | null>;
  abstract findActive(): Promise<CronJob[]>;
  abstract findAll(): Promise<CronJob[]>;
}
