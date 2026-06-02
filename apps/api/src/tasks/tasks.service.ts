import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateTaskDto } from './dto/create-task.dto';
import type { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(projectId: string, dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        milestoneId: dto.milestoneId,
        estimatedHours: dto.estimatedHours !== undefined
          ? new Prisma.Decimal(dto.estimatedHours)
          : undefined,
        actualHours: dto.actualHours !== undefined
          ? new Prisma.Decimal(dto.actualHours)
          : undefined,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        sortOrder: dto.sortOrder,
        projectId,
      },
    });
  }

  async findAll(projectId: string, milestoneId?: string) {
    return this.prisma.task.findMany({
      where: {
        projectId,
        ...(milestoneId ? { milestoneId } : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        milestone: { select: { id: true, title: true } },
      },
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { milestone: { select: { id: true, title: true } } },
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async findForClient(projectId: string, clientId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.clientId !== clientId) {
      throw new NotFoundException('Project not found');
    }
    return this.findAll(projectId);
  }

  async update(id: string, dto: UpdateTaskDto) {
    await this.findOne(id);

    const completedAt =
      dto.status === TaskStatus.DONE ? new Date() : undefined;

    return this.prisma.task.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        milestoneId: dto.milestoneId,
        estimatedHours: dto.estimatedHours !== undefined
          ? new Prisma.Decimal(dto.estimatedHours)
          : undefined,
        actualHours: dto.actualHours !== undefined
          ? new Prisma.Decimal(dto.actualHours)
          : undefined,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        sortOrder: dto.sortOrder,
        completedAt,
      },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.task.delete({ where: { id } });
  }
}
