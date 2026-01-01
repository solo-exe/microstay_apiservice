import { DataSource } from 'typeorm';
import { BadRequestException, Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import {
  TransactionEntity,
  TransactionType,
  TransactionStatus,
  TransactionDesignation,
  TransactionEntry,
} from '../entities/transaction.entity';
import { UserEntity } from '../entities/user.entity';
import { UserType } from 'src/user/types';

@Injectable()
export class TransactionRepository extends BaseRepository<TransactionEntity> {
  constructor(private dataSource: DataSource) {
    super(TransactionEntity, dataSource);
  }

  async fetchWalletTransactions(userId: number) {
    return this.findBy({
      userId,
      type: TransactionType.wallet,
      status: TransactionStatus.SUCCESS,
    });
  }

  async fetchSellerMonthEarnings(seller: UserEntity): Promise<number> {
    if (seller.type !== UserType.SELLER) {
      throw new BadRequestException('User not found');
    }

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const result = await this.createQueryBuilder('transaction')
      .select('SUM(transaction.amount) as totalEarnings')
      .where('transaction.userId = :userId', { userId: seller.id })
      .andWhere('transaction.entry = :entry', { entry: TransactionEntry.CREDIT })
      .andWhere('transaction.type = :type', { type: TransactionType.wallet })
      .andWhere('transaction.status = :status', { status: TransactionStatus.SUCCESS })
      .andWhere('transaction.designation IN (:...designations)', {
        designations: [
          TransactionDesignation.SELLER_BOOKING_CREDIT,
          TransactionDesignation.SELLER_RENTAL_CREDIT,
        ],
      })
      .andWhere('transaction.deleted = :deleted', { deleted: false })
      .andWhere('transaction.createdAt >= :startOfMonth', { startOfMonth })
      .getRawOne();

    return parseFloat(result?.totalEarnings || '0');
  }

  async calculateWalletBalance(userId: number): Promise<number> {
    const result = await this.createQueryBuilder('transaction')
      .select(
        'SUM(CASE WHEN transaction.entry = :credit THEN transaction.amount ELSE -transaction.amount END) as balance',
      )
      .where('transaction.userId = :userId', { userId })
      .andWhere('transaction.type = :type', { type: TransactionType.wallet })
      .andWhere('transaction.status = :status', { status: TransactionStatus.SUCCESS })
      .setParameters({
        credit: TransactionEntry.CREDIT,
      })
      .andWhere('transaction.deleted = :deleted', { deleted: false })
      .getRawOne();

    return parseFloat(result?.balance || '0');
  }

  async sumTotalRevenue(): Promise<number> {
    const row = await this.createQueryBuilder('transaction')
      .select('COALESCE(SUM(transaction.amount), 0)', 'total')
      .where('transaction.designation = :designation', {
        designation: TransactionDesignation.BOOKING_PAYMENT,
      })
      .andWhere('transaction.status = :status', { status: TransactionStatus.SUCCESS })
      .andWhere('transaction.deleted = :deleted', { deleted: false })
      .getRawOne<{ total: string }>();

    return parseFloat(row?.total || '0');
  }

  async sumTotalSellerPayout(): Promise<number> {
    const row = await this.createQueryBuilder('transaction')
      .select('COALESCE(SUM(transaction.amount), 0)', 'total')
      .where('transaction.designation = :designation', {
        designation: TransactionDesignation.WITHDRAWAL_REQUEST_PAYOUT,
      })
      .andWhere('transaction.status = :status', { status: TransactionStatus.SUCCESS })
      .andWhere('transaction.deleted = :deleted', { deleted: false })
      .getRawOne<{ total: string }>();

    return parseFloat(row?.total || '0');
  }

  async dailyRevenue(from: Date, to: Date): Promise<Array<{ date: string; value: number }>> {
    const rows = await this.createQueryBuilder('transaction')
      .select("TO_CHAR(DATE_TRUNC('day', transaction.createdAt), 'YYYY-MM-DD')", 'date')
      .addSelect('COALESCE(SUM(transaction.amount), 0)', 'value')
      .where('transaction.designation = :designation', {
        designation: TransactionDesignation.BOOKING_PAYMENT,
      })
      .andWhere('transaction.status = :status', { status: TransactionStatus.SUCCESS })
      .andWhere('transaction.createdAt BETWEEN :from AND :to', { from, to })
      .groupBy("DATE_TRUNC('day', transaction.createdAt)")
      .orderBy("DATE_TRUNC('day', transaction.createdAt)", 'ASC')
      .andWhere('transaction.deleted = :deleted', { deleted: false })
      .getRawMany<{ date: string; value: string }>();

    return rows.map((r) => ({ date: r.date, value: parseFloat(r.value || '0') }));
  }
}
