import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';

import { AuditService } from './audit.service';
import { UserEntity } from 'src/db/entities/user.entity';
import { AuditLogEntity } from 'src/db/entities/audit-log.entity';
import { BaseEntity } from 'src/db/entities/base';
import { sanitizePayload } from 'src/helpers';

export type ErrorAuditLogInput = Omit<AuditLogEntity, keyof BaseEntity>;

@Injectable()
export class ErrorLoggingInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      tap(() => {
        const response = this.getResponse(context);
        if (response?.statusCode && response.statusCode >= 500) {
          const logData = this.buildLogData(context, response.statusCode, '500 response returned');
          this.auditService.create(logData);
        }
      }),
      catchError((err) => {
        const statusCode: number = (err && (err.status || err.statusCode)) || 500;
        if (statusCode >= 500) {
          const safeMessage =
            typeof err?.message === 'string' ? err.message : 'Internal Server Error';
          const logData = this.buildLogData(context, statusCode, safeMessage, err);
          this.auditService.create(logData);
        }
        throw err;
      }),
    );
  }

  private buildLogData(
    context: ExecutionContext,
    statusCode: number,
    description: string,
    err?: unknown,
  ): ErrorAuditLogInput {
    const request = this.getRequest(context);
    const user = request.user;

    const metadata: Record<string, any> = {
      query: request.query,
      params: request.params,
    };

    // Add a small stack trace snippet in non-production environments
    // if (process.env.NODE_ENV !== 'production') {
    const stack = (err as any)?.stack;
    if (typeof stack === 'string') {
      metadata.stack = stack.split('\n').slice(0, 3).join('\n');
    }
    // }

    const sanitizedPayload = sanitizePayload(request.body);

    console.log('user', user);

    return {
      action: 'internal-server-error',
      description,
      userId: user?.id,
      userType: user?.type,
      ipAddress: request.ip,
      metadata,
      method: request.method,
      path: request.path,
      requestPayload: sanitizedPayload,
      statusCode,
      error: true,
    };
  }

  private getRequest(context: ExecutionContext): Request & { user?: UserEntity } {
    return context.switchToHttp().getRequest();
  }

  private getResponse(context: ExecutionContext): Response {
    return context.switchToHttp().getResponse();
  }
}
