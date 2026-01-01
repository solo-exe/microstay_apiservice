import { Column, Entity, JoinColumn, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';

import { BaseEntity } from './base';
import { UserEntity } from './user.entity';
import { AmenityEntity } from './amenity.entity'; // Added import
import { BookingEntity } from './booking.entity';
import { RatingEntity } from './rating.entity';
import { Type } from 'class-transformer';
import { ImageEntity } from './image.entity';
import { VehicleTypeEntity } from './vehicle-type.entity';
import { PricePeriodEnum } from './listing.entity';
import { DocumentEntity } from './document.entity';
import { ApprovalStatus } from 'src/shared/types';

export enum TransmissionEnum {
  MANUAL = 'manual',
  AUTOMATIC = 'automatic',
}

export enum FuelTypeEnum {
  PETROL = 'petrol',
  DIESEL = 'diesel',
  ELECTRIC = 'electric',
  HYBRID = 'hybrid',
}

@Entity({ name: 'vehicles' })
export class VehicleEntity extends BaseEntity {
  @Column({ name: 'hostId', type: 'integer', nullable: false })
  hostId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'hostId' })
  host: UserEntity;

  @OneToMany(() => DocumentEntity, (document) => document.vehicle)
  documents: DocumentEntity[];

  @Column({ name: 'reviewerId', type: 'integer', nullable: true })
  reviewerId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'reviewerId' })
  reviewer: UserEntity;

  @Column({ name: 'reviewComment', type: 'text', nullable: true })
  reviewComment: string;

  @Column({ name: 'plateNumber', type: 'varchar', length: 255, nullable: false })
  plateNumber: string;

  @Column({ name: 'available', type: 'boolean', default: false })
  available: boolean;

  @Column({ name: 'colourName', type: 'varchar', length: 20, nullable: false })
  colourName: string;

  @Column({ name: 'colourHex', type: 'varchar', length: 7, nullable: true, default: null })
  colourHex: string;

  @Column({ name: 'brand', type: 'varchar', length: 255, nullable: false })
  brand: string;

  @Column({ name: 'model', type: 'varchar', length: 255, nullable: false })
  model: string;

  @Column({ type: 'integer', nullable: true })
  year: number;

  @Column({
    name: 'approvalStatus',
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.PENDING,
  })
  approvalStatus: ApprovalStatus;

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

  @Column({ name: 'city', type: 'varchar', length: 100, nullable: true })
  city: string;

  @Column({ name: 'state', type: 'varchar', length: 100, nullable: true })
  state: string;

  @Type(() => Number)
  @Column({ name: 'price', type: 'decimal', nullable: false, precision: 19, scale: 2 })
  price: number;

  @Column({ type: 'enum', enum: PricePeriodEnum, enumName: 'listings_priceperiod_enum' })
  pricePeriod: PricePeriodEnum;

  @Column({ name: 'maxAvailableUnits', type: 'integer', default: 1, nullable: false })
  maxAvailableUnits: number;

  @Column({ name: 'currentAvailableUnits', type: 'integer', default: 1, nullable: false })
  currentAvailableUnits: number;

  @ManyToMany(() => AmenityEntity, (amenity) => amenity.vehicles, {
    nullable: true,
    cascade: ['insert', 'update'],
  })
  @JoinTable({
    name: 'vehicle-amenities',
    joinColumn: { name: 'vehicleId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'amenityId', referencedColumnName: 'id' },
  })
  amenities: AmenityEntity[];

  @Column({ name: 'typeId', type: 'integer', nullable: true })
  typeId: number;
  @ManyToOne(() => VehicleTypeEntity, (type: VehicleTypeEntity) => type.vehicles, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'typeId' })
  type: VehicleTypeEntity;

  @OneToMany(() => ImageEntity, (image) => image.vehicle)
  images: ImageEntity[];

  @OneToMany(() => BookingEntity, (booking) => booking.vehicle)
  bookings: BookingEntity[];

  @OneToMany(() => RatingEntity, (rating) => rating.vehicle)
  reviews: RatingEntity[];

  @Column({ name: 'transmission', type: 'enum', enum: TransmissionEnum, nullable: false })
  transmission: TransmissionEnum;

  @Column({ name: 'fuelType', type: 'enum', enum: FuelTypeEnum, nullable: false })
  fuelType: FuelTypeEnum;

  @Column({
    name: 'averageRating',
    type: 'decimal',
    precision: 3,
    scale: 2,
    default: 0.0,
  })
  averageRating: number;
}
