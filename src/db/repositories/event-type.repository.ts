import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { EventTypeEntity } from '../entities/event-type.entity';

@Injectable()
export class EventTypeRepository extends BaseRepository<EventTypeEntity> {
  constructor(private dataSource: DataSource) {
    super(EventTypeEntity, dataSource);
  }
}
