import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { Client } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { TimeEntriesService } from './time-entries.service';
import { CreateTimeEntryDto } from './dto/create-time-entry.dto';
import { UpdateTimeEntryDto } from './dto/update-time-entry.dto';

@Controller('admin/projects/:projectId/time-entries')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminTimeEntriesController {
  constructor(private readonly timeEntriesService: TimeEntriesService) {}

  @Post()
  create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateTimeEntryDto,
  ) {
    return this.timeEntriesService.create(projectId, dto);
  }

  @Get()
  findAll(
    @Param('projectId') projectId: string,
    @Query('milestoneId') milestoneId?: string,
  ) {
    return this.timeEntriesService.findAll(projectId, milestoneId);
  }

  @Get('summary')
  getSummary(@Param('projectId') projectId: string) {
    return this.timeEntriesService.getProjectSummary(projectId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.timeEntriesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTimeEntryDto) {
    return this.timeEntriesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.timeEntriesService.remove(id);
  }
}

@Controller('client/projects/:projectId/time-entries')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
export class ClientTimeEntriesController {
  constructor(private readonly timeEntriesService: TimeEntriesService) {}

  @Get()
  findAll(@Param('projectId') projectId: string, @CurrentUser() client: Client) {
    return this.timeEntriesService.findForClient(projectId, client.id);
  }

  @Get('summary')
  getSummary(@Param('projectId') projectId: string, @CurrentUser() client: Client) {
    return this.timeEntriesService.findForClient(projectId, client.id).then(() =>
      this.timeEntriesService.getProjectSummary(projectId),
    );
  }
}
