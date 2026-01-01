import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { ImageEntity } from '../entities/image.entity';

@Injectable()
export class ImageRepository extends BaseRepository<ImageEntity> {
  constructor(dataSource: DataSource) {
    super(ImageEntity, dataSource);
  }
}
