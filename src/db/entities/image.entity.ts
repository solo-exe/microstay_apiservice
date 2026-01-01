import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';

import { ListingEntity } from './listing.entity';
import { BaseEntity } from './base';
import { EventEntity } from './event.entity';
import { VehicleEntity } from './vehicle.entity';
import { DisputeEntity } from './dispute.entity';

export enum ImageTypeEnum {
  LISTING = 'listing',
  EVENT = 'event',
  VEHICLE = 'vehicle',
  BOOKING_DISPUTE = 'booking-dispute',
}

@Entity('images')
export class ImageEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  imageUrl: string;

  @Column({ type: 'boolean', default: true })
  isVisible: boolean;

  @ManyToOne(() => ListingEntity, (listing) => listing.images)
  @JoinColumn({ name: 'listingId' })
  listing: ListingEntity;
  @Column({ type: 'integer', nullable: true })
  listingId: number;

  @Column({ type: 'enum', enum: ImageTypeEnum, nullable: false, default: ImageTypeEnum.LISTING })
  type: ImageTypeEnum;

  @ManyToOne(() => EventEntity, (event) => event.images, { nullable: true })
  @JoinColumn({ name: 'eventId' })
  event: EventEntity;
  @Column({ type: 'integer', nullable: true })
  eventId: number;

  @ManyToOne(() => VehicleEntity, (vehicle) => vehicle.images, { nullable: true })
  @JoinColumn({ name: 'vehicleId' })
  vehicle: VehicleEntity;
  @Column({ type: 'integer', nullable: true })
  vehicleId: number;

  @ManyToOne(() => DisputeEntity, (dispute) => dispute.images, { nullable: true })
  @JoinColumn({ name: 'disputeId' })
  dispute: DisputeEntity;
  @Column({ type: 'integer', nullable: true })
  disputeId: number;
}
