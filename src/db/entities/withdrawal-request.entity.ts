import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';

import { UserEntity } from './user.entity';

import { BaseEntity } from './base';
import { Type } from 'class-transformer';
import { TransactionEntity } from './transaction.entity';

export enum WithdrawalRequestStatus {
  PENDING = 'pending',
  RESOLVED = 'resolved',
  REJECTED = 'rejected',
}

@Entity({ name: 'withdrawal-requests' })
export class WithdrawalRequestEntity extends BaseEntity {
  @Column({ name: 'userId', type: 'integer', nullable: false })
  userId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Type(() => Number)
  @Column({
    name: 'amount',
    type: 'decimal',
    nullable: false,
    precision: 10,
    scale: 2,
  })
  amount: number;

  @Column({
    name: 'status',
    type: 'enum',
    enum: WithdrawalRequestStatus,
    default: WithdrawalRequestStatus.PENDING,
    nullable: false,
  })
  status: WithdrawalRequestStatus;

  @Column({ name: 'resolverId', type: 'integer', nullable: true })
  resolverId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'resolverId' })
  resolver: UserEntity;

  @Column({ name: 'comment', type: 'text', nullable: true })
  comment: string;

  @Column({ name: 'transactionId', type: 'integer', nullable: true })
  transactionId: number;
  @ManyToOne(() => TransactionEntity)
  @JoinColumn({ name: 'transactionId' })
  transaction: TransactionEntity;

  @Column({ name: 'processedAt', type: 'timestamp', nullable: true })
  processedAt: Date;
}
