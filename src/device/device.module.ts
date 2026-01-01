import { Module } from '@nestjs/common';
import { DeviceService } from './device.service';
import { DeviceController } from './device.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeviceEntity } from 'src/db/entities/device.entity';

@Module({
  controllers: [DeviceController],
  providers: [DeviceService],
  imports: [TypeOrmModule.forFeature([DeviceEntity])],
  exports: [DeviceService],
})
export class DeviceModule {}
