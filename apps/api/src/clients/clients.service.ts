import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomUUID } from 'crypto';
import type { Client } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateClientDto } from './dto/create-client.dto';
import type { UpdateClientDto } from './dto/update-client.dto';

export interface CreatedClientResponse {
  client: Client;
  /** Raw UUID v4 token shown to the admin exactly once. Store it securely. */
  accessToken: string;
}

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    dto: CreateClientDto,
    adminId: string,
  ): Promise<CreatedClientResponse> {
    const existing = await this.prisma.client.findUnique({
      where: { email: dto.email },
    });
    if (existing) throw new ConflictException('A client with this email already exists');

    const rawToken = randomUUID();
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const tokenHint = rawToken.slice(-4);

    const client = await this.prisma.client.create({
      data: {
        name: dto.name,
        email: dto.email,
        company: dto.company,
        phone: dto.phone,
        notes: dto.notes,
        accessToken: tokenHash,
        accessTokenHint: tokenHint,
        createdById: adminId,
      },
    });

    return { client, accessToken: rawToken };
  }

  async findAll(): Promise<Client[]> {
    return this.prisma.client.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<Client> {
    const client = await this.prisma.client.findUnique({ where: { id } });
    if (!client) throw new NotFoundException('Client not found');
    return client;
  }

  async update(id: string, dto: UpdateClientDto): Promise<Client> {
    await this.findOne(id);

    if (dto.email) {
      const conflict = await this.prisma.client.findFirst({
        where: { email: dto.email, NOT: { id } },
      });
      if (conflict) throw new ConflictException('Email already in use');
    }

    return this.prisma.client.update({ where: { id }, data: dto });
  }

  async regenerateToken(id: string): Promise<{ client: Client; accessToken: string }> {
    await this.findOne(id);

    const rawToken = randomUUID();
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const tokenHint = rawToken.slice(-4);

    const client = await this.prisma.client.update({
      where: { id },
      data: {
        accessToken: tokenHash,
        accessTokenHint: tokenHint,
        tokenIssuedAt: new Date(),
      },
    });

    return { client, accessToken: rawToken };
  }

  /** Permanently deletes the client and all related projects (cascading milestones, payments, etc.). */
  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.$transaction([
      this.prisma.project.deleteMany({ where: { clientId: id } }),
      this.prisma.paymentNotification.deleteMany({ where: { clientId: id } }),
      this.prisma.activityLog.deleteMany({ where: { clientId: id } }),
      this.prisma.notification.deleteMany({ where: { clientId: id } }),
      this.prisma.client.delete({ where: { id } }),
    ]);
  }
}
