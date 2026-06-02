import { Global, Module } from '@nestjs/common';
import {
  AdminActivityController,
  ClientActivityController,
} from './activity.controller';
import { ActivityService } from './activity.service';

/**
 * Global module — ActivityService is injectable everywhere without explicit imports.
 * This avoids circular dependencies when feature modules want to log activity.
 */
@Global()
@Module({
  controllers: [AdminActivityController, ClientActivityController],
  providers: [ActivityService],
  exports: [ActivityService],
})
export class ActivityModule {}
