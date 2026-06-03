import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ProjectStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateProjectDto } from './dto/create-project.dto';
import type { UpdateProjectDto } from './dto/update-project.dto';

export interface ProjectSummary {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  currency: string;
  budgetTotal: number;
  budgetedHours: number;
  startDate: Date | null;
  targetEndDate: Date | null;
  actualEndDate: Date | null;
  createdAt: Date;
  client: { id: string; name: string; company: string | null };
  financials: {
    totalPaid: number;
    totalPending: number;
    totalOverdue: number;
    remaining: number;
    percentPaid: number;
  };
  timeTracking: {
    actualHours: number;
    percentUsed: number;
  };
  milestoneStats: {
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
    blocked: number;
  };
  taskStats: {
    total: number;
    done: number;
    inProgress: number;
    todo: number;
    blocked: number;
  };
}

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProjectDto, adminId: string) {
    return this.prisma.project.create({
      data: {
        name: dto.name,
        description: dto.description,
        status: dto.status,
        budgetTotal: dto.budgetTotal ? new Prisma.Decimal(dto.budgetTotal) : undefined,
        currency: dto.currency,
        budgetedHours: dto.budgetedHours
          ? new Prisma.Decimal(dto.budgetedHours)
          : undefined,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        targetEndDate: dto.targetEndDate ? new Date(dto.targetEndDate) : undefined,
        clientId: dto.clientId,
        createdById: adminId,
      },
      include: { client: { select: { id: true, name: true, company: true } } },
    });
  }

  async findAll(clientId?: string) {
    return this.prisma.project.findMany({
      where: clientId ? { clientId } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { client: { select: { id: true, name: true, company: true } } },
    });
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: { client: { select: { id: true, name: true, company: true } } },
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async findForClient(id: string, clientId: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project || project.clientId !== clientId) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  async update(id: string, dto: UpdateProjectDto) {
    await this.findOne(id);
    return this.prisma.project.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        status: dto.status,
        budgetTotal: dto.budgetTotal !== undefined
          ? new Prisma.Decimal(dto.budgetTotal)
          : undefined,
        currency: dto.currency,
        budgetedHours: dto.budgetedHours !== undefined
          ? new Prisma.Decimal(dto.budgetedHours)
          : undefined,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        targetEndDate: dto.targetEndDate ? new Date(dto.targetEndDate) : undefined,
        actualEndDate: dto.actualEndDate ? new Date(dto.actualEndDate) : undefined,
      },
      include: { client: { select: { id: true, name: true, company: true } } },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.project.delete({ where: { id } });
  }

  async getSummary(id: string, clientId?: string): Promise<ProjectSummary> {
    const project = clientId
      ? await this.findForClient(id, clientId)
      : await this.findOne(id);

    const [payments, timeEntries, milestones, tasks] = await Promise.all([
      this.prisma.payment.findMany({ where: { projectId: id } }),
      this.prisma.timeEntry.findMany({ where: { projectId: id } }),
      this.prisma.milestone.findMany({ where: { projectId: id } }),
      this.prisma.task.findMany({ where: { projectId: id } }),
    ]);

    const totalPaid = payments
      .filter((p) => p.status === 'RECEIVED')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const totalPending = payments
      .filter((p) => p.status === 'PENDING')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const totalOverdue = payments
      .filter((p) => p.status === 'OVERDUE')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const budgetTotal = Number(project.budgetTotal);
    const remaining = budgetTotal - totalPaid;
    const percentPaid = budgetTotal > 0 ? Math.round((totalPaid / budgetTotal) * 100) : 0;

    const actualMinutes = timeEntries.reduce((sum, e) => sum + e.durationMinutes, 0);
    const actualHours = actualMinutes / 60;
    const budgetedHours = Number(project.budgetedHours);
    const percentUsed =
      budgetedHours > 0 ? Math.round((actualHours / budgetedHours) * 100) : 0;

    const client = await this.prisma.client.findUnique({
      where: { id: project.clientId },
      select: { id: true, name: true, company: true },
    });

    return {
      id: project.id,
      name: project.name,
      description: project.description,
      status: project.status,
      currency: project.currency,
      budgetTotal,
      budgetedHours,
      startDate: project.startDate,
      targetEndDate: project.targetEndDate,
      actualEndDate: project.actualEndDate,
      createdAt: project.createdAt,
      client: client!,
      financials: { totalPaid, totalPending, totalOverdue, remaining, percentPaid },
      timeTracking: { actualHours, percentUsed },
      milestoneStats: {
        total: milestones.length,
        completed: milestones.filter((m) => m.status === 'COMPLETED').length,
        inProgress: milestones.filter((m) => m.status === 'IN_PROGRESS').length,
        pending: milestones.filter((m) => m.status === 'PENDING').length,
        blocked: milestones.filter((m) => m.status === 'BLOCKED').length,
      },
      taskStats: {
        total: tasks.length,
        done: tasks.filter((t) => t.status === 'DONE').length,
        inProgress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
        todo: tasks.filter((t) => t.status === 'TODO').length,
        blocked: tasks.filter((t) => t.status === 'BLOCKED').length,
      },
    };
  }

  async getClientOverview(clientId: string) {
    const projectsWithBudget = await this.prisma.project.findMany({
      where: { clientId },
      select: { id: true, status: true, currency: true, budgetTotal: true },
    });

    const projectIds = projectsWithBudget.map((p) => p.id);

    const pendingStatuses: ProjectStatus[] = ['ACTIVE', 'ON_HOLD'];
    const pendingProjects = projectsWithBudget.filter((p) =>
      pendingStatuses.includes(p.status),
    ).length;
    const completedProjects = projectsWithBudget.filter(
      (p) => p.status === 'COMPLETED',
    ).length;

    const paidByProject = new Map<string, number>();
    if (projectIds.length > 0) {
      const received = await this.prisma.payment.findMany({
        where: { projectId: { in: projectIds }, status: 'RECEIVED' },
        select: { projectId: true, amount: true },
      });
      for (const p of received) {
        paidByProject.set(
          p.projectId,
          (paidByProject.get(p.projectId) ?? 0) + Number(p.amount),
        );
      }
    }

    const amountByCurrency = new Map<string, number>();
    for (const project of projectsWithBudget) {
      const paid = paidByProject.get(project.id) ?? 0;
      const remaining = Math.max(0, Number(project.budgetTotal) - paid);
      if (remaining < 0.005) continue;
      const cur = project.currency;
      amountByCurrency.set(cur, (amountByCurrency.get(cur) ?? 0) + remaining);
    }

    const amountToPay = [...amountByCurrency.entries()].map(([currency, amount]) => ({
      currency,
      amount: Math.round(amount * 100) / 100,
    }));

    return {
      totalProjects: projectsWithBudget.length,
      pendingProjects,
      completedProjects,
      amountToPay,
    };
  }

  async getDashboardStats() {
    const [totalProjects, byStatus, recentProjects] = await Promise.all([
      this.prisma.project.count(),
      this.prisma.project.groupBy({ by: ['status'], _count: true }),
      this.prisma.project.findMany({
        take: 5,
        orderBy: { updatedAt: 'desc' },
        include: { client: { select: { id: true, name: true } } },
      }),
    ]);

    return {
      totalProjects,
      byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count])),
      recentProjects,
    };
  }
}
