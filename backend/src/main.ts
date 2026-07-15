import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'warn', 'error', 'debug'],
  });

  // ── Global prefix ─────────────────────────────────────────
  app.setGlobalPrefix('api/v1');

  app.use(cookieParser());

  // ── CORS ─────────────────────────────────────────────────
  const allowedOrigins = [
    process.env.FRONTEND_URL ?? 'http://localhost:3000',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ];
  app.enableCors({
    origin:      allowedOrigins,
    methods:     ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  // ── Global Validation Pipe ────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist:            true,   // strip unknown fields
      forbidNonWhitelisted: true,   // throw on unknown fields
      transform:            true,   // auto-transform primitive types
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // ── Swagger / OpenAPI ─────────────────────────────────────
  const swaggerConfig = new DocumentBuilder()
    .setTitle('FreightIQ API')
    .setDescription(
      `## FreightIQ — AI-Powered Logistics Platform API\n\n` +
      `All endpoints require **Bearer JWT** authentication unless marked public.\n\n` +
      `Base URL: \`/api/v1\``,
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', name: 'Authorization' },
      'access-token',
    )
    .addTag('Auth',      'Authentication — login, register, refresh token')
    .addTag('Users',     'User management')
    .addTag('Trucks',    'Fleet management')
    .addTag('Drivers',   'Driver management')
    .addTag('Customers', 'Customer management')
    .addTag('Shipments', 'Shipment lifecycle management')
    .addTag('Invoices',  'Billing and invoicing')
    .addTag('Tracking',  'Public shipment tracking')
    .addTag('Analytics', 'Dashboard analytics')
    .addTag('Health',    'Health check')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter:           'alpha',
      operationsSorter:     'method',
    },
  });

  // ── Start server ──────────────────────────────────────────
  const port = process.env.PORT ?? 3001;
  await app.listen(port);

  logger.log(`🚀  Server running   → http://localhost:${port}/api/v1`);
  logger.log(`📄  Swagger docs     → http://localhost:${port}/api/docs`);
  logger.log(`🌍  Environment      → ${process.env.NODE_ENV ?? 'development'}`);
}

bootstrap().catch((err) => {
  console.error('Fatal bootstrap error:', err);
  process.exit(1);
});
