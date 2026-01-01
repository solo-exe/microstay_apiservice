import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { VehicleTypeEntity } from '../entities/vehicle-type.entity';

@Injectable()
export class VehicleTypeRepository extends BaseRepository<VehicleTypeEntity> {
  constructor(private dataSource: DataSource) {
    super(VehicleTypeEntity, dataSource);
  }
}
