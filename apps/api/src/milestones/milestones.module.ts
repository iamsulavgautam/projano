import { Module } from '@nestjs/common';
import {
  AdminMilestonesController,
  ClientMilestonesController,
} from './milestones.controller';
import { MilestonesService } from './milestones.service';

@Module({
  controllers: [AdminMilestonesController, ClientMilestonesController],
  providers: [MilestonesService],
  exports: [MilestonesService],
})
export class MilestonesModule {}
