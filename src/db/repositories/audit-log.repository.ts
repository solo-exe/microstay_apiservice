// src/user/repositories/user.repository.ts
import { DataSource } from 'typeorm';
import { AuditLogEntity } from '../entities/audit-log.entity';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';

@Injectable()
export class AuditLogRepository extends BaseRepository<AuditLogEntity> {
  // your methods
  constructor(private dataSource: DataSource) {
    super(AuditLogEntity, dataSource);
  }
}
