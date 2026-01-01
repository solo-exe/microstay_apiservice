import { Module, forwardRef } from '@nestjs/common';

import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { UserRepository } from 'src/db/repositories/user.repository';
import { AgentProfileRepository } from 'src/db/repositories/agent-profile.repository';
import { VehicleRepository } from 'src/db/repositories/vehicle.repository';
import { EmailModule } from 'src/email/email.module';
import { SharedModule } from 'src/shared/shared.module';
import { AuthModule } from 'src/auth/auth.module';
import { DeviceModule } from 'src/device/device.module';
import { BookingRepository } from 'src/db/repositories/booking.repository';
import { TransactionRepository } from 'src/db/repositories/transaction.repository';
import { TransactionModule } from 'src/transaction/transaction.module';
import { WithdrawalRequestRepository } from 'src/db/repositories/withdrawal-request.repository';
import { ListingModule } from 'src/listing/listing.module';
import { ListingRepository } from 'src/db/repositories/listing.repository';
import { EventModule } from 'src/event/event.module';
import { EventRepository } from 'src/db/repositories/event.repository';
import { PaymentModule } from 'src/payment/payment.module';
import { MetaModule } from 'src/meta/meta.module';
import { BankAccountRepository } from 'src/db/repositories/bank-account.repository';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';

@Module({
  controllers: [AdminController],
  imports: [
    EmailModule,
    SharedModule,
    forwardRef(() => AuthModule),
    DeviceModule,
    TransactionModule,
    ListingModule,
    EventModule,
    PaymentModule,
    MetaModule,
  ],
  providers: [
    AdminService,
    UserRepository,
    AgentProfileRepository,
    VehicleRepository,
    BookingRepository,
    TransactionRepository,
    WithdrawalRequestRepository,
    ListingRepository,
    EventRepository,
    BankAccountRepository,
    DefinitionRepository,
  ],
  exports: [AdminService],
})
export class AdminModule {}
