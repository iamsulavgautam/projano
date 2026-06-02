import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import type { Admin, Client } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { NotificationsService } from './notifications.service';

@Controller('admin/notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminNotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findAll(@CurrentUser() admin: Admin) {
    return this.notificationsService.findForAdmin(admin.id);
  }

  @Get('unread-count')
  getUnreadCount(@CurrentUser() admin: Admin) {
    return this.notificationsService
      .getUnreadCount(admin.id)
      .then((count) => ({ count }));
  }

  @Patch(':id/read')
  markRead(@Param('id') id: string) {
    return this.notificationsService.markRead(id);
  }

  @Patch('read-all')
  markAllRead(@CurrentUser() admin: Admin) {
    return this.notificationsService.markAllRead(admin.id);
  }
}

@Controller('client/notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
export class ClientNotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findAll(@CurrentUser() client: Client) {
    return this.notificationsService.findForClient(client.id);
  }

  @Get('unread-count')
  getUnreadCount(@CurrentUser() client: Client) {
    return this.notificationsService
      .getUnreadCount(undefined, client.id)
      .then((count) => ({ count }));
  }

  @Patch(':id/read')
  markRead(@Param('id') id: string) {
    return this.notificationsService.markRead(id);
  }

  @Patch('read-all')
  markAllRead(@CurrentUser() client: Client) {
    return this.notificationsService.markAllRead(undefined, client.id);
  }
}
