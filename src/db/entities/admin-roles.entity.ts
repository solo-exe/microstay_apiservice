import { Entity, Column, OneToMany, OneToOne } from 'typeorm';
import { Exclude } from 'class-transformer';
import { AuthProviderEntity } from './auth-provider.entity';
import { UserType } from '../../user/types';
import { BaseEntity } from './base';
import { TransactionEntity } from './transaction.entity';
import { BankAccountEntity } from './bank-accounts.entity';
import { DocumentEntity } from './document.entity';
import { AgentProfileEntity } from './agent-profile.entity';

export enum GenderEnum {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

@Entity('admin-roles')
export class AdminRoles extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Exclude() // Exclude password by default when serializing
  @Column({ type: 'varchar', length: 255, nullable: true }) // Nullable for OAuth-only users
  password?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  firstName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  lastName: string;

  @Column({ name: 'name', type: 'text', nullable: true })
  name: string;

  @Column({ name: 'phoneNumber', type: 'varchar', length: 13, nullable: true })
  phoneNumber: string;

  @Column({
    type: 'enum',
    enum: UserType,
    default: UserType.BUYER,
  })
  type: UserType;

  @Column({
    type: 'enum',
    enum: GenderEnum,
    nullable: true,
    default: null,
  })
  gender: GenderEnum;

  @Column({ name: 'dob', type: 'date', nullable: true, default: null })
  dob: string;

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @Exclude() // For refresh token security
  @Column({ type: 'varchar', nullable: true })
  currentHashedRefreshToken?: string | null; // Store hashed refresh token

  @Column({ type: 'boolean', default: false })
  emailVerified: boolean;

  @Column({ type: 'boolean', default: false })
  phoneVerified: boolean;

  @Column({ name: 'timezone', nullable: false, default: 'Africa/Lagos' })
  timezone: string;

  @OneToMany(() => AuthProviderEntity, (authProvider) => authProvider.user, {
    cascade: true,
  })
  authProviders: AuthProviderEntity[];

  @OneToMany(() => TransactionEntity, (transaction) => transaction.user)
  transactions: TransactionEntity[];

  @OneToOne(() => BankAccountEntity, (bankAccount) => bankAccount.user)
  bankAccount: BankAccountEntity;

  @OneToMany(() => DocumentEntity, (document) => document.user)
  documents: DocumentEntity[];

  @OneToOne(() => AgentProfileEntity, (agentProfile) => agentProfile.user)
  agentProfile: AgentProfileEntity;
}
