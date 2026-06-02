import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import {
  AdminDocumentsController,
  ClientDocumentsController,
} from './documents.controller';
import { DocumentsService } from './documents.service';
import { LocalStorageService } from './storage/local-storage.service';
import { STORAGE_PROVIDER } from './storage/storage.interface';

@Module({
  imports: [
    MulterModule.register({ storage: memoryStorage() }),
  ],
  controllers: [AdminDocumentsController, ClientDocumentsController],
  providers: [
    DocumentsService,
    {
      provide: STORAGE_PROVIDER,
      useClass: LocalStorageService,
    },
    LocalStorageService,
  ],
  exports: [DocumentsService],
})
export class DocumentsModule {}
