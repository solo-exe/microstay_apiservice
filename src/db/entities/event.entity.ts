import { Column, Entity, JoinColumn, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';

import { BaseEntity } from './base';
import { AmenityEntity } from './amenity.entity';
import { BookingEntity } from './booking.entity';
import { RatingEntity } from './rating.entity';
import { Type } from 'class-transformer';
import { ImageEntity } from './image.entity';
import { EventTypeEntity } from './event-type.entity';
import { PricePeriodEnum } from './listing.entity';
import { UserEntity } from './user.entity';
import { ApprovalStatus } from '../../shared/types';

export enum EventTypeEnum {
  HALL = 'hall',
  RESTAURANT = 'restaurant',
  PARK = 'park',
  ZOO = 'zoo',
  SPA = 'spa',
}

@Entity({ name: 'events' })
export class EventEntity extends BaseEntity {
  @Column({ name: 'hostId', type: 'integer', nullable: true, default: null })
  hostId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'hostId' })
  host: UserEntity | null;

  @Column({ name: 'title', type: 'varchar', length: 255, nullable: false })
  title: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Type(() => Number)
  @Column({
    name: 'cancellationFee',
    type: 'decimal',
    default: null,
    precision: 19,
    scale: 2,
    nullable: true,
  })
  cancellationFee: number;

  @Type(() => Number)
  @Column({
    name: 'securityDeposit',
    type: 'decimal',
    default: 0,
    precision: 19,
    scale: 2,
  })
  securityDeposit: number;

  @Column({ name: 'address', type: 'varchar', length: 255, nullable: false })
  address: string;

  @Column({ name: 'formattedAddress', type: 'varchar', length: 255, nullable: true })
  formattedAddress: string;

  @Column({ name: 'city', type: 'varchar', length: 100, nullable: true })
  city: string;

  @Column({ name: 'state', type: 'varchar', length: 100, nullable: true })
  state: string;

  @Type(() => Number)
  @Column({ name: 'latitude', type: 'decimal', nullable: true, precision: 10, scale: 8 })
  latitude: number;

  @Type(() => Number)
  @Column({ name: 'longitude', type: 'decimal', nullable: true, precision: 11, scale: 8 })
  longitude: number;

  @Type(() => Number)
  @Column({ name: 'price', type: 'decimal', nullable: false, precision: 19, scale: 2 })
  price: number;

  @Column({ type: 'enum', enum: PricePeriodEnum, enumName: 'listings_priceperiod_enum' })
  pricePeriod: PricePeriodEnum;

  @Column({ name: 'maxAvailableUnits', type: 'integer', default: 1, nullable: false })
  maxAvailableUnits: number;

  @Column({ name: 'currentAvailableUnits', type: 'integer', default: 1, nullable: false })
  currentAvailableUnits: number;

  @ManyToMany(() => AmenityEntity, (amenity) => amenity.events, {
    nullable: true,
    cascade: ['insert', 'update'],
  })
  @JoinTable({
    name: 'event-amenities',
    joinColumn: { name: 'eventId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'amenityId', referencedColumnName: 'id' },
  })
  amenities: AmenityEntity[];

  @Column({ name: 'typeId', type: 'integer', nullable: true })
  typeId: number;
  @ManyToOne(() => EventTypeEntity, (type: EventTypeEntity) => type.events, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'typeId' })
  type: EventTypeEntity;

  @OneToMany(() => ImageEntity, (image) => image.event)
  images: ImageEntity[];

  @OneToMany(() => BookingEntity, (booking) => booking.event)
  bookings: BookingEntity[];

  @OneToMany(() => RatingEntity, (rating) => rating.event)
  reviews: RatingEntity[];

  @Column({
    name: 'averageRating',
    type: 'decimal',
    precision: 3,
    scale: 2,
    default: 0.0,
  })
  averageRating: number;

  @Column({
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.PENDING,
  })
  approvalStatus: ApprovalStatus;

  @Column({ name: 'reviewComment', type: 'text', nullable: true, default: null })
  reviewComment: string;

  @Column({ name: 'reviewerId', type: 'integer', nullable: true, default: null })
  reviewerId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'reviewerId' })
  reviewedBy: UserEntity;
}
