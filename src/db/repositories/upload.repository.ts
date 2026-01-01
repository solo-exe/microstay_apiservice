import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { UploadEntity } from '../entities/upload.entity';

@Injectable()
export class UploadRepository extends BaseRepository<UploadEntity> {
  constructor(private dataSource: DataSource) {
    super(UploadEntity, dataSource);
  }
}
