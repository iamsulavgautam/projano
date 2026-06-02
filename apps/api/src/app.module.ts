import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { configuration, validationSchema } from './config/configuration';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { ClientsModule } from './clients/clients.module';
import { ProjectsModule } from './projects/projects.module';
import { MilestonesModule } from './milestones/milestones.module';
import { TasksModule } from './tasks/tasks.module';
import { TimeEntriesModule } from './time-entries/time-entries.module';
import { PaymentsModule } from './payments/payments.module';
import { DocumentsModule } from './documents/documents.module';
import { ActivityModule } from './activity/activity.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ReportsModule } from './reports/reports.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
      validationOptions: { abortEarly: true },
    }),

    // Core infrastructure (both global)
    PrismaModule,
    ActivityModule,
    NotificationsModule,

    // Feature modules
    HealthModule,
    AuthModule,
    ClientsModule,
    ProjectsModule,
    MilestonesModule,
    TasksModule,
    TimeEntriesModule,
    PaymentsModule,
    DocumentsModule,
    ReportsModule,
  ],
  providers: [
    // Apply JWT guard globally — use @Public() decorator to opt out per route.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    // RolesGuard runs after JwtAuthGuard so req.user is always populated.
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
