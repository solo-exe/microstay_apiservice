import { Injectable } from '@nestjs/common';
import { AuditLogRepository } from 'src/db/repositories/audit-log.repository';
import { AuditLogInput } from './audit.interceptor';

@Injectable()
export class AuditService {
  constructor(private readonly auditLogRepository: AuditLogRepository) {}

  /**
   * Creates and saves an audit log entry.
   * This is designed as "fire-and-forget" to not slow down the original request.
   */
  create(logData: AuditLogInput): void {
    this.auditLogRepository.createOne(logData).catch((err) => {
      console.error('Failed to save audit log:', err);
    });
  }
}
