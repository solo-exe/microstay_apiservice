import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';

import { BaseEntity } from './base';
import { UserEntity } from './user.entity';
import { ListingEntity, PricePeriodEnum } from './listing.entity';
import { TransactionEntity } from './transaction.entity';
import { BookingProfileEntity } from './booking-profile.entity';
import { Type } from 'class-transformer';
import { EventEntity } from './event.entity';
import { VehicleEntity } from './vehicle.entity';
import { DisputeEntity } from './dispute.entity';

export enum BookingStatus {
  PENDING = 'pending',
  CANCELLED = 'cancelled',
  CONFIRMED = 'confirmed',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
  ACCEPTED = 'accepted',
}

export enum BookingType {
  EVENT = 'event',
  LISTING = 'listing',
  VEHICLE = 'vehicle',
}

export enum DepositStatus {
  PENDING = 'PENDING',
  REFUNDED = 'REFUNDED',
  REMITTED = 'REMITTED',
}

@Entity({ name: 'bookings' })
export class BookingEntity extends BaseEntity {
  @Column({ name: 'reference', type: 'varchar', nullable: false })
  reference: string;

  @Column({ name: 'type', type: 'enum', enum: BookingType, nullable: false })
  type: BookingType;

  @Column({ name: 'checkInCode', type: 'varchar', nullable: true, default: null })
  checkInCode: string;

  @Column({ name: 'listingId', type: 'integer', nullable: true })
  listingId: number;
  @ManyToOne(() => ListingEntity)
  @JoinColumn({ name: 'listingId' })
  listing: ListingEntity;

  @Column({ name: 'eventId', type: 'integer', nullable: true })
  eventId: number;
  @ManyToOne(() => EventEntity)
  @JoinColumn({ name: 'eventId' })
  event: EventEntity;

  @Column({ name: 'vehicleId', type: 'integer', nullable: true })
  vehicleId: number;
  @ManyToOne(() => VehicleEntity)
  @JoinColumn({ name: 'vehicleId' })
  vehicle: VehicleEntity;

  @Column({ name: 'hostId', type: 'integer', nullable: true })
  hostId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'hostId' })
  host: UserEntity;

  @Column({ name: 'buyerId', type: 'integer', nullable: false })
  buyerId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'buyerId' })
  buyer: UserEntity;

  @Column({
    name: 'status',
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
    nullable: false,
  })
  status: BookingStatus;

  @Type(() => Number)
  @Column({ name: 'periodUnits', type: 'integer', nullable: true, default: null })
  periodUnits: number;

  @Column({
    name: 'purchasePeriod',
    type: 'enum',
    nullable: true,
    enum: PricePeriodEnum,
    enumName: 'listings_priceperiod_enum',
  })
  purchasePeriod: PricePeriodEnum;

  @Type(() => Number)
  @Column({ name: 'units', type: 'integer', nullable: false, default: 1 })
  units: number;

  @Type(() => Number)
  @Column({
    name: 'securityDeposit',
    type: 'decimal',
    default: 0,
    precision: 19,
    scale: 2,
    nullable: false,
  })
  securityDeposit: number;

  @Type(() => Number)
  @Column({
    name: 'basePrice',
    type: 'decimal',
    default: 0,
    precision: 19,
    scale: 2,
    nullable: false,
  })
  basePrice: number;

  @Type(() => Number)
  @Column({
    name: 'amountDue',
    type: 'decimal',
    default: null,
    precision: 19,
    scale: 2,
    nullable: true,
  })
  amountDue: number;

  @Type(() => Number)
  @Column({
    name: 'amountPaid',
    type: 'decimal',
    default: null,
    precision: 19,
    scale: 2,
    nullable: true,
  })
  amountPaid: number;

  @Type(() => Number)
  @Column({
    name: 'systemShare',
    type: 'decimal',
    default: null,
    precision: 19,
    scale: 2,
    nullable: true,
  })
  systemShare: number;

  @Type(() => Number)
  @Column({
    name: 'sellerShare',
    type: 'decimal',
    default: null,
    precision: 19,
    scale: 2,
    nullable: true,
  })
  sellerShare: number;

  @Column({
    name: 'startDateTime',
    type: 'timestamp',
  })
  startDateTime: Date;

  @Column({
    name: 'endDateTime',
    type: 'timestamp',
    nullable: true,
  })
  endDateTime: Date;

  @Column({ name: 'pickUpLocation', type: 'text', nullable: true, default: null })
  pickUpLocation: string;

  @Column({ name: 'dropOffLocation', type: 'text', nullable: true, default: null })
  dropOffLocation: string;

  @Column({
    name: 'confirmationDate',
    default: null,
    type: 'timestamp',
    nullable: true,
  })
  confirmationDate: Date;

  @Column({
    name: 'acceptanceDate',
    default: null,
    type: 'timestamp',
    nullable: true,
  })
  acceptanceDate: Date;

  @Column({
    name: 'rejectionDate',
    default: null,
    type: 'timestamp',
    nullable: true,
  })
  rejectionDate: Date;

  @Column({
    name: 'cancellationDate',
    default: null,
    type: 'timestamp',
    nullable: true,
  })
  cancellationDate: Date;

  @OneToMany(() => DisputeEntity, (dispute) => dispute.booking)
  disputes: DisputeEntity[];

  @Column({
    name: 'rejectionReason',
    type: 'text',
    nullable: true,
  })
  rejectionReason: string;

  @OneToMany(() => TransactionEntity, (transaction) => transaction.user)
  transactions: TransactionEntity[];

  @OneToOne(() => BookingProfileEntity, (profile: BookingProfileEntity) => profile.booking)
  profile: BookingProfileEntity;

  @Column({
    name: 'depositStatus',
    type: 'enum',
    enum: DepositStatus,
    default: null,
    nullable: true,
  })
  depositStatus: DepositStatus;

  @Column({
    name: 'autoAccepted',
    type: 'boolean',
    default: false,
  })
  autoAccepted: boolean;
}
