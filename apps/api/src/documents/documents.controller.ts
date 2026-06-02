import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import type { Admin, Client } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { DocumentsService } from './documents.service';
import { UploadDocumentDto } from './dto/upload-document.dto';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

@Controller('admin/projects/:projectId/documents')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminDocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_FILE_SIZE },
      storage: undefined, // use memory storage — passed to LocalStorageService
    }),
  )
  upload(
    @Param('projectId') projectId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadDocumentDto,
    @CurrentUser() admin: Admin,
  ) {
    return this.documentsService.upload(projectId, admin.id, file, dto);
  }

  @Get()
  findAll(@Param('projectId') projectId: string) {
    return this.documentsService.findAll(projectId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.documentsService.findOne(id);
  }

  @Get(':id/download')
  async download(@Param('id') id: string, @Res() res: Response) {
    const { stream, doc } = await this.documentsService.getDownloadStream(id);
    res.setHeader('Content-Type', doc.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${doc.originalName}"`,
    );
    stream.pipe(res);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.documentsService.remove(id);
  }
}

@Controller('client/projects/:projectId/documents')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
export class ClientDocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  findAll(@Param('projectId') projectId: string, @CurrentUser() client: Client) {
    return this.documentsService.findForClient(projectId, client.id);
  }

  @Get(':id/download')
  async download(
    @Param('id') id: string,
    @CurrentUser() client: Client,
    @Res() res: Response,
  ) {
    const { stream, doc } = await this.documentsService.getDownloadStream(
      id,
      client.id,
    );
    res.setHeader('Content-Type', doc.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${doc.originalName}"`,
    );
    stream.pipe(res);
  }
}
