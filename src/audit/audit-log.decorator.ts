import { SetMetadata } from '@nestjs/common';
import { ObjectLiteral } from 'typeorm';
import { AuditActionEnum } from './audit.map';

export const AUDIT_LOG_METADATA_KEY = 'AUDIT_LOG_METADATA_KEY';

export interface LogInput {
  action: AuditActionEnum;
  meta?: ObjectLiteral;
}

export const AuditLog = (input: LogInput) => SetMetadata(AUDIT_LOG_METADATA_KEY, input);
