import { Entity, Column, OneToMany } from 'typeorm';

import { BaseEntity } from './base';
import { ListingEntity } from './listing.entity';
import { Expose } from 'class-transformer';

@Entity('listing-types')
export class ListingTypeEntity extends BaseEntity {
  @Expose()
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Expose()
  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Expose()
  @OneToMany(() => ListingEntity, (listing: ListingEntity) => listing.type)
  listings: ListingEntity[];
}
