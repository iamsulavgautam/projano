import { Module } from '@nestjs/common';
import {
  AdminTimeEntriesController,
  ClientTimeEntriesController,
} from './time-entries.controller';
import { TimeEntriesService } from './time-entries.service';

@Module({
  controllers: [AdminTimeEntriesController, ClientTimeEntriesController],
  providers: [TimeEntriesService],
  exports: [TimeEntriesService],
})
export class TimeEntriesModule {}
