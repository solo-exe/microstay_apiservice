import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { VehicleController } from './vehicle.controller';
import { VehicleService } from './vehicle.service';
import { VehicleEntity } from '../db/entities/vehicle.entity';
import { VehicleTypeEntity } from '../db/entities/vehicle-type.entity';
import { AgentProfileEntity } from '../db/entities/agent-profile.entity';
import { VehicleRepository } from '../db/repositories/vehicle.repository';
import { VehicleTypeRepository } from '../db/repositories/vehicle-type.repository';
import { AgentProfileRepository } from '../db/repositories/agent-profile.repository';
import { AmenityRepository } from '../db/repositories/amentity.repository';
import { ImageRepository } from '../db/repositories/image.repository';
import { BookingRepository } from '../db/repositories/booking.repository';
import { UserRepository } from '../db/repositories/user.repository';
import { MetaModule } from '../meta/meta.module';
import { EmailModule } from 'src/email/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([VehicleEntity, VehicleTypeEntity, AgentProfileEntity]),
    MetaModule,
    EmailModule,
  ],
  controllers: [VehicleController],
  providers: [
    VehicleService,
    VehicleRepository,
    VehicleTypeRepository,
    AgentProfileRepository,
    AmenityRepository,
    ImageRepository,
    BookingRepository,
    UserRepository,
  ],
  exports: [VehicleService],
})
export class VehicleModule {}
