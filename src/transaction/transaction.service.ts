import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as moment_timezone from 'moment-timezone';
import { DataSource, FindOptionsWhere, In } from 'typeorm';
import { ConfigService } from '@nestjs/config';

import {
  TransactionChannel,
  TransactionDesignation,
  TransactionEntity,
  TransactionEntry,
  TransactionStatus,
  TransactionType,
} from 'src/db/entities/transaction.entity';
import { PaginatedResponse } from 'src/db/repositories/base.repository';
import { TransactionRepository } from 'src/db/repositories/transaction.repository';
import { UserRepository } from 'src/db/repositories/user.repository';
import { PaginationQuery } from 'src/shared/pagination.dto';
import { UserType } from 'src/user/types';
import { generateReference, toNearest } from 'src/helpers';
import { config as appConfig } from 'src/config/app.config';
import { BookingEntity, BookingType } from 'src/db/entities/booking.entity';
import { UserEntity } from 'src/db/entities/user.entity';
import { PAYMENT_SERVICE, PaymentService } from 'src/payment/payment.service';

const config = appConfig();

@Injectable()
export class TransactionService {
  private readonly internalAccountEmail: string;

  constructor(
    private readonly dataSource: DataSource,
    private readonly transactionRepo: TransactionRepository,
    private readonly userRepo: UserRepository,
    private readonly configService: ConfigService,
    @Inject(PAYMENT_SERVICE)
    private readonly paymentService: PaymentService,
  ) {}

