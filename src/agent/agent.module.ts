import { Module } from '@nestjs/common';

import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { BookingRepository } from 'src/db/repositories/booking.repository';
import { AgentProfileRepository } from 'src/db/repositories/agent-profile.repository';
import { CompanyDataRepository } from 'src/db/repositories/company-data.repository';
import { VehicleRepository } from 'src/db/repositories/vehicle.repository';
import { TransactionModule } from 'src/transaction/transaction.module';
import { ChatRoomRepository } from 'src/db/repositories/chat-room.repository';
import { KycModule } from 'src/kyc/kyc.module';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';
import { DocumentRepository } from 'src/db/repositories/document.repository';
import { UserRepository } from 'src/db/repositories/user.repository';
import { WithdrawalRequestRepository } from 'src/db/repositories/withdrawal-request.repository';
import { ListingModule } from 'src/listing/listing.module';
import { EventModule } from '../event/event.module';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [TransactionModule, KycModule, ListingModule, EventModule, EmailModule],
  controllers: [AgentController],
  providers: [
    AgentService,
    BookingRepository,
    ChatRoomRepository,
    AgentProfileRepository,
    CompanyDataRepository,
    VehicleRepository,
    DefinitionRepository,
    DocumentRepository,
    UserRepository,
    WithdrawalRequestRepository,
  ],
  exports: [AgentService],
})
export class AgentModule {}
