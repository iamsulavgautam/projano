import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateTimeEntryDto } from './dto/create-time-entry.dto';
import type { UpdateTimeEntryDto } from './dto/update-time-entry.dto';

@Injectable()
export class TimeEntriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(projectId: string, dto: CreateTimeEntryDto) {
    return this.prisma.timeEntry.create({
      data: {
        durationMinutes: dto.durationMinutes,
        loggedDate: new Date(dto.loggedDate),
        description: dto.description,
        milestoneId: dto.milestoneId,
        projectId,
      },
      include: { milestone: { select: { id: true, title: true } } },
    });
  }

  async findAll(projectId: string, milestoneId?: string) {
    return this.prisma.timeEntry.findMany({
      where: {
        projectId,
        ...(milestoneId ? { milestoneId } : {}),
      },
      orderBy: { loggedDate: 'desc' },
      include: { milestone: { select: { id: true, title: true } } },
    });
  }

  async findOne(id: string) {
    const entry = await this.prisma.timeEntry.findUnique({
      where: { id },
      include: { milestone: { select: { id: true, title: true } } },
    });
    if (!entry) throw new NotFoundException('Time entry not found');
    return entry;
  }

  async findForClient(projectId: string, clientId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.clientId !== clientId) {
      throw new NotFoundException('Project not found');
    }
    return this.findAll(projectId);
  }

  async update(id: string, dto: UpdateTimeEntryDto) {
    await this.findOne(id);
    return this.prisma.timeEntry.update({
      where: { id },
      data: {
        durationMinutes: dto.durationMinutes,
        loggedDate: dto.loggedDate ? new Date(dto.loggedDate) : undefined,
        description: dto.description,
        milestoneId: dto.milestoneId,
      },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.timeEntry.delete({ where: { id } });
  }

  async getProjectSummary(projectId: string) {
    const entries = await this.prisma.timeEntry.findMany({
      where: { projectId },
      include: { milestone: { select: { id: true, title: true } } },
    });

    const totalMinutes = entries.reduce((s, e) => s + e.durationMinutes, 0);

    const byMilestone = entries.reduce<Record<string, { title: string; minutes: number }>>(
      (acc, e) => {
        if (e.milestoneId && e.milestone) {
          const key = e.milestoneId;
          acc[key] ??= { title: e.milestone.title, minutes: 0 };
          acc[key].minutes += e.durationMinutes;
        }
        return acc;
      },
      {},
    );

    return {
      totalMinutes,
      totalHours: +(totalMinutes / 60).toFixed(2),
      byMilestone: Object.entries(byMilestone).map(([id, data]) => ({
        milestoneId: id,
        title: data.title,
        minutes: data.minutes,
        hours: +(data.minutes / 60).toFixed(2),
      })),
    };
  }
}
