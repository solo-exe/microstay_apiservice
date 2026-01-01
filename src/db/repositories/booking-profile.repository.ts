import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { BookingProfileEntity } from '../entities/booking-profile.entity';

@Injectable()
export class BookingProfileRepository extends BaseRepository<BookingProfileEntity> {
  constructor(private dataSource: DataSource) {
    super(BookingProfileEntity, dataSource);
  }
}
