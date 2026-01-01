import { Entity, Column, ManyToMany } from 'typeorm';

import { BaseEntity } from './base';
import { ListingEntity } from './listing.entity';
import { Expose } from 'class-transformer';
import { EventEntity } from './event.entity';
import { VehicleEntity } from './vehicle.entity';

export enum AmenityType {
  LISTING = 'listing',
  EVENT = 'event',
  VEHICLE = 'vehicle',
}

@Entity('amenities')
export class AmenityEntity extends BaseEntity {
  @Expose()
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Expose()
  @Column({ type: 'varchar', length: 100, unique: true }) // Added unique constraint
  slug: string;

  @Expose()
  @Column({ type: 'enum', enum: AmenityType, nullable: false })
  type: AmenityType;

  @Expose()
  @ManyToMany(() => ListingEntity, (listing) => listing.amenities)
  listings: ListingEntity[];

  @Expose()
  @ManyToMany(() => EventEntity, (event) => event.amenities)
  events: EventEntity[];

  @Expose()
  @ManyToMany(() => VehicleEntity, (vehicle) => vehicle.amenities)
  vehicles: VehicleEntity[];
}
