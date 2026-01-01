import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TransactionService } from './transaction.service';
import { TransactionRepository } from 'src/db/repositories/transaction.repository';
import { TransactionEntity } from 'src/db/entities/transaction.entity';
import { UserEntity } from 'src/db/entities/user.entity';
import { UserRepository } from 'src/db/repositories/user.repository';
import { PaymentModule } from 'src/payment/payment.module';

@Module({
  imports: [TypeOrmModule.forFeature([TransactionEntity, UserEntity]), PaymentModule],
  providers: [TransactionService, TransactionRepository, UserRepository],
  exports: [TransactionService],
})
export class TransactionModule {}
