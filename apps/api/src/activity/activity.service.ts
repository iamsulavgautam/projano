import { Injectable } from '@nestjs/common';
import type { ActivityType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface LogActivityParams {
  type: ActivityType;
  description: string;
  projectId?: string;
  adminId?: string;
  clientId?: string;
  metadata?: Prisma.InputJsonValue;
}

@Injectable()
export class ActivityService {
  constructor(private readonly prisma: PrismaService) {}

  async log(params: LogActivityParams) {
    return this.prisma.activityLog.create({
      data: {
        type: params.type,
        description: params.description,
        projectId: params.projectId,
        adminId: params.adminId,
        clientId: params.clientId,
        metadata: params.metadata,
      },
    });
  }

  async findForProject(projectId: string, limit = 50) {
    return this.prisma.activityLog.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        admin: { select: { id: true, name: true } },
        client: { select: { id: true, name: true } },
      },
    });
  }

  async findForAdmin(limit = 100) {
    return this.prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        project: { select: { id: true, name: true } },
        admin: { select: { id: true, name: true } },
        client: { select: { id: true, name: true } },
      },
    });
  }

  async findForClient(clientId: string, limit = 50) {
    return this.prisma.activityLog.findMany({
      where: { clientId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        project: { select: { id: true, name: true } },
      },
    });
  }
}
