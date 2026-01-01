import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { BankAccountEntity } from '../entities/bank-accounts.entity';

@Injectable()
export class BankAccountRepository extends BaseRepository<BankAccountEntity> {
  constructor(dataSource: DataSource) {
    super(BankAccountEntity, dataSource);
  }
}
