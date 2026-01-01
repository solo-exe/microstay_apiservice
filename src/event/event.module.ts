import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EventController } from './event.controller';
import { EventService } from './event.service';
import { EventEntity } from '../db/entities/event.entity';
import { EventTypeEntity } from '../db/entities/event-type.entity';
import { EventRepository } from '../db/repositories/event.repository';
import { EventTypeRepository } from '../db/repositories/event-type.repository';
import { AmenityRepository } from '../db/repositories/amentity.repository';
import { ImageRepository } from '../db/repositories/image.repository';
import { BookingRepository } from '../db/repositories/booking.repository';
import { UserRepository } from '../db/repositories/user.repository';
import { MetaModule } from '../meta/meta.module';

@Module({
  imports: [TypeOrmModule.forFeature([EventEntity, EventTypeEntity]), MetaModule],
  controllers: [EventController],
  providers: [
    EventService,
    EventRepository,
    EventTypeRepository,
    AmenityRepository,
    ImageRepository,
    BookingRepository,
    UserRepository,
  ],
  exports: [EventService],
})
export class EventModule {}
