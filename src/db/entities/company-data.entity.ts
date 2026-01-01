import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';

import { UserEntity } from './user.entity';
import { BaseEntity } from './base';

@Entity({ name: 'company-data' })
export class CompanyDataEntity extends BaseEntity {
  @Column({ name: 'userId', type: 'integer', nullable: false })
  userId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'address', type: 'varchar', length: 255 })
  address: string;

  @Column({ name: 'phone', type: 'varchar', length: 13 })
  phone: string;

  @Column({ name: 'email', type: 'varchar', length: 255 })
  email: string;

  @Column({ name: 'companyVerified', type: 'boolean', default: false })
  companyVerified: boolean;
}
