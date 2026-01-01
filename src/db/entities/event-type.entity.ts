import { Entity, Column, OneToMany } from 'typeorm';

import { BaseEntity } from './base';
import { Expose } from 'class-transformer';
import { EventEntity } from './event.entity';

@Entity('event-types')
export class EventTypeEntity extends BaseEntity {
  @Expose()
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Expose()
  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Expose()
  @OneToMany(() => EventEntity, (event: EventEntity) => event.type)
  events: EventEntity[];
}
