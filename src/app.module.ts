import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { getTypeOrmConfig } from './db/config';
import { validateAppConfig } from './config/env.config';
import { EmailModule } from './email/email.module';
import { DeviceModule } from './device/device.module';
import { AuditModule } from './audit/audit.module';
import { AuditInterceptor } from './audit/audit.interceptor';
import { ErrorLoggingInterceptor } from './audit/error-logging.interceptor';
import { ListingModule } from './listing/listing.module';
import { ChatModule } from './chat/chat.module';
import { SharedModule } from './shared/shared.module';
import { MetaModule } from './meta/meta.module';
import { BookingModule } from './booking/booking.module';
import { PaymentModule } from './payment/payment.module';
import { AgentModule } from './agent/agent.module';
import { TransactionModule } from './transaction/transaction.module';
import { EventModule } from './event/event.module';
import { VehicleModule } from './vehicle/vehicle.module';
import { AdminModule } from './admin/admin.module';
import { KycModule } from './kyc/kyc.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: validateAppConfig(),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => getTypeOrmConfig(configService),
      inject: [ConfigService],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60,
        limit: 100,
      },
    ]),
    AuthModule,
    UserModule,
    EmailModule,
    DeviceModule,
    AuditModule,
    ListingModule,
    ChatModule,
    SharedModule,
    MetaModule,
    BookingModule,
    PaymentModule,
    AgentModule,
    TransactionModule,
    EventModule,
    VehicleModule,
    AdminModule,
    KycModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ErrorLoggingInterceptor,
    },
  ],
})
export class AppModule {}
