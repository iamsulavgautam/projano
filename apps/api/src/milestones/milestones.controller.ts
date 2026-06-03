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
  UseGuards,
} from '@nestjs/common';
import type { Client } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { MilestonesService } from './milestones.service';
import { CreateMilestoneDto } from './dto/create-milestone.dto';
import { UpdateMilestoneDto } from './dto/update-milestone.dto';
import { PayUpToHereDto } from './dto/pay-up-to-here.dto';

@Controller('admin/projects/:projectId/milestones')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminMilestonesController {
  constructor(private readonly milestonesService: MilestonesService) {}

  @Post()
  create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateMilestoneDto,
  ) {
    return this.milestonesService.create(projectId, dto);
  }

  @Get()
  findAll(@Param('projectId') projectId: string) {
    return this.milestonesService.findAll(projectId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.milestonesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMilestoneDto) {
    return this.milestonesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.milestonesService.remove(id);
  }
}

@Controller('client/projects/:projectId/milestones')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
export class ClientMilestonesController {
  constructor(private readonly milestonesService: MilestonesService) {}

  @Get()
  findAll(@Param('projectId') projectId: string) {
    return this.milestonesService.findAll(projectId);
  }

  @Get(':id/pay-amount')
  getPayAmount(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @CurrentUser() client: Client,
  ) {
    return this.milestonesService.getPayUpToAmount(projectId, id, client.id);
  }

  @Post(':id/pay-up-to-here')
  payUpToHere(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @CurrentUser() client: Client,
    @Body() dto: PayUpToHereDto,
  ) {
    return this.milestonesService.submitPayUpToHere(projectId, id, client.id, dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() client: Client) {
    return this.milestonesService.findForClient(id, client.id);
  }
}
