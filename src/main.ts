import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as winston from 'winston';
import { utilities as nestWinstonModuleUtilities } from 'nest-winston';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.ms(),
      winston.format.printf(({ timestamp, level, message, ms }) => {
        return `${timestamp} [${level.toUpperCase()}] ${ms} - ${message}`;
      }),
    ),
    transports: [
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          nestWinstonModuleUtilities.format.nestLike('Heart Spark', {
            colors: true,
            prettyPrint: true,
          }),
        ),
      }),
      new winston.transports.File({
        filename: 'logs/app.log',
        level: 'info',
      }),
      new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error',
      }),
    ],
  });

  // Explicitly disable NestJS default logger
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'], // Fallback to minimal logging if Winston fails
  });
  app.useLogger(logger); // Set Winston as the logger

  const configService = app.get(ConfigService);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );

  const port = parseInt(configService.get<string>('PORT') ?? '3000', 10);

  // Swagger Configuration
  const config = new DocumentBuilder()
    .setTitle('Heart Spark API')
    .setDescription('API documentation for Heart Spark authentication system')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(port);

  logger.info(`Heart Spark server is running on port ${port} at http://localhost:${port}`);
  logger.info(`Swagger documentation available at http://localhost:${port}/api`);
}
bootstrap();