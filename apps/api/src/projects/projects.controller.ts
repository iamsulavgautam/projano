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
import type { Admin, Client } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

// ── Admin routes ─────────────────────────────────────────────────────────────

@Controller('admin/projects')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  create(@Body() dto: CreateProjectDto, @CurrentUser() admin: Admin) {
    return this.projectsService.create(dto, admin.id);
  }

  @Get()
  findAll(@Query('clientId') clientId?: string) {
    return this.projectsService.findAll(clientId);
  }

  @Get('stats')
  getDashboardStats() {
    return this.projectsService.getDashboardStats();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Get(':id/summary')
  getSummary(@Param('id') id: string) {
    return this.projectsService.getSummary(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projectsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.projectsService.remove(id);
  }
}

// ── Client routes ─────────────────────────────────────────────────────────────

@Controller('client/projects')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
export class ClientProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  findAll(@CurrentUser() client: Client) {
    return this.projectsService.findAll(client.id);
  }

  @Get('dashboard/overview')
  getOverview(@CurrentUser() client: Client) {
    return this.projectsService.getClientOverview(client.id);
  }

  @Get(':id/summary')
  getSummary(@Param('id') id: string, @CurrentUser() client: Client) {
    return this.projectsService.getSummary(id, client.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() client: Client) {
    return this.projectsService.findForClient(id, client.id);
  }
}
