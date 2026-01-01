import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { ConfigModule } from '@nestjs/config';
import { EmailModule } from '../email/email.module';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';
import { UserRepository } from 'src/db/repositories/user.repository';
import { KYC_SERVICE } from './kyc.service';
import { DojahService } from './implementations/dojah.service';

@Module({
  imports: [ConfigModule, HttpModule, EventEmitterModule.forRoot(), EmailModule],
  providers: [
    {
      provide: KYC_SERVICE,
      useClass: DojahService,
    },
    DojahService,
    DefinitionRepository,
    UserRepository,
  ],
  exports: [KYC_SERVICE, DojahService],
})
export class KycModule {}
