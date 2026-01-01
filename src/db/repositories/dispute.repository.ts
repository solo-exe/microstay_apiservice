import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { DisputeEntity } from '../entities/dispute.entity';

@Injectable()
export class DisputeRepository extends BaseRepository<DisputeEntity> {
  constructor(private dataSource: DataSource) {
    super(DisputeEntity, dataSource);
  }
}
