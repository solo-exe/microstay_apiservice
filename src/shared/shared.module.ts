import { Module } from '@nestjs/common';
import { UserTypeGuard } from './guards/roles.guard';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UploadEntity } from 'src/db/entities/upload.entity';
import { UPLOAD_SERVICE } from './upload/upload.interface';
import { GEOCODING_SERVICE } from './geocoding/geocoding.service';
import { CloudinaryUploadService } from './upload/cloudinary.upload.service';
import { UploadRepository } from 'src/db/repositories/upload.repository';
import { OpenStreetMapService } from './geocoding/implementations/open-street-map.service';
import { GoogleMapsService } from './geocoding/implementations/google-map.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [TypeOrmModule.forFeature([UploadEntity]), ConfigModule, HttpModule],
  providers: [
    UploadRepository,
    UserTypeGuard,
    OpenStreetMapService,
    GoogleMapsService,
    {
      provide: UPLOAD_SERVICE,
      useClass: CloudinaryUploadService,
    },
    {
      provide: GEOCODING_SERVICE,
      inject: [ConfigService, OpenStreetMapService, GoogleMapsService],
      useFactory: (
        configService: ConfigService,
        osmService: OpenStreetMapService,
        googleService: GoogleMapsService,
      ) => {
        const provider = configService.get<string>('GEOCODING_PROVIDER');
        switch (provider?.toUpperCase()) {
          case 'GOOGLE_MAPS':
            return googleService;
          case 'OPEN_STREET_MAP':
          default:
            return osmService;
        }
      },
    },
  ],
  exports: [UserTypeGuard, UPLOAD_SERVICE, GEOCODING_SERVICE],
})
export class SharedModule {}
