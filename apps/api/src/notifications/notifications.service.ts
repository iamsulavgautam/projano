import { Injectable } from '@nestjs/common';
import type { NotificationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateNotificationParams {
  type: NotificationType;
  title: string;
  message: string;
  adminId?: string;
  clientId?: string;
  relatedId?: string;
  relatedType?: string;
}

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(params: CreateNotificationParams) {
    return this.prisma.notification.create({ data: params });
  }

  async findForAdmin(adminId: string) {
    return this.prisma.notification.findMany({
      where: { adminId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async findForClient(clientId: string) {
    return this.prisma.notification.findMany({
      where: { clientId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async getUnreadCount(adminId?: string, clientId?: string) {
    return this.prisma.notification.count({
      where: {
        ...(adminId ? { adminId } : {}),
        ...(clientId ? { clientId } : {}),
        isRead: false,
      },
    });
  }

  async markRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async markAllRead(adminId?: string, clientId?: string) {
    return this.prisma.notification.updateMany({
      where: {
        ...(adminId ? { adminId } : {}),
        ...(clientId ? { clientId } : {}),
        isRead: false,
      },
      data: { isRead: true },
    });
  }
}
