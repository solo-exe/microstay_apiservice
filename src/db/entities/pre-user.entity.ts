import { Entity, Column } from 'typeorm';

import { BaseEntity } from './base';

@Entity('pre-users')
export class PreUserEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  firstName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  lastName: string;
}
