import { Global, Module } from '@nestjs/common';
import {
  AdminNotificationsController,
  ClientNotificationsController,
} from './notifications.controller';
import { NotificationsService } from './notifications.service';

@Global()
@Module({
  controllers: [AdminNotificationsController, ClientNotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
