import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createReadStream } from 'fs';
import { join } from 'path';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import {
  STORAGE_PROVIDER,
  type IStorageProvider,
} from './storage/storage.interface';
import type { UploadDocumentDto } from './dto/upload-document.dto';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Inject(STORAGE_PROVIDER) private readonly storage: IStorageProvider,
  ) {}

  async upload(
    projectId: string,
    adminId: string,
    file: Express.Multer.File,
    dto: UploadDocumentDto,
  ) {
    const stored = await this.storage.store(file, `projects/${projectId}`);

    return this.prisma.document.create({
      data: {
        name: dto.name || file.originalname,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        storagePath: stored.storagePath,
        category: dto.category,
        description: dto.description,
        projectId,
        uploadedById: adminId,
      },
      include: { uploadedBy: { select: { id: true, name: true } } },
    });
  }

  async findAll(projectId: string) {
    return this.prisma.document.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      include: { uploadedBy: { select: { id: true, name: true } } },
    });
  }

  async findOne(id: string) {
    const doc = await this.prisma.document.findUnique({
      where: { id },
      include: { uploadedBy: { select: { id: true, name: true } } },
    });
    if (!doc) throw new NotFoundException('Document not found');
    return doc;
  }

  async findForClient(projectId: string, clientId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.clientId !== clientId) {
      throw new NotFoundException('Project not found');
    }
    return this.findAll(projectId);
  }

  async getDownloadStream(id: string, clientId?: string) {
    const doc = await this.findOne(id);

    if (clientId) {
      const project = await this.prisma.project.findUnique({
        where: { id: doc.projectId },
      });
      if (!project || project.clientId !== clientId) {
        throw new ForbiddenException();
      }
    }

    const uploadDir =
      this.config.get<string>('UPLOAD_DIR') ?? join(process.cwd(), 'uploads');
    const fullPath = join(uploadDir, doc.storagePath);

    return { stream: createReadStream(fullPath), doc };
  }

  async remove(id: string): Promise<void> {
    const doc = await this.findOne(id);
    await this.storage.delete(doc.storagePath);
    await this.prisma.document.delete({ where: { id } });
  }
}
