import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiModule } from '@modules/ai/ai.module';
import { DatabaseModule } from '@modules/database/database.module';
import { SchedulerModule } from '@modules/scheduler/scheduler.module';
import { TasksModule } from '@modules/tasks/tasks.module';
import { ToolsModule } from '@modules/tools/tools.module';
import { WhatsAppModule } from '@modules/whatsapp/whatsapp.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    AiModule,
    TasksModule,
    SchedulerModule,
    ToolsModule,
    WhatsAppModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
