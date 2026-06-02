import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdir, unlink, writeFile } from 'fs/promises';
import { join, extname } from 'path';
import { randomUUID } from 'crypto';
import type { IStorageProvider, StoredFile } from './storage.interface';

@Injectable()
export class LocalStorageService implements IStorageProvider {
  private readonly logger = new Logger(LocalStorageService.name);
  private readonly uploadDir: string;

  constructor(private readonly config: ConfigService) {
    this.uploadDir =
      this.config.get<string>('UPLOAD_DIR') ?? join(process.cwd(), 'uploads');
  }

  async store(
    file: Express.Multer.File,
    subDir = 'documents',
  ): Promise<StoredFile> {
    const dir = join(this.uploadDir, subDir);
    await mkdir(dir, { recursive: true });

    const ext = extname(file.originalname);
    const filename = `${randomUUID()}${ext}`;
    const storagePath = join(subDir, filename);
    const fullPath = join(this.uploadDir, storagePath);

    await writeFile(fullPath, file.buffer);
    this.logger.log(`Stored file: ${storagePath}`);

    return {
      storagePath,
      publicUrl: this.getUrl(storagePath),
    };
  }

  async delete(storagePath: string): Promise<void> {
    const fullPath = join(this.uploadDir, storagePath);
    try {
      await unlink(fullPath);
      this.logger.log(`Deleted file: ${storagePath}`);
    } catch {
      this.logger.warn(`Could not delete file: ${storagePath}`);
    }
  }

  getUrl(storagePath: string): string {
    // Files are served via GET /api/admin/documents/:id/download
    // so no direct URL is needed — returning a relative path as marker.
    return `/uploads/${storagePath}`;
  }
}
