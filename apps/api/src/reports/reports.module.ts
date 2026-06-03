import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller';
import { ClientReportsController } from './client-reports.controller';
import { ReportsService } from './reports.service';
import { ProjectsModule } from '../projects/projects.module';

@Module({
  imports: [ProjectsModule],
  controllers: [ReportsController, ClientReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
