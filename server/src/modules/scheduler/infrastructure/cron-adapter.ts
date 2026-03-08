import { Injectable } from '@nestjs/common';
import cron, { ScheduledTask } from 'node-cron';

@Injectable()
export class CronAdapter {
  schedule(expression: string, callback: () => void): ScheduledTask {
    return cron.schedule(expression, callback);
  }

  validate(expression: string): boolean {
    return cron.validate(expression);
  }
}
