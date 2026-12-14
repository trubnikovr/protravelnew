import './core/observability/instrumentation';
import compression from 'compression';
import helmet from 'helmet';
import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { inspect } from 'node:util';
import { Logger as PinoLogger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { setupSwagger } from '@core/swagger/swagger';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);

  if (config.get<string>('NODE_ENV') === 'development') {
    inspect.defaultOptions.depth = null;
    inspect.defaultOptions.maxArrayLength = null;
    inspect.defaultOptions.maxStringLength = null;
  }

  app.useLogger(app.get(PinoLogger));
  const isProduction = config.get<string>('NODE_ENV') === 'production';
  app.use(
    helmet(
      isProduction
        ? {}
        : {
            contentSecurityPolicy: {
              directives: { upgradeInsecureRequests: null },
            },
            strictTransportSecurity: false,
          },
    ),
  );
  app.use(compression());
  const corsOrigins = config
    .getOrThrow<string>('CORS_ORIGINS')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({
    credentials: true,
    origin: corsOrigins,
  });
  app.setGlobalPrefix(config.getOrThrow<string>('API_PREFIX'));
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });
  app.useGlobalPipes(
    new ValidationPipe({
      forbidNonWhitelisted: true,
      transform: true,
      whitelist: true,
    }),
  );
  app.enableShutdownHooks();

  setupSwagger(app, config.getOrThrow<string>('API_PREFIX'));

  const port = config.getOrThrow<number>('PORT');
  const host = config.getOrThrow<string>('HOST');
  await app.listen(port, host);
  Logger.log(`API listening on http://${host}:${port}`, 'Bootstrap');
}

void bootstrap();