  async calculateWalletBalance(userId: number): Promise<number> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.transactionRepo.calculateWalletBalance(userId);
  }

  async getSellerMonthEarnings(sellerId: number): Promise<number> {
    const seller = await this.userRepo.findOne({ where: { id: sellerId } });
    if (!seller) {
      throw new NotFoundException('Seller not found');
    }
    return await this.transactionRepo.fetchSellerMonthEarnings(seller);
  }

  async getLastPayoutDate(sellerId: number): Promise<string | null> {
    const seller = await this.userRepo.findOne({ where: { id: sellerId } });
    if (!seller) {
      throw new NotFoundException('Seller not found');
    }
    const lastPayoutDate = await this.transactionRepo.find({
      where: {
        userId: seller.id,
        designation: TransactionDesignation.WITHDRAWAL_REQUEST_PAYOUT,
        status: TransactionStatus.SUCCESS,
      },
      order: {
        createdAt: 'DESC',
      },
      take: 1,
    })[0];

    if (!lastPayoutDate) {
      return null;
    }
    return moment_timezone(lastPayoutDate)
      .tz(seller?.timezone ?? 'Africa/Lagos')
      .format('DD-MMM-YYYY h:mm A');
  }

  async getSellerTransactions(
    sellerId: number,
    query: PaginationQuery<FindOptionsWhere<TransactionEntity>>,
  ): Promise<PaginatedResponse<TransactionEntity>> {
    const exists = await this.userRepo.exists({
      where: { id: sellerId, type: UserType.SELLER, deleted: false },
    });
    if (!exists) throw new UnauthorizedException('Account not found');

    const { data, meta } = await this.transactionRepo.fetchWithPagination2({
      query: {
        ...query,
        filters: {
          userId: sellerId,
          type: TransactionType.wallet,
          designation: In([
            TransactionDesignation.SELLER_BOOKING_CREDIT,
            TransactionDesignation.SELLER_RENTAL_CREDIT,
            TransactionDesignation.WITHDRAWAL_REQUEST_PAYOUT,
          ]),
        },
      },
      searchFields: ['reference', 'booking.reference', 'booking.profile.fullName'],
      options: {
        relations: ['booking.profile'],
        select: [
          'id',
          'reference',
          'amount',
          'entry',
          'type',
          'status',
          'designation',
          'createdAt',
          'bookingId',
          'booking.reference',
          'booking.profile.fullName',
        ],
      },
    });
    return { data, meta };
  }

  async createWalletDebit(
    userId: number,
    data: {
      amount: number;
      designation: TransactionDesignation;
      bookingId?: number;
      fees?: number;
      description?: string;
      channel?: TransactionChannel;
      receiptUrl?: string;
    },
  ): Promise<TransactionEntity> {
    const {
      amount,
      designation,
      bookingId,
      fees = 0,
      description,
      channel = TransactionChannel.MICRO_STAY,
      receiptUrl,
    } = data;

    const balance = await this.calculateWalletBalance(userId);
    if (balance < amount) throw new BadRequestException('Insufficient balance');

    const reference = generateReference();
    return await this.transactionRepo.createOne({
      userId,
      amount,
      reference,
      entry: TransactionEntry.DEBIT,
      type: TransactionType.wallet,
      status: TransactionStatus.SUCCESS,
      designation,
      description,
      bookingId,
      balanceBefore: balance,
      balanceAfter: balance - amount,
      fees,
      receiptUrl,
      channel,
    });
  }

  async createBookingPaymentTransaction(input: {
    booking: BookingEntity;
    user: UserEntity;
    amountDue: number;
    reference: string;
    channel: TransactionChannel;
  }) {
    const { booking, user, amountDue, reference, channel } = input;

    await this.transactionRepo.createOne({
      user,
      amount: toNearest(+amountDue),
      type: TransactionType.online,
      entry: TransactionEntry.DEBIT,
      status: TransactionStatus.PENDING,
      bookingId: booking.id,
      reference,
      designation: TransactionDesignation.BOOKING_PAYMENT,
      channel,
    });
  }

  async createSellerBookingCreditTransaction(input: { booking: BookingEntity }) {
    const { booking } = input;

    const hasDeposit = booking.securityDeposit && booking.securityDeposit > 0;

    const amount = hasDeposit ? booking.sellerShare - booking.securityDeposit : booking.sellerShare;

    await this.transactionRepo.createOne({
      userId: booking.hostId,
      amount, // seller share minus security deposit
      type: TransactionType.wallet,
      entry: TransactionEntry.CREDIT,
      status: TransactionStatus.SUCCESS,
      bookingId: booking.id,
      reference: generateReference(),
      designation: TransactionDesignation.SELLER_BOOKING_CREDIT,
      channel: TransactionChannel.MICRO_STAY,
    });

    if (hasDeposit) {
      await this.createInternalDepositTransaction({
        entry: TransactionEntry.CREDIT,
        booking,
      });
    }

    await this.createInternalBookingTransaction({
      entry: TransactionEntry.CREDIT,
      booking,
    });
  }

  async createSecurityDepositTransaction(input: {
    booking: BookingEntity;
    recipient: UserType.SELLER | UserType.BUYER;
  }): Promise<void> {
    const { booking, recipient } = input;

    if (!booking.securityDeposit || booking.securityDeposit <= 0) return;

    const internalDepositTransaction = await this.transactionRepo.fetchOne({
      bookingId: booking.id,
      designation: TransactionDesignation.INTERNAL_DEPOSIT_CREDIT,
      status: TransactionStatus.SUCCESS,
      deleted: false,
    });
    if (!internalDepositTransaction) return;

    const sharePercentage =
      booking.type === BookingType.LISTING
        ? config.purchaseSettings[booking.type][booking.listing.stayDurationType].systemDepositShare
        : config.purchaseSettings[booking.type].systemDepositShare;

    if (!sharePercentage)
      throw new InternalServerErrorException('Deposit share percentage not found');

    const amount =
      recipient === UserType.SELLER
        ? booking.securityDeposit * (1 - sharePercentage)
        : booking.securityDeposit;

    await this.createInternalDepositTransaction({
      entry: TransactionEntry.DEBIT,
      booking,
      amount,
    });

    await this.transactionRepo.createOne({
      userId: recipient === UserType.SELLER ? booking.hostId : booking.buyerId,
      amount,
      type: TransactionType.wallet,
      entry: TransactionEntry.CREDIT,
      status: TransactionStatus.SUCCESS,
      bookingId: booking.id,
      reference: generateReference(),
      designation:
        recipient === UserType.SELLER
          ? TransactionDesignation.SEC_DEPOSIT_REMIT
          : TransactionDesignation.SEC_DEPOSIT_REFUND,
      channel: TransactionChannel.MICRO_STAY,
    });
  }

  private async createInternalDepositTransaction(input: {
    entry: TransactionEntry;
    booking: BookingEntity;
    amount?: number;
  }) {
    const { entry, booking, amount } = input;

    const internalAccountEmail =
      config.internalAccount[this.configService.get<string>('NODE_ENV') as string];

    if (!internalAccountEmail)
      throw new InternalServerErrorException('Internal account not found.');

    const internalAccount = await this.userRepo.findOne({
      where: { email: this.internalAccountEmail, type: UserType.ADMIN, deleted: false },
    });
    if (!internalAccount) throw new InternalServerErrorException('Internal account not found.');

    if (booking.securityDeposit && booking.securityDeposit > 0) {
      await this.transactionRepo.createOne({
        userId: internalAccount.id,
        amount: amount ?? booking.securityDeposit,
        type: TransactionType.wallet,
        entry,
        status: TransactionStatus.SUCCESS,
        bookingId: booking.id,
        reference: generateReference(),
        designation:
          entry === TransactionEntry.CREDIT
            ? TransactionDesignation.INTERNAL_DEPOSIT_CREDIT
            : TransactionDesignation.INTERNAL_DEPOSIT_DEBIT,
        channel: TransactionChannel.MICRO_STAY,
      });
    }
  }

  private async createInternalBookingTransaction(input: {
    entry: TransactionEntry;
    booking: BookingEntity;
  }) {
    const { entry, booking } = input;

    const internalAccountEmail =
      config.internalAccount[this.configService.get<string>('NODE_ENV') as string];

    if (!internalAccountEmail)
      throw new InternalServerErrorException('Internal account not found.');

    const internalAccount = await this.userRepo.findOne({
      where: { email: this.internalAccountEmail, type: UserType.ADMIN, deleted: false },
    });
    if (!internalAccount) throw new InternalServerErrorException('Internal account not found.');

    if (booking.securityDeposit && booking.securityDeposit > 0) {
      await this.transactionRepo.createOne({
        userId: internalAccount.id,
        amount: booking.systemShare,
        type: TransactionType.wallet,
        entry,
        status: TransactionStatus.SUCCESS,
        bookingId: booking.id,
        reference: generateReference(),
        designation:
          entry === TransactionEntry.CREDIT
            ? TransactionDesignation.INTERNAL_BOOKING_CREDIT
            : TransactionDesignation.INTERNAL_BOOKING_DEBIT,
        channel: TransactionChannel.MICRO_STAY,
      });
    }
  }

  async reverseTransaction(transaction: TransactionEntity): Promise<void> {
    if (!transaction) throw new NotFoundException('Transaction not found');

    if (transaction.status === TransactionStatus.REVERSED) return;

    if (transaction.status !== TransactionStatus.SUCCESS)
      throw new BadRequestException('Transaction is not successful');

    if (![TransactionChannel.PAYSTACK].includes(transaction.channel)) return;

    await this.transactionRepo.updateOne(transaction.id, { status: TransactionStatus.REVERSED });

    this.paymentService.reversePayment({ reference: transaction.reference }).catch(console.error);
  }
}
