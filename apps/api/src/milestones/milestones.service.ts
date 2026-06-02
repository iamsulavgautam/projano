import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MilestoneStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateMilestoneDto } from './dto/create-milestone.dto';
import type { UpdateMilestoneDto } from './dto/update-milestone.dto';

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

    const completedAt =
      dto.status === MilestoneStatus.COMPLETED ? new Date() : undefined;

    return this.prisma.milestone.update({
      where: { id },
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
        sortOrder: dto.sortOrder,
        completedAt,
      },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.milestone.delete({ where: { id } });
  }
}
