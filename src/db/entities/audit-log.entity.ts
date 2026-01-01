import { Entity, Column } from 'typeorm';
import { UserType } from '../../user/types';
import { BaseEntity } from './base';

@Entity('audit-logs')
export class AuditLogEntity extends BaseEntity {
  @Column()
  action: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ nullable: true })
  userId?: number;

  @Column({ type: 'enum', enum: UserType, nullable: true })
  userType?: UserType;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any>;

  @Column()
  method: string;

  @Column()
  path: string;

  @Column({ name: 'error', type: 'boolean', default: false })
  error?: boolean;

  @Column()
  statusCode?: number;

  @Column({ nullable: true })
  ipAddress?: string;

  // Use jsonb for flexible payload storage in PostgreSQL
  @Column({ type: 'jsonb', nullable: true })
  requestPayload?: object;
}
