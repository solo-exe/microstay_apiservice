// src/user/repositories/user.repository.ts
import { DataSource } from 'typeorm';
import { AuthProviderEntity } from '../entities/auth-provider.entity';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';

@Injectable()
export class AuthProviderRepository extends BaseRepository<AuthProviderEntity> {
  // your methods
  constructor(private dataSource: DataSource) {
    super(AuthProviderEntity, dataSource);
  }
}
