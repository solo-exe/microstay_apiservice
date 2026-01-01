import { Column, Entity, JoinColumn, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';

import { BaseEntity } from './base';
import { UserEntity } from './user.entity';
import { ImageEntity } from './image.entity';
import { AmenityEntity } from './amenity.entity'; // Added import
import { ListingTypeEntity } from './listing-type.entity';
import { BookingEntity } from './booking.entity';
import { RatingEntity } from './rating.entity';
import { Type } from 'class-transformer';
import { ApprovalStatus } from '../../shared/types';

export enum AmenityEnum {
  BED = 'bed',
  WIFI = 'wifi',
  SMART_TV = 'smart_tv',
  HOUSE_KEEPING = 'house_keeping',
  BACKUP_GENERATOR = 'backup_generator',
  SECURITY = 'security',
  PARKING = 'parking',
  TOWELS_LINEN = 'towels_linen',
  BATH = 'bath',
  TOILETRIES = 'toiletries',
  CEILING_FAN = 'ceiling_fan',
  KING_QUEEN = 'king_queen',
  NETFLIX_DSTV = 'netflix_dstv',
  GAME = 'game',
  FAST_INTERNET = 'fast_internet',
  POOL = 'pool',
  GYM = 'gym',
  BALCONY = 'balcony',
  MICROWAVE = 'microwave',
  REFRIGERATOR = 'refrigerator',
  KITCHEN = 'kitchen',
  AC = 'ac',
}

export enum PricePeriodEnum {
  HOUR = 'HOUR',
  DAY = 'DAY',
  NIGHT = 'NIGHT',
  WEEK = 'WEEK',
  MONTH = 'MONTH',
  YEAR = 'YEAR',
}

export enum StayDurationTypeEnum {
  SHORT_STAY = 'SHORT_STAY',
  LONG_STAY = 'LONG_STAY',
}

@Entity({ name: 'listings' })
export class ListingEntity extends BaseEntity {
  @Column({ name: 'title', type: 'text', default: 'A Cozy Stay' })
  title: string;

  @Column({ name: 'hostId', type: 'integer', nullable: false })
  hostId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'hostId' })
  host: UserEntity;

  @Column({ name: 'stayDurationType', enum: StayDurationTypeEnum })
  stayDurationType: StayDurationTypeEnum;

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
    name: 'inspectionFee',
    type: 'decimal',
    default: null,
    precision: 19,
    scale: 2,
    nullable: true,
  })
  inspectionFee: number;

  @Type(() => Number)
  @Column({
    name: 'securityDeposit',
    type: 'decimal',
    default: 0,
    precision: 19,
    scale: 2,
  })
  securityDeposit: number;

  @Column({
    name: 'bedroomCount',
    type: 'integer',
    nullable: true,
    default: null,
  })
  bedroomCount: number;

  @Column({
    name: 'bathroomCount',
    type: 'integer',
    nullable: true,
    default: null,
  })
  bathroomCount: number;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'address', type: 'varchar', length: 255, nullable: false })
  address: string;

  @Column({
    name: 'formattedAddress',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  formattedAddress: string;

  @Column({ name: 'city', type: 'varchar', length: 100, nullable: true })
  city: string;

  @Column({ name: 'state', type: 'varchar', length: 100, nullable: true })
  state: string;

  @Type(() => Number)
  @Column({
    name: 'latitude',
    type: 'decimal',
    nullable: true,
    precision: 10,
    scale: 8,
  })
  latitude: number;

  @Type(() => Number)
  @Column({
    name: 'longitude',
    type: 'decimal',
    nullable: true,
    precision: 11,
    scale: 8,
  })
  longitude: number;

  @Type(() => Number)
  @Column({
    name: 'price',
    type: 'decimal',
    nullable: false,
    precision: 19,
    scale: 2,
  })
  price: number;

  @Column({ type: 'enum', enum: PricePeriodEnum })
  pricePeriod: PricePeriodEnum;

  @Column({ name: 'occupied', type: 'boolean', default: false })
  occupied: boolean;

  @Column({
    name: 'maxAvailableUnits',
    type: 'integer',
    default: 1,
    nullable: false,
  })
  maxAvailableUnits: number;

  @Column({
    name: 'currentAvailableUnits',
    type: 'integer',
    default: 1,
    nullable: false,
  })
  currentAvailableUnits: number;

  @ManyToMany(() => AmenityEntity, (amenity) => amenity.listings, {
    nullable: true,
    cascade: ['insert', 'update'],
  })
  @JoinTable({
    name: 'listing-amenities', // You can choose a name for the join table
    joinColumn: { name: 'listingId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'amenityId', referencedColumnName: 'id' },
  })
  amenities: AmenityEntity[];

  @Column({ name: 'typeId', type: 'varchar', nullable: true })
  typeId: number;
  @ManyToOne(() => ListingTypeEntity, (user: ListingTypeEntity) => user.listings, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'typeId' })
  type: ListingTypeEntity;

  @OneToMany(() => ImageEntity, (image) => image.listing)
  images: ImageEntity[];

  @OneToMany(() => BookingEntity, (booking) => booking.listing)
  bookings: BookingEntity[];

  @OneToMany(() => RatingEntity, (rating) => rating.listing)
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
