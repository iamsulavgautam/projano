import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import type { Client } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ActivityService } from './activity.service';

@Controller('admin/activity')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminActivityController {
  constructor(private readonly activityService: ActivityService) {}

  @Get()
  findAll(@Query('limit') limit?: string) {
    return this.activityService.findForAdmin(limit ? +limit : 100);
  }

  @Get('projects/:projectId')
  findForProject(
    @Param('projectId') projectId: string,
    @Query('limit') limit?: string,
  ) {
    return this.activityService.findForProject(projectId, limit ? +limit : 50);
  }
}

@Controller('client/activity')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
export class ClientActivityController {
  constructor(private readonly activityService: ActivityService) {}

  @Get()
  findAll(@CurrentUser() client: Client, @Query('limit') limit?: string) {
    return this.activityService.findForClient(client.id, limit ? +limit : 50);
  }
}
