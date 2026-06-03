import { Injectable, NotFoundException } from '@nestjs/common';
import { PaymentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreatePaymentDto } from './dto/create-payment.dto';
import type { UpdatePaymentDto } from './dto/update-payment.dto';
import type { SubmitPaymentNotificationDto } from './dto/payment-notification.dto';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(projectId: string, dto: CreatePaymentDto) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: { currency: true },
    });
    if (!project) throw new NotFoundException('Project not found');

    const status = dto.status ?? PaymentStatus.PENDING;
    const receivedAt =
      status === PaymentStatus.RECEIVED
        ? dto.receivedAt
          ? new Date(dto.receivedAt)
          : new Date()
        : dto.receivedAt
          ? new Date(dto.receivedAt)
          : undefined;

    return this.prisma.payment.create({
      data: {
        amount: new Prisma.Decimal(dto.amount),
        currency: dto.currency ?? project.currency,
        status,
        description: dto.description,
        referenceNote: dto.referenceNote,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        receivedAt,
        projectId,
      },
    });
  }

  async findAll(projectId: string) {
    return this.prisma.payment.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      include: {
        notifications: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  async findOne(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        notifications: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  async findForClient(projectId: string, clientId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.clientId !== clientId) {
      throw new NotFoundException('Project not found');
    }
    return this.prisma.payment.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      // Clients do not see notification details — only summary counts
      include: { _count: { select: { notifications: true } } },
    });
  }

  async update(id: string, dto: UpdatePaymentDto) {
    await this.findOne(id);

    const receivedAt =
      dto.status === PaymentStatus.RECEIVED && dto.receivedAt
        ? new Date(dto.receivedAt)
        : dto.status === PaymentStatus.RECEIVED
          ? new Date()
          : dto.receivedAt
            ? new Date(dto.receivedAt)
            : undefined;

    return this.prisma.payment.update({
      where: { id },
      data: {
        amount: dto.amount !== undefined ? new Prisma.Decimal(dto.amount) : undefined,
        currency: dto.currency,
        status: dto.status,
        description: dto.description,
        referenceNote: dto.referenceNote,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        receivedAt,
      },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.payment.delete({ where: { id } });
  }

  // ── Client: submit "I have paid" notification ─────────────────────────────

  async submitNotification(
    paymentId: string,
    clientId: string,
    dto: SubmitPaymentNotificationDto,
  ) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { project: { select: { clientId: true } } },
    });

    if (!payment || payment.project.clientId !== clientId) {
      throw new NotFoundException('Payment not found');
    }

    const notification = await this.prisma.paymentNotification.create({
      data: {
        message: dto.message,
        transactionReference: dto.transactionReference,
        paymentId,
        clientId,
      },
    });

    // Create an in-app notification for admin users
    const admins = await this.prisma.admin.findMany({ where: { isActive: true } });
    await this.prisma.notification.createMany({
      data: admins.map((admin) => ({
        type: 'PAYMENT_NOTIFICATION' as const,
        title: 'Payment notification received',
        message: `A client has submitted a payment notification for payment #${paymentId.slice(-6).toUpperCase()}`,
        relatedId: paymentId,
        relatedType: 'payment',
        adminId: admin.id,
      })),
    });

    return notification;
  }

  async markNotificationReviewed(notificationId: string) {
    return this.prisma.paymentNotification.update({
      where: { id: notificationId },
      data: { isReviewed: true },
    });
  }

  /** Admin confirms or rejects a client-submitted payment. */
  async reviewClientPayment(paymentId: string, received: boolean) {
    const payment = await this.findOne(paymentId);

    const hasUnreviewed = payment.notifications.some((n) => !n.isReviewed);
    if (!hasUnreviewed && payment.status !== PaymentStatus.PENDING) {
      return payment;
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.paymentNotification.updateMany({
        where: { paymentId, isReviewed: false },
        data: { isReviewed: true },
      });

      return tx.payment.update({
        where: { id: paymentId },
        data: {
          status: received ? PaymentStatus.RECEIVED : PaymentStatus.CANCELLED,
          receivedAt: received ? new Date() : null,
        },
        include: {
          notifications: { orderBy: { createdAt: 'desc' } },
        },
      });
    });
  }

  async getProjectFinancialSummary(projectId: string) {
    const payments = await this.prisma.payment.findMany({ where: { projectId } });

    const totalPaid = payments
      .filter((p) => p.status === 'RECEIVED')
      .reduce((s, p) => s + Number(p.amount), 0);

    const totalPending = payments
      .filter((p) => p.status === 'PENDING')
      .reduce((s, p) => s + Number(p.amount), 0);

    const totalOverdue = payments
      .filter((p) => p.status === 'OVERDUE')
      .reduce((s, p) => s + Number(p.amount), 0);

    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    const budgetTotal = Number(project?.budgetTotal ?? 0);
    const remaining = budgetTotal - totalPaid;

    return {
      budgetTotal,
      totalPaid,
      totalPending,
      totalOverdue,
      remaining,
      currency: project?.currency ?? 'USD',
    };
  }
}
