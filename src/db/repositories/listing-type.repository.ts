import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { ListingTypeEntity } from '../entities/listing-type.entity';

@Injectable()
export class ListingTypeRepository extends BaseRepository<ListingTypeEntity> {
  constructor(private dataSource: DataSource) {
    super(ListingTypeEntity, dataSource);
  }
}
