import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * Global module — PrismaService is available in every feature module without
 * needing to import PrismaModule explicitly. This avoids boilerplate while
 * keeping a single shared PrismaClient instance (one connection pool).
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
