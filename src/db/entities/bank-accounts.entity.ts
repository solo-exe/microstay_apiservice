import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';

import { UserEntity } from './user.entity';
import { BaseEntity } from './base';

@Entity('bank-accounts')
export class BankAccountEntity extends BaseEntity {
  @Column({ name: 'bankCode', default: null })
  bankCode: string;

  @Column({ name: 'accountNumber', default: null })
  accountNumber: string;

  @Column({ name: 'accountName', default: null })
  accountName: string;

  @Column({ name: 'userId', type: 'varchar', nullable: true })
  userId: number;
  @OneToOne(() => UserEntity, (user) => user.bankAccount, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;
}
