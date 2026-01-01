import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';

import { UserEntity } from './user.entity';
import { ListingEntity } from './listing.entity';
import { BookingEntity } from './booking.entity';
import { BaseEntity } from './base';
import { EventEntity } from './event.entity';
import { VehicleEntity } from './vehicle.entity';

@Entity({ name: 'ratings' })
export class RatingEntity extends BaseEntity {
  @Column({ name: 'stars', type: 'integer', nullable: true, default: null })
  stars: number;

  @Column({ name: 'comment', type: 'text', nullable: true })
  comment: string;

  @Column({ name: 'buyerId', type: 'integer', nullable: false })
  buyerId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'buyerId' })
  buyer: UserEntity;

  @Column({ name: 'listingId', type: 'integer', nullable: true })
  listingId: number;
  @ManyToOne(() => ListingEntity)
  @JoinColumn({ name: 'listingId' })
  listing?: ListingEntity;

  @Column({ name: 'eventId', type: 'integer', nullable: true })
  eventId: number;
  @ManyToOne(() => EventEntity)
  @JoinColumn({ name: 'eventId' })
  event?: EventEntity;

  @Column({ name: 'vehicleId', type: 'integer', nullable: true })
  vehicleId: number;
  @ManyToOne(() => VehicleEntity)
  @JoinColumn({ name: 'vehicleId' })
  vehicle?: VehicleEntity;

  @Column({ name: 'bookingId', type: 'integer', nullable: true })
  bookingId: number;
  @ManyToOne(() => BookingEntity)
  @JoinColumn({ name: 'bookingId' })
  booking?: BookingEntity;

  @Column({ name: 'hostId', type: 'integer', nullable: true })
  hostId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'hostId' })
  host?: UserEntity;
}
