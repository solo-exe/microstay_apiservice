import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';
import { Type } from 'class-transformer';

import { UserEntity } from './user.entity';
import { BaseEntity } from './base';
import { BookingEntity } from './booking.entity';

export enum TransactionStatus {
  SUCCESS = 'success',
  PENDING = 'pending',
  REVERSED = 'reversed',
  INVALID = 'invalid',
  ABANDONED = 'abandoned',
  FAILED = 'failed',
}

export enum TransactionDesignation {
  SELLER_BOOKING_CREDIT = 'seller_booking_credit',
  SELLER_RENTAL_CREDIT = 'seller_rental_credit',
  BOOKING_PAYMENT = 'booking_payment',
  WITHDRAWAL_REQUEST_PAYOUT = 'withdrawal_request_payout',

  BOOKING_CANCELLATION_REFUND = 'cancellation_refund',
  CANCELLATION_FEE_REMIT = 'cancellation_fee_credit',

  SEC_DEPOSIT_REMIT = 'security_deposit_remit',
  SEC_DEPOSIT_REFUND = 'security_deposit_refund',

  INTERNAL_CANCELLATION_CREDIT = 'internal_cancellation_credit',
  INTERNAL_DEPOSIT_CREDIT = 'internal_deposit_credit',
  INTERNAL_DEPOSIT_DEBIT = 'internal_deposit_debit',
  INTERNAL_BOOKING_CREDIT = 'internal_booking_credit',
  INTERNAL_BOOKING_DEBIT = 'internal_booking_debit',
}

export enum TransactionType {
  wallet = 'wallet',
  online = 'online',
  cash = 'cash',
  card = 'card',
}

export enum TransactionEntry {
  CREDIT = 'credit',
  DEBIT = 'debit',
}

export enum TransactionChannel {
  PAYSTACK = 'PAYSTACK',
  MICRO_STAY = 'MICRO_STAY',
}

@Entity({ name: 'transactions' })
export class TransactionEntity extends BaseEntity {
  @Column({ name: 'reference', type: 'varchar', nullable: false })
  reference: string;

  @Column({ name: 'userId', type: 'integer', nullable: false })
  userId: number;
  @ManyToOne(() => UserEntity, (user) => user.transactions)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Type(() => Number)
  @Column({
    name: 'amount',
    type: 'decimal',
    nullable: false,
    precision: 10,
    scale: 2,
  })
  amount: number;

  @Type(() => Number)
  @Column({
    name: 'fees',
    type: 'decimal',
    nullable: false,
    default: 0.0,
    precision: 6,
    scale: 2,
  })
  fees: number;

  @Column({
    name: 'entry',
    type: 'enum',
    enum: TransactionEntry,
    nullable: false,
  })
  entry: TransactionEntry;

  @Column({
    name: 'type',
    type: 'enum',
    enum: TransactionType,
    nullable: false,
  })
  type: TransactionType;

  @Column({
    name: 'source_id',
    type: 'varchar',
    nullable: true,
    default: null,
  })
  sourceId: string;

  @Column({
    name: 'status',
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.PENDING,
    nullable: false,
  })
  status: TransactionStatus;

  @Column({
    name: 'designation',
    type: 'enum',
    enum: TransactionDesignation,
    nullable: false,
  })
  designation: TransactionDesignation;

  @Type(() => Number)
  @Column({
    name: 'balance_before',
    type: 'decimal',
    default: null,
    precision: 19,
    scale: 2,
    nullable: true,
  })
  balanceBefore: number;

  @Type(() => Number)
  @Column({
    name: 'balance_after',
    type: 'decimal',
    default: null,
    precision: 19,
    scale: 2,
    nullable: true,
  })
  balanceAfter: number;

  @Column({
    name: 'receipt_url',
    type: 'varchar',
    nullable: true,
    default: null,
  })
  receiptUrl: string;

  @Column({
    name: 'description',
    type: 'varchar',
    default: null,
    nullable: true,
  })
  description: string;

  @Column({ name: 'meta', type: 'json', nullable: true })
  meta: string;

  @Column({
    name: 'channel',
    type: 'enum',
    enum: TransactionChannel,
    nullable: false,
  })
  channel: TransactionChannel;

  @Column({
    name: 'bookingId',
    type: 'integer',
    nullable: true,
    default: null,
  })
  bookingId: number;
  @ManyToOne(() => BookingEntity, (booking) => booking.transactions)
  @JoinColumn({ name: 'bookingId' })
  booking: BookingEntity;
}
