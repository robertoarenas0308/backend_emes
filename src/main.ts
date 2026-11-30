import { join } from 'node:path';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { cleanupOpenApiDoc, ZodValidationPipe } from 'nestjs-zod';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);

  app.use(cookieParser());

  app.setGlobalPrefix('api/v1', {
    exclude: ['health', 'docs'], // Rutas que omitirán /api/v1
  });

  app.useGlobalPipes(new ZodValidationPipe());

  const frontendUrls = configService
    .get<string>('FRONTEND_URL', 'http://localhost:3000')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean);

  app.enableCors({
    origin: frontendUrls,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true, // Obligatorio para cookies de sesión
  });

  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/uploads/',
  });

  const config = new DocumentBuilder()
    .setTitle('API de EMES Operations')
    .setDescription(
      'Servicio web RESTful para la plataforma EMES Operations. Incluye autenticación con RBAC, gestión operativa y documentación OpenAPI.',
    )
    .setVersion('1.0')
    .addTag('auth', 'Autenticación por PIN, sesiones JWT y perfil de usuario')
    .addTag('roles', 'Gestión de roles y asignación de permisos (RBAC)')
    .addTag('zona', 'Gestión de zonas operativas dinámicas')
    .addTag('usuarios', 'Gestión de usuarios, asignación de roles y zonas operativas')
    .addTag(
      'plantilla_tarea_catering',
      'Gestión de plantillas base de tareas para programar pedidos de catering',
    )
    .addTag(
      'pedido_catering',
      'Programación y gestión de pedidos de catering y sus tareas por zona',
    )
    .addTag(
      'plantilla_rutina_diaria',
      'Gestión de plantillas de configuración para la rutina diaria por zona',
    )
    .addTag(
      'plan_del_dia',
      'Gestión de tareas puntuales del Plan del día por zona',
    )
    .addTag(
      'tarea_zona',
      'Orquestación y generación de tareas por zona (Plan del Día, Catering y Cron 7am de Rutina Diaria)',
    )
    .addCookieAuth('access_token_emes', {
      type: 'apiKey',
      in: 'cookie',
      name: 'access_token_emes',
    })
    .build();

  const rawDocument = SwaggerModule.createDocument(app, config);
  const document = cleanupOpenApiDoc(rawDocument);

  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const port = process.env.PORT || 8081;
  await app.listen(port);
  console.log(`🚀 Servidor ejecutándose en: http://localhost:${port}/api/v1`);
  console.log(
    `📖 Documentación Swagger disponible en: http://localhost:${port}/docs`,
  );
}
await bootstrap();
