import { Column, Entity, OneToOne, JoinColumn } from 'typeorm';

import { BookingEntity } from './booking.entity';
import { BaseEntity } from './base';

@Entity({ name: 'booking-profiles' })
export class BookingProfileEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 100, nullable: false })
  fullName: string;

  @Column({ name: 'email', type: 'varchar', length: 100, nullable: false })
  email: string;

  @Column({ name: 'phoneNumber', type: 'varchar', length: 100, nullable: false })
  phoneNumber: string;

  @Column({ name: 'bookingId', type: 'integer', nullable: true })
  bookingId: number;
  @OneToOne(() => BookingEntity, (booking) => booking.profile)
  @JoinColumn({ name: 'bookingId' })
  booking?: BookingEntity;

  @Column({ name: 'guestCount', type: 'integer', nullable: false, default: null })
  guestCount: number;

  @Column({ name: 'specialRequest', type: 'text', nullable: true })
  specialRequest: string;
}
