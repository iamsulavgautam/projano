import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import type { Client } from '@prisma/client';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ProjectsService } from '../projects/projects.service';
import { ReportsService } from './reports.service';

@Controller('client/projects')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
export class ClientReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly projectsService: ProjectsService,
  ) {}

  @Get(':projectId/export/pdf')
  async projectPdf(
    @Param('projectId') projectId: string,
    @CurrentUser() client: Client,
    @Res() res: Response,
  ) {
    await this.projectsService.findForClient(projectId, client.id);
    const pdf = await this.reportsService.generateProjectReportPdf(projectId);
    const safeName = projectId.slice(-8);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="projano-project-${safeName}.pdf"`,
    );
    res.send(pdf);
  }
}
