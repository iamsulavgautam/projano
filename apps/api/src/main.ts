import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule, {
    // Pipe NestJS logger output to stdout in a structured format.
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // All routes are prefixed with /api so Caddy can route /api/* to this service.
  app.setGlobalPrefix('api');

  // Global validation pipe:
  // - whitelist: strips properties not declared in DTOs (prevents mass-assignment)
  // - forbidNonWhitelisted: throws 400 when unknown properties are sent
  // - transform: auto-coerces payloads to DTO class instances
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Allow the Next.js container to call the API in development.
  // In production the Caddy proxy handles CORS at the edge.
  app.enableCors({
    origin:
      process.env.NODE_ENV === 'production'
        ? process.env.ALLOWED_ORIGIN ?? false
        : true,
    credentials: true,
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('port') ?? 3001;

  await app.listen(port, '0.0.0.0');

  logger.log(`API running on http://0.0.0.0:${port}/api`);
  logger.log(`Environment: ${configService.get<string>('nodeEnv')}`);
}

bootstrap();
