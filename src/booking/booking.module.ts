import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';

import { BookingService } from './booking.service';
import { BookingController } from './booking.controller';
import { BookingSchedulerService } from './booking-scheduler.service';
import { BookingEntity } from 'src/db/entities/booking.entity';
import { BookingRepository } from 'src/db/repositories/booking.repository';
import { ListingEntity } from 'src/db/entities/listing.entity';
import { ListingRepository } from 'src/db/repositories/listing.repository';
import { TransactionEntity } from 'src/db/entities/transaction.entity';
import { TransactionRepository } from 'src/db/repositories/transaction.repository';
import { PaymentModule } from 'src/payment/payment.module';
import { ListingModule } from 'src/listing/listing.module';
import { EmailModule } from 'src/email/email.module';
import { BookingProfileEntity } from 'src/db/entities/booking-profile.entity';
import { BookingProfileRepository } from 'src/db/repositories/booking-profile.repository';
import { VehicleEntity } from 'src/db/entities/vehicle.entity';
import { VehicleRepository } from 'src/db/repositories/vehicle.repository';
import { EventEntity } from 'src/db/entities/event.entity';
import { EventRepository } from 'src/db/repositories/event.repository';
import { ListingBookingProvider } from './providers/listing-booking.provider';
import { VehicleBookingProvider } from './providers/vehicle-booking.provider';
import { EventBookingProvider } from './providers/event-booking.provider';
import { TransactionModule } from 'src/transaction/transaction.module';
import { UserRepository } from 'src/db/repositories/user.repository';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      BookingEntity,
      BookingProfileEntity,
      ListingEntity,
      TransactionEntity,
      VehicleEntity,
      EventEntity,
    ]),
    PaymentModule,
    ListingModule,
    EmailModule,
    TransactionModule,
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
  ],
  controllers: [BookingController],
  providers: [
    BookingService,
    BookingSchedulerService,
    ListingBookingProvider,
    VehicleBookingProvider,
    EventBookingProvider,
    BookingRepository,
    BookingProfileRepository,
    ListingRepository,
    TransactionRepository,
    VehicleRepository,
    EventRepository,
    UserRepository,
  ],
  exports: [BookingService],
})
export class BookingModule {}
