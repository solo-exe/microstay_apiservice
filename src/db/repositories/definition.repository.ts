import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { DefinitionEntity } from '../entities/definition.entity';

@Injectable()
export class DefinitionRepository extends BaseRepository<DefinitionEntity> {
  constructor(private dataSource: DataSource) {
    super(DefinitionEntity, dataSource);
  }
}
