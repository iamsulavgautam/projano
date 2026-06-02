import { DocumentCategory } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UploadDocumentDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsEnum(DocumentCategory)
  category?: DocumentCategory;

  @IsOptional()
  @IsString()
  description?: string;
}
