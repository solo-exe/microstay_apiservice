// src/user/repositories/user.repository.ts
import { DataSource, SelectQueryBuilder } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { UserEntity } from '../entities/user.entity';
import { BaseRepository, PaginatedResponse } from './base.repository';
import { UserType } from 'src/user/types';
import { UserQueryDTO } from 'src/admin/dtos/user-query.dto';
import { ResponseMetaDTO } from 'src/helpers';

@Injectable()
export class UserRepository extends BaseRepository<UserEntity> {
  constructor(private dataSource: DataSource) {
    super(UserEntity, dataSource);
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.findOne({ where: { email, deleted: false } });
  }

  async findToOnboard(email: string, type: UserType): Promise<UserEntity | null> {
    return this.findOne({ where: { email, type, deleted: false } });
  }

  async searchByName(query: string): Promise<UserEntity[]> {
    return this.createQueryBuilder('user')
      .where('user.name ILIKE :query', { query: `%${query}%` })
      .getMany();
  }

  async countTotalsByType(): Promise<{
    totalUsers: number;
    totalAdmins: number;
    totalSellers: number;
    totalBuyers: number;
  }> {
    const qb = this.createQueryBuilder('user')
      .select('COUNT(*)', 'totalUsers')
      .addSelect('COUNT(*) FILTER (WHERE user.type = :admin)', 'totalAdmins')
      .addSelect('COUNT(*) FILTER (WHERE user.type = :seller)', 'totalSellers')
      .addSelect('COUNT(*) FILTER (WHERE user.type = :buyer)', 'totalBuyers')
      .where('user.deleted = :deleted', { deleted: false })
      .setParameters({ admin: UserType.ADMIN, seller: UserType.SELLER, buyer: UserType.BUYER });

    const row = (await qb.getRawOne<{
      totalUsers: string;
      totalAdmins: string;
      totalSellers: string;
      totalBuyers: string;
    }>()) || { totalUsers: '0', totalAdmins: '0', totalSellers: '0', totalBuyers: '0' };

    return {
      totalUsers: parseInt(row.totalUsers || '0'),
      totalAdmins: parseInt(row.totalAdmins || '0'),
      totalSellers: parseInt(row.totalSellers || '0'),
      totalBuyers: parseInt(row.totalBuyers || '0'),
    };
  }

  async dailyNewUsers(from: Date, to: Date): Promise<Array<{ date: string; value: number }>> {
    const rows = await this.createQueryBuilder('user')
      .select("TO_CHAR(DATE_TRUNC('day', user.createdAt), 'YYYY-MM-DD')", 'date')
      .addSelect('COUNT(*)', 'value')
      .where('user.deleted = :deleted', { deleted: false })
      .andWhere('user.createdAt BETWEEN :from AND :to', { from, to })
      .groupBy("DATE_TRUNC('day', user.createdAt)")
      .orderBy("DATE_TRUNC('day', user.createdAt)", 'ASC')
      .getRawMany<{ date: string; value: string }>();

    return rows.map((r) => ({ date: r.date, value: parseInt(r.value || '0') }));
  }

  async dailyNewUsersByType(
    from: Date,
    to: Date,
    type: UserType,
  ): Promise<Array<{ date: string; value: number }>> {
    const rows = await this.createQueryBuilder('user')
      .select("TO_CHAR(DATE_TRUNC('day', user.createdAt), 'YYYY-MM-DD')", 'date')
      .addSelect('COUNT(*)', 'value')
      .where('user.deleted = :deleted', { deleted: false })
      .andWhere('user.type = :type', { type })
      .andWhere('user.createdAt BETWEEN :from AND :to', { from, to })
      .groupBy("DATE_TRUNC('day', user.createdAt)")
      .orderBy("DATE_TRUNC('day', user.createdAt)", 'ASC')
      .getRawMany<{ date: string; value: string }>();

    return rows.map((r) => ({ date: r.date, value: parseInt(r.value || '0') }));
  }

  async findWithFilters(filters: UserQueryDTO): Promise<PaginatedResponse<UserEntity>> {
    const {
      page = 1,
      limit = 10,
      search,
      type,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = filters;

    const queryBuilder: SelectQueryBuilder<UserEntity> = this.createQueryBuilder('user')
      .leftJoinAndSelect('user.agentProfile', 'agentProfile')
      .leftJoinAndSelect('user.bankAccount', 'bankAccount')
      .where('user.deleted = :deleted', { deleted: false });

    if (typeof search === 'string') {
      queryBuilder.andWhere(
        '(user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.email ILIKE :search OR user.phoneNumber ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (type) queryBuilder.andWhere('user.type = :type', { type });

    const validSortByFields = ['id', 'createdAt', 'updatedAt'];
    const sortField = validSortByFields.includes(sortBy) ? sortBy : 'createdAt';

    queryBuilder.orderBy(`user.${sortField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    queryBuilder.skip((page - 1) * limit).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    const pageCount = Math.ceil(total / limit);
    const meta = new ResponseMetaDTO({ total, pageCount, page, limit });

    return { data, meta };
  }
}
