import { Module } from '@nestjs/common';
import {
  AdminProjectsController,
  ClientProjectsController,
} from './projects.controller';
import { ProjectsService } from './projects.service';

@Module({
  controllers: [AdminProjectsController, ClientProjectsController],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}
