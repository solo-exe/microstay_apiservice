import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { BaseRepository } from './base.repository';
import { CompanyDataEntity } from '../entities/company-data.entity';

@Injectable()
export class CompanyDataRepository extends BaseRepository<CompanyDataEntity> {
  constructor(dataSource: DataSource) {
    super(CompanyDataEntity, dataSource);
  }

  /**
   * Find company data by user ID
   */
  async findByUserId(userId: number, relations: string[] = []): Promise<CompanyDataEntity | null> {
    return this.fetchOne({ userId }, relations);
  }

  // /**
  //  * Find company by registration number
  //  */
  // async findByRegistrationNumber(registrationNumber: string): Promise<CompanyDataEntity | null> {
  //   return this.fetchOne({ registrationNumber });
  // }

  /**
   * Find company by email
   */
  async findByEmail(email: string): Promise<CompanyDataEntity | null> {
    return this.fetchOne({ email, deleted: false });
  }

  /**
   * Find company by name (case insensitive)
   */
  async findByName(name: string): Promise<CompanyDataEntity | null> {
    const qb = this.createQueryBuilder('company')
      .where('company.deleted = false')
      .andWhere('LOWER(company.name) = LOWER(:name)', { name });

    return qb.getOne();
  }

  /**
   * Search companies by name (partial match)
   */
  async searchByName(namePartial: string, limit = 10): Promise<CompanyDataEntity[]> {
    const qb = this.createQueryBuilder('company')
      .where('company.deleted = false')
      .andWhere('company.name ILIKE :name', { name: `%${namePartial}%` })
      .limit(limit)
      .orderBy('company.name', 'ASC');

    return qb.getMany();
  }

  /**
   * Create or update company data for a user
   */
  async createOrUpdateByUserId(
    userId: number,
    data: Partial<CompanyDataEntity>,
  ): Promise<CompanyDataEntity> {
    const existingCompany = await this.findByUserId(userId);

    if (existingCompany) {
      return this.updateOne(existingCompany.id, data) as Promise<CompanyDataEntity>;
    } else {
      return this.createOne({ ...data, userId });
    }
  }

  /**
   * Check if registration number is already taken
   */
  async isRegistrationNumberTaken(
    registrationNumber: string,
    excludeUserId?: number,
  ): Promise<boolean> {
    const qb = this.createQueryBuilder('company')
      .where('company.deleted = false')
      .andWhere('company.registrationNumber = :registrationNumber', { registrationNumber });

    if (excludeUserId) {
      qb.andWhere('company.userId != :userId', { userId: excludeUserId });
    }

    const count = await qb.getCount();
    return count > 0;
  }

  /**
   * Check if company email is already taken
   */
  async isEmailTaken(email: string, excludeUserId?: number): Promise<boolean> {
    const qb = this.createQueryBuilder('company')
      .where('company.deleted = false')
      .andWhere('company.email = :email', { email });

    if (excludeUserId) {
      qb.andWhere('company.userId != :userId', { userId: excludeUserId });
    }

    const count = await qb.getCount();
    return count > 0;
  }
}
