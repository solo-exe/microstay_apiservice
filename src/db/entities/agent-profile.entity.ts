import { Column, Entity, ManyToOne, JoinColumn, OneToOne } from 'typeorm';

import { UserEntity } from './user.entity';
import { BaseEntity } from './base';
import { DocumentEntity } from './document.entity';
import { ApprovalStatus } from 'src/shared/types';

export enum SellerProfileType {
  INDIVIDUAL = 'individual',
  COMPANY = 'company',
}

@Entity({ name: 'agent-profiles' })
export class AgentProfileEntity extends BaseEntity {
  @Column({ name: 'userId', type: 'integer', nullable: false })
  userId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column({ name: 'type', type: 'enum', enum: SellerProfileType, nullable: false })
  type: SellerProfileType;

  @Column({ name: 'kycDocId', type: 'integer', nullable: true })
  kycDocId: number;
  @OneToOne(() => DocumentEntity)
  @JoinColumn({ name: 'kycDocId' })
  kycDoc: DocumentEntity;

  @Column({ name: 'ninVerified', type: 'boolean', default: false })
  ninVerified: boolean;

  @Column({ name: 'bvnVerified', type: 'boolean', default: false })
  bvnVerified: boolean;

  @Column({
    name: 'approvalStatus',
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.PENDING,
  })
  approvalStatus: ApprovalStatus;

  @Column({ name: 'approvalDate', type: 'date', nullable: true })
  approvalDate: Date | null;
}
