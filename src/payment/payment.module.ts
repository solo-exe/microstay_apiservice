import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { PAYMENT_SERVICE } from './payment.service';
import { PaystackService } from './implementations/paystack.service';
import { PaymentController } from './payment.controller';
import { ConfigModule } from '@nestjs/config';
import { TransactionRepository } from '../db/repositories/transaction.repository';
import { EmailModule } from '../email/email.module';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';
import { BankAccountRepository } from 'src/db/repositories/bank-account.repository';
import { UserRepository } from 'src/db/repositories/user.repository';

@Module({
  imports: [ConfigModule, HttpModule, EventEmitterModule.forRoot(), EmailModule],
  controllers: [PaymentController],
  providers: [
    {
      provide: PAYMENT_SERVICE,
      useClass: PaystackService,
    },
    PaystackService,
    TransactionRepository,
    BankAccountRepository,
    DefinitionRepository,
    UserRepository,
  ],
  exports: [PAYMENT_SERVICE, PaystackService],
})
export class PaymentModule {}
