import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MilestoneStatus, PaymentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateMilestoneDto } from './dto/create-milestone.dto';
import type { UpdateMilestoneDto } from './dto/update-milestone.dto';
import type { PayUpToHereDto } from './dto/pay-up-to-here.dto';

@Injectable()
export class MilestonesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(projectId: string, dto: CreateMilestoneDto) {
    return this.prisma.milestone.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        allocatedAmount: dto.allocatedAmount !== undefined
          ? new Prisma.Decimal(dto.allocatedAmount)
          : undefined,
        allocatedHours: dto.allocatedHours !== undefined
          ? new Prisma.Decimal(dto.allocatedHours)
          : undefined,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        estimatedDays: dto.estimatedDays,
        actualDays: dto.actualDays,
        sortOrder: dto.sortOrder,
        projectId,
      },
    });
  }

  async findAll(projectId: string) {
    return this.prisma.milestone.findMany({
      where: { projectId },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        _count: { select: { tasks: true, timeEntries: true } },
      },
    });
  }

  async findOne(id: string) {
    const milestone = await this.prisma.milestone.findUnique({
      where: { id },
      include: {
        tasks: { orderBy: [{ sortOrder: 'asc' }] },
        timeEntries: { orderBy: { loggedDate: 'desc' } },
      },
    });
    if (!milestone) throw new NotFoundException('Milestone not found');
    return milestone;
  }

  async findForClient(id: string, clientId: string) {
    const milestone = await this.prisma.milestone.findUnique({
      where: { id },
      include: { project: { select: { clientId: true } }, tasks: true },
    });
    if (!milestone || milestone.project.clientId !== clientId) {
      throw new NotFoundException('Milestone not found');
    }
    return milestone;
  }

  async update(id: string, dto: UpdateMilestoneDto) {
    await this.findOne(id);

    const data: Prisma.MilestoneUpdateInput = {
      title: dto.title,
      description: dto.description,
      status: dto.status,
      allocatedAmount:
        dto.allocatedAmount !== undefined
          ? new Prisma.Decimal(dto.allocatedAmount)
          : undefined,
      allocatedHours:
        dto.allocatedHours !== undefined
          ? new Prisma.Decimal(dto.allocatedHours)
          : undefined,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      estimatedDays: dto.estimatedDays,
      sortOrder: dto.sortOrder,
    };

    if (dto.status === MilestoneStatus.COMPLETED) {
      data.completedAt = new Date();
      if (dto.actualDays !== undefined) {
        data.actualDays = dto.actualDays;
      }
    } else if (dto.status !== undefined) {
      data.completedAt = null;
      data.actualDays = null;
    }

    if (dto.actualDays !== undefined && dto.status === undefined) {
      data.actualDays = dto.actualDays;
    }

    return this.prisma.milestone.update({
      where: { id },
      data,
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.milestone.delete({ where: { id } });
  }

  private async getReceivedTotal(projectId: string): Promise<number> {
    const payments = await this.prisma.payment.findMany({
      where: { projectId, status: PaymentStatus.RECEIVED },
      select: { amount: true },
    });
    return payments.reduce((sum, p) => sum + Number(p.amount), 0);
  }

  private milestoneCumulativeAmounts(
    milestones: { allocatedAmount: Prisma.Decimal | null }[],
  ): number[] {
    const amounts: number[] = [];
    let running = 0;
    for (const m of milestones) {
      running += Number(m.allocatedAmount ?? 0);
      amounts.push(Math.round(running * 100) / 100);
    }
    return amounts;
  }

  private remainingForStep(
    cumulative: number[],
    stepIndex: number,
    receivedTotal: number,
  ): number {
    const prev = stepIndex > 0 ? cumulative[stepIndex - 1]! : 0;
    const stepTotal = (cumulative[stepIndex] ?? 0) - prev;
    const alreadyCovered = Math.max(0, receivedTotal - prev);
    return Math.max(0, Math.round((stepTotal - alreadyCovered) * 100) / 100);
  }

  /** Remaining amount owed for a step or cumulatively through a step (after received payments). */
  async getPayUpToAmount(
    projectId: string,
    milestoneId: string,
    clientId: string,
    mode: 'step' | 'cumulative' = 'cumulative',
  ) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: { clientId: true, currency: true, name: true },
    });
    if (!project || project.clientId !== clientId) {
      throw new NotFoundException('Project not found');
    }

    const milestones = await this.prisma.milestone.findMany({
      where: { projectId },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    const targetIndex = milestones.findIndex((m) => m.id === milestoneId);
    if (targetIndex < 0) throw new NotFoundException('Milestone not found');

    const target = milestones[targetIndex];
    const through = milestones.slice(0, targetIndex + 1);
    const receivedTotal = await this.getReceivedTotal(projectId);
    const cumulative = this.milestoneCumulativeAmounts(milestones);

    const amount =
      mode === 'step'
        ? this.remainingForStep(cumulative, targetIndex, receivedTotal)
        : Math.max(
            0,
            Math.round(
              ((cumulative[targetIndex] ?? 0) - receivedTotal) * 100,
            ) / 100,
          );

    return {
      projectId,
      projectName: project.name,
      currency: project.currency,
      milestoneId: target.id,
      milestoneTitle: target.title,
      stepNumber: targetIndex + 1,
      totalSteps: milestones.length,
      mode,
      amount: Math.round(amount * 100) / 100,
      milestoneIds: mode === 'step' ? [target.id] : through.map((m) => m.id),
    };
  }

  async submitPayUpToHere(
    projectId: string,
    milestoneId: string,
    clientId: string,
    dto: PayUpToHereDto,
  ) {
    const payInfo = await this.getPayUpToAmount(
      projectId,
      milestoneId,
      clientId,
      dto.mode ?? 'cumulative',
    );

    const client = await this.prisma.client.findUnique({
      where: { id: clientId },
      select: { name: true },
    });

    const admins = await this.prisma.admin.findMany({ where: { isActive: true } });

    const scopeLabel =
      payInfo.mode === 'step'
        ? `step ${payInfo.stepNumber} only: "${payInfo.milestoneTitle}"`
        : `up through step ${payInfo.stepNumber}: "${payInfo.milestoneTitle}"`;

    const detailParts = [
      `${client?.name ?? 'Client'} submitted payment for "${payInfo.projectName}"`,
      scopeLabel,
      `(${payInfo.currency} ${payInfo.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })})`,
    ];
    if (dto.transactionReference) {
      detailParts.push(`Ref: ${dto.transactionReference}`);
    }
    if (dto.message) {
      detailParts.push(`Note: ${dto.message}`);
    }

    const message = detailParts.join(' — ');

    const mode = payInfo.mode ?? 'cumulative';
    const paymentDescription =
      mode === 'step'
        ? `Pay step ${payInfo.stepNumber}: ${payInfo.milestoneTitle}`
        : `Pay up to step ${payInfo.stepNumber}: ${payInfo.milestoneTitle}`;

    const payment = await this.prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          projectId,
          amount: new Prisma.Decimal(payInfo.amount),
          currency: payInfo.currency,
          status: PaymentStatus.PENDING,
          description: paymentDescription,
          referenceNote: `milestone:${payInfo.milestoneId};mode:${mode}`,
        },
      });

      await tx.paymentNotification.create({
        data: {
          paymentId: created.id,
          clientId,
          message: scopeLabel,
        },
      });

      await tx.notification.createMany({
        data: admins.map((admin) => ({
          type: 'PAYMENT_NOTIFICATION' as const,
          title: 'Client payment — pay up to here',
          message,
          relatedId: created.id,
          relatedType: 'payment',
          adminId: admin.id,
        })),
      });

      return created;
    });

    return {
      ok: true,
      ...payInfo,
      message,
      paymentId: payment.id,
    };
  }
}
