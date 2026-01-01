import { DataSource, IsNull } from 'typeorm';
import { OTPEntity } from '../entities/otp.entity';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';

@Injectable()
export class OTPRepository extends BaseRepository<OTPEntity> {
  constructor(private dataSource: DataSource) {
    super(OTPEntity, dataSource);
  }

  async getConfirmOTP(otp: string, otpReceiver: { email?: string; phoneNumber?: string }) {
    return await this.fetchOne(
      {
        otp,
        // expiresAt: Raw((alias) => `CURRENT_TIMESTAMP <= ${alias}`),
        deleted: false,
        ...otpReceiver,
        usedAt: IsNull(),
      },
      ['user'],
    );
  }
}
