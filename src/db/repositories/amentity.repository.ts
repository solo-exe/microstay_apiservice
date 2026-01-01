import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { AmenityEntity } from '../entities/amenity.entity';

@Injectable()
export class AmenityRepository extends BaseRepository<AmenityEntity> {
  constructor(private dataSource: DataSource) {
    super(AmenityEntity, dataSource);
  }
}
