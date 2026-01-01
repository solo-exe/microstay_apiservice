import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

import { BaseEntity } from './base';
import { UserEntity } from './user.entity';

@Entity({ name: 'devices' })
export class DeviceEntity extends BaseEntity {
  @Column({ name: 'deviceToken', type: 'text', nullable: true })
  deviceToken: string;

  @Column({
    name: 'deviceType',
    type: 'enum',
    enum: ['browser', 'android', 'ios'],
    nullable: true,
  })
  deviceType: string;

  @Column({
    name: 'notificationToken',
    type: 'text',
    nullable: true,
    default: null,
  })
  notificationToken: string;

  @Column({
    name: 'lastSeen',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  lastSeen: Date;

  @Column({ name: 'deviceData', type: 'json', nullable: true })
  deviceData: Record<string, any> | null;

  @Column({ name: 'description', type: 'varchar', nullable: true })
  description: string;

  @Column({ name: 'userId', type: 'integer', nullable: false })
  userId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;
}
