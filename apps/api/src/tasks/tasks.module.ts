import { Module } from '@nestjs/common';
import { AdminTasksController, ClientTasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

@Module({
  controllers: [AdminTasksController, ClientTasksController],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
