import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DeviceEntity } from 'src/db/entities/device.entity';
import { UserEntity } from 'src/db/entities/user.entity';

@Injectable()
export class DeviceService {
  private device: DeviceEntity | null;

  constructor(
    @InjectRepository(DeviceEntity)
    private readonly deviceRepo: Repository<DeviceEntity>,
  ) {}

  async saveOrCreate(
    user: UserEntity,
    deviceToken: string,
    notificationToken: string,
    os?: 'ios' | 'android' | 'browser',
  ) {
    this.device = await this.deviceRepo.findOne({
      where: {
        deviceToken,
        deviceType: os ?? 'unknown',
        deleted: false,
      },
    });
    if (this.device) {
      this.device.userId = user.id;
      this.device.notificationToken = notificationToken;
      this.device = await this.deviceRepo.save(this.device);
    } else {
      this.device = await this.deviceRepo.save(
        this.deviceRepo.create({
          userId: user.id,
          deviceToken,
          notificationToken,
          deviceType: os ?? 'unknown',
        }),
      );
    }
  }

  //   async saveDeviceSession() {
  //     return await this.sessionRepo.save({
  //       ...(this.device ? { device_id: this.device.id } : {}),
  //       user: this.user,
  //       expires_at: String(
  //         moment().add(1, 'day').format('YYYY-MM-DDTHH:mm:ss.SSS'),
  //       ),
  //     });
  //   }
}
