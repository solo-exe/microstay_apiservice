import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MetaController } from './meta.controller';
import { SharedModule } from 'src/shared/shared.module';
import { MetaService } from './meta.service';
import { PreUserEntity } from 'src/db/entities/pre-user.entity';
import { PreUserRepository } from 'src/db/repositories/pre-user.repository';
import { UploadEntity } from 'src/db/entities/upload.entity';
import { UploadRepository } from 'src/db/repositories/upload.repository';
import { EmailService } from 'src/email/email.service';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';
import { DefinitionEntity } from 'src/db/entities/definition.entity';
import { PaymentModule } from 'src/payment/payment.module';

@Module({
  controllers: [MetaController],
  imports: [
    TypeOrmModule.forFeature([PreUserEntity, UploadEntity, DefinitionEntity]),
    SharedModule,
    PaymentModule,
  ],
  providers: [MetaService, PreUserRepository, UploadRepository, DefinitionRepository, EmailService],
  exports: [MetaService],
})
export class MetaModule {}
