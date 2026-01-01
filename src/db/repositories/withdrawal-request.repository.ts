import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import {
  WithdrawalRequestEntity,
  WithdrawalRequestStatus,
} from '../entities/withdrawal-request.entity';

@Injectable()
export class WithdrawalRequestRepository extends BaseRepository<WithdrawalRequestEntity> {
  constructor(private dataSource: DataSource) {
    super(WithdrawalRequestEntity, dataSource);
  }

  async sumPendingRequestsAmount(userId: number): Promise<number> {
    const result = await this.createQueryBuilder('withdrawalRequest')
      .select('SUM(withdrawalRequest.amount)')
      .where('withdrawalRequest.userId = :userId', { userId })
      .andWhere('withdrawalRequest.status = :status', { status: WithdrawalRequestStatus.PENDING })
      .andWhere('withdrawalRequest.deleted = :deleted', { deleted: false })
      .getRawOne();

    return parseFloat(result?.sum || '0');
  }
}
