import { Column, Entity, ManyToOne, JoinColumn, OneToMany } from 'typeorm';

import { BookingEntity } from './booking.entity';
import { BaseEntity } from './base';
import { ImageEntity } from './image.entity';
import { UserEntity } from './user.entity';

export enum DisputeStatus {
  PENDING = 'pending',
  IN_REVIEW = 'in_review',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

export enum CreatorType {
  BUYER = 'buyer',
  SELLER = 'seller',
}

@Entity({ name: 'disputes' })
export class DisputeEntity extends BaseEntity {
  @Column({ name: 'creatorId', type: 'integer', nullable: true })
  creatorId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'creatorId' })
  createdBy: UserEntity;

  @Column({
    name: 'status',
    type: 'enum',
    enum: DisputeStatus,
    nullable: false,
    default: DisputeStatus.PENDING,
  })
  status: DisputeStatus;

  @Column({ name: 'reason', type: 'text', nullable: false })
  reason: string;

  @Column({ name: 'bookingId', type: 'integer', nullable: true })
  bookingId: number;
  @ManyToOne(() => BookingEntity)
  @JoinColumn({ name: 'bookingId' })
  booking: BookingEntity;

  @Column({ name: 'reviewerId', type: 'integer', nullable: true, default: null })
  reviewerId: number;
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'reviewerId' })
  reviewer: UserEntity;

  @OneToMany(() => ImageEntity, (image) => image.dispute)
  images: ImageEntity[];
}
