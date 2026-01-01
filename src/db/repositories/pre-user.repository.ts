// src/user/repositories/user.repository.ts
import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { PreUserEntity } from '../entities/pre-user.entity';

@Injectable()
export class PreUserRepository extends BaseRepository<PreUserEntity> {
  constructor(private dataSource: DataSource) {
    super(PreUserEntity, dataSource);
  }

  async searchByName(query: string): Promise<PreUserEntity[]> {
    return this.createQueryBuilder('user')
      .where('user.firstName ILIKE :query', { query: `%${query}%` })
      .getMany();
  }
}
