import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListingService } from './listing.service';
import { ListingController } from './listing.controller';
import { ListingEntity } from '../db/entities/listing.entity';
import { AmenityEntity } from '../db/entities/amenity.entity';
import { UserEntity } from '../db/entities/user.entity';
import { UserRepository } from '../db/repositories/user.repository';
import { UserModule } from '../user/user.module';
import { ListingRepository } from 'src/db/repositories/listing.repository';
import { AmenityRepository } from 'src/db/repositories/amentity.repository';
import { ListingTypeEntity } from 'src/db/entities/listing-type.entity';
import { ImageEntity } from 'src/db/entities/image.entity';
import { ListingTypeRepository } from 'src/db/repositories/listing-type.repository';
import { ImageRepository } from 'src/db/repositories/image.repository';
import { BookingRepository } from 'src/db/repositories/booking.repository';
import { MetaModule } from 'src/meta/meta.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ListingEntity,
      AmenityEntity,
      UserEntity,
      ListingTypeEntity,
      ImageEntity,
    ]),
    UserModule,
    MetaModule,
  ],
  controllers: [ListingController],
  providers: [
    ListingService,
    ListingRepository,
    UserRepository,
    AmenityRepository,
    ListingTypeRepository,
    ImageRepository,
    BookingRepository,
  ],
  exports: [ListingService],
})
export class ListingModule {}
