import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';

import { config as appConfig } from 'src/config/app.config';
import { UserEntity } from './user.entity';
import { BaseEntity } from './base';

const config = appConfig();

@Entity('otp')
export class OTPEntity extends BaseEntity {
  @Column({ name: 'otp', type: 'varchar', nullable: false })
  otp: string;

  @Column({ name: 'phoneNumber', type: 'varchar', nullable: true })
  phoneNumber: string | null;

  @Column({ name: 'email', type: 'varchar', nullable: true })
  email: string | null;

  @Column({ name: 'usedAt', type: 'timestamp', default: null })
  usedAt: Date;

  @Column({
    name: 'expiresAt',
    type: 'timestamp',
    nullable: false,
    default: () => `CURRENT_TIMESTAMP + INTERVAL '${config?.otpValidity ?? 30} minutes'`,
  })
  expiresAt: Date;

  @Column({
    name: 'type',
    type: 'enum',
    enum: ['onboard-email', 'onboard-phone', 'reset-password'],
    default: null,
  })
  type: string;

  @Column({ name: 'userId', type: 'varchar', nullable: true })
  userId: number;
  @ManyToOne(() => UserEntity, (user: any) => user.otp, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;
}
