import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';

import { AuditService } from './audit.service';
import { AUDIT_LOG_METADATA_KEY, LogInput } from './audit-log.decorator';
import { UserEntity } from 'src/db/entities/user.entity';
import { AuditLogEntity } from 'src/db/entities/audit-log.entity';
import { BaseEntity } from 'src/db/entities/base';
import { AuditActionMap } from './audit.map';
import { ObjectLiteral } from 'typeorm';
import { sanitizePayload } from 'src/helpers';

export type AuditLogInput = Omit<AuditLogEntity, keyof BaseEntity>;

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly auditService: AuditService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const logInput: LogInput = this.reflector.get<LogInput>(
      AUDIT_LOG_METADATA_KEY,
      context.getHandler(),
    );

    // If the route is not decorated with @AuditLog, skip logging
    if (!logInput) {
      return next.handle();
    }

    const { action, meta } = logInput;
    const data = AuditActionMap[action];

    // This handles both success and error cases
    return next.handle().pipe(
      tap(() => {
        const response = this.getResponse(context);
        const logData = this.buildLogData(data, context, response.statusCode, meta);
        this.auditService.create(logData);
      }),
      catchError((err) => {
        const statusCode: number = (err && (err.status || err.statusCode)) || 500;
        if (statusCode >= 400 && statusCode < 500) {
          data.description = JSON.stringify(err);
          const logData = this.buildLogData(data, context, statusCode, meta);
          this.auditService.create(logData);

          // Re-throw the error to be handled by NestJS's exception filters
        }
        throw err;
      }),
    );
  }

  private buildLogData(
    logActionData: { action: string; description: string },
    context: ExecutionContext,
    statusCode?: number,
    metadata?: ObjectLiteral,
  ): AuditLogInput {
    const request = this.getRequest(context);

    // Auth guard that attaches user to the request.
    const user = request.user;
    const { action, description } = logActionData;

    // Sanitize the request body before logging
    const sanitizedPayload = sanitizePayload(request.body);

    return {
      action,
      description,
      userId: user?.id,
      userType: user?.type,
      ipAddress: request.ip,
      metadata,
      method: request.method,
      path: request.path,
      requestPayload: sanitizedPayload,
      statusCode,
      error: statusCode ? statusCode >= 400 : false,
    };
  }

  // Helper to get request object for both HTTP and GraphQL contexts
  private getRequest(context: ExecutionContext): Request & { user?: UserEntity } {
    return context.switchToHttp().getRequest();
  }

  // Helper to get response object for HTTP context
  private getResponse(context: ExecutionContext): Response {
    return context.switchToHttp().getResponse();
  }
}
