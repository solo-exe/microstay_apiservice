import { NestFactory, Reflector } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
// import { Request, Response, NextFunction } from 'express';

import { AppModule } from './app.module';
import {
  CallHandler,
  ClassSerializerInterceptor,
  ExecutionContext,
  Injectable,
  ValidationPipe,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class ConditionalClassSerializerInterceptor extends ClassSerializerInterceptor {
  constructor(reflector: Reflector) {
    super(reflector, { strategy: 'excludeAll' });
  }
  intercept(context: ExecutionContext, next: CallHandler<any>): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();

    const conditions: boolean[] = [
      request.url.includes('agent/bookings') && request.method === 'GET',
      request.url.includes('agent/transactions') && request.method === 'GET',
      request.url.includes('admin/dashboard') && request.method === 'GET',
      request.url.includes('admin/customers') && request.method === 'GET',
      request.url.includes('admin/customers') && request.method === 'GET',
      request.url.includes('admin/withdrawal-requests'),
      request.url.includes('admin/listings'),
      request.url.includes('admin/events'),
      request.url.includes('agent/withdrawal-requests'),
    ];
    const interceptResponse = !conditions.some((condition) => condition);
    if (interceptResponse) {
      return super.intercept(context, next);
    } else {
      return next.handle();
    }
  }
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('MicroStay API-Service Documentation')
    .setDescription('MicroStay API-Service Documentation')
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      in: 'header',
      name: 'Authorization',
      description: 'Enter your Bearer token',
    })
    .addSecurityRequirements('bearer')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  app.useGlobalInterceptors(
    new ConditionalClassSerializerInterceptor(app.get(Reflector)),
    // new ClassSerializerInterceptor(app.get(Reflector), {
    //   strategy: 'excludeAll',
    // }),
  );

  // redeploy
  console.log('Starting server on port', process.env.PORT ?? 3000);
  await app.listen(process.env.PORT ?? 3000);
}

// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap();
