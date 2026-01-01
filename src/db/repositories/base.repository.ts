// src/common/repositories/base.repository.ts
import {
  Repository,
  DeepPartial,
  EntityTarget,
  DataSource,
  Brackets,
  FindOptionsWhere,
} from 'typeorm';
import { Injectable } from '@nestjs/common';
import { BaseEntity } from '../entities/base';
import { PaginationQuery } from 'src/shared/pagination.dto';
import { ResponseMetaDTO } from 'src/helpers';
import { getCurrentEntityManager } from 'src/helpers/async-local-storage';

export interface PaginatedResponse<T> {
  data: T[];
  meta: { total: number; page: number; pageCount: number; limit: number };
}

@Injectable()
export abstract class BaseRepository<T extends BaseEntity> extends Repository<T> {
  constructor(
    private readonly entity: EntityTarget<T>,
    dataSource: DataSource,
  ) {
    super(entity, dataSource.createEntityManager());
  }

  /**
   * Gets the appropriate EntityManager for the current context
   * Uses the transactional EntityManager if available, otherwise uses the default
   */
  private getEntityManager() {
    const transactionalManager = getCurrentEntityManager();
    if (transactionalManager) {
      return transactionalManager.getRepository(this.entity);
    }
    return this;
  }

  async fetchAll(
    data: FindOptionsWhere<T>,
    relations: string[] = [],
    select?: (keyof T)[],
  ): Promise<T[]> {
    const where: any = { ...data, deleted: false };
    return this.getEntityManager().find({ where, relations, select });
  }

  async fetchById(id: number, relations: string[] = []): Promise<T | null> {
    const query: any = { deleted: false };
    return this.getEntityManager().findOne({ where: { id, ...query }, relations });
  }

  async fetchOne(
    data: FindOptionsWhere<T>,
    relations: string[] = [],
    select?: (keyof T)[],
  ): Promise<T | null> {
    return this.getEntityManager().findOne({
      where: { ...data, deleted: false },
      relations,
      select,
    });
  }

  async createOne(data: DeepPartial<T>): Promise<T> {
    const entity = this.getEntityManager().create(data);
    return this.getEntityManager().save(entity);
  }

  async createMany(data: DeepPartial<T>[]): Promise<T[]> {
    const entities = this.getEntityManager().create(data);
    return this.getEntityManager().save(entities);
  }

  async updateOne(id: number, data: DeepPartial<T>): Promise<T | null> {
    const entity = await this.fetchById(id);
    if (!entity) return null;

    const updated = this.getEntityManager().merge(entity, data);
    return this.getEntityManager().save(updated);
  }

  async deleteById(id: number): Promise<boolean> {
    const entity = await this.getEntityManager().findOne({ where: { id, deleted: false } as any });
    if (!entity) return false;

    entity.deleted = true;
    entity.deletedAt = new Date();

    await this.getEntityManager().save(entity);
    return true;
  }

  createQueryBuilder(alias: string) {
    const transactionalManager = getCurrentEntityManager();
    if (transactionalManager) {
      return transactionalManager.getRepository(this.entity).createQueryBuilder(alias);
    }
    return super.createQueryBuilder(alias);
  }

  save(entity: DeepPartial<T>): Promise<T>;
  save(entities: DeepPartial<T>[]): Promise<T[]>;
  save(entityOrEntities: DeepPartial<T> | DeepPartial<T>[]): Promise<T | T[]> {
    const manager = this.getEntityManager();
    if (manager === this) {
      // If we're using the default manager (this), call the parent save method
      if (Array.isArray(entityOrEntities)) {
        return super.save(entityOrEntities);
      } else {
        return super.save(entityOrEntities);
      }
    } else {
      // If we're using a transactional manager, call its save method
      if (Array.isArray(entityOrEntities)) {
        return manager.save(entityOrEntities);
      } else {
        return manager.save(entityOrEntities);
      }
    }
  }

  async fetchWithPagination(
    query: PaginationQuery<FindOptionsWhere<T>>,
    searchableFields: (keyof T)[] = [],
    paginate: boolean = true,
  ): Promise<PaginatedResponse<T>> {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      filters = {},
    } = query;

    const qb = this.getEntityManager().createQueryBuilder('entity').where('entity.deleted = false');

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      qb.andWhere(`entity.${key} = :${key}`, { [key]: value });
    });

    // Apply search across defined fields
    if (search && searchableFields.length) {
      qb.andWhere(
        new Brackets((qb) => {
          searchableFields.forEach((field) => {
            qb.orWhere(`CAST(entity.${String(field)} AS TEXT) ILIKE :search`, {
              search: `%${search}%`,
            });
          });
        }),
      );
    }

    // Apply sorting
    qb.orderBy(`entity.${sortBy}`, sortOrder);

    // Apply pagination
    if (paginate) {
      qb.skip((page - 1) * limit).take(limit);
    }

    const [data, total] = await qb.getManyAndCount();
    const pageCount = Math.ceil(total / limit);

    const meta = new ResponseMetaDTO({ total, pageCount, page, limit });

    return { data, meta };
  }

  async fetchWithPagination2(input: {
    query: PaginationQuery<FindOptionsWhere<T>>;
    searchFields?: string[]; //(keyof T)[];
    options?: {
      relations?: string[];
      joins?: Array<{
        type: 'leftJoin' | 'innerJoin' | 'leftJoinAndSelect' | 'innerJoinAndSelect';
        entity: string;
        alias: string;
        condition?: string;
        parameters?: Record<string, any>;
      }>;
      select?: string[]; //(keyof T)[];
      customWhere?: (qb: any) => void;
      groupBy?: string[];
      having?: string;
      havingParams?: Record<string, any>;
    };
  }): Promise<PaginatedResponse<T>> {
    const { query, searchFields, options } = input;
    const {
      page = 1,
      limit = 10,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      filters = {},
    } = query;

    const qb = this.getEntityManager().createQueryBuilder('entity').where('entity.deleted = false');

    // Apply joins if specified
    if (options?.joins) {
      options.joins.forEach((join) => {
        const joinMethod = qb[join.type];
        if (join.condition) {
          joinMethod.call(qb, join.entity, join.alias, join.condition, join.parameters);
        } else {
          joinMethod.call(qb, join.entity, join.alias);
        }
      });
    }

    // Apply relations if specified (supports nested relations) without duplicate joins
    if (options?.relations && options.relations.length > 0) {
      const joinedAliases = new Set<string>();

      // Remove parent relations if a deeper nested relation exists (prevents duplicate join on same alias)
      const uniqueRelations = Array.from(new Set(options.relations));
      const filteredRelations = uniqueRelations.filter((rel) => {
        return !uniqueRelations.some((other) => other !== rel && other.startsWith(`${rel}.`));
      });

      filteredRelations.forEach((relation) => {
        if (relation.includes('.')) {
          const relationParts = relation.split('.');
          let currentPath = 'entity';

          for (let i = 0; i < relationParts.length; i++) {
            const part = relationParts[i];
            const nextAlias = relationParts.slice(0, i + 1).join('_');

            if (!joinedAliases.has(nextAlias)) {
              qb.leftJoinAndSelect(`${currentPath}.${part}`, nextAlias);
              joinedAliases.add(nextAlias);
            }

            currentPath = nextAlias;
          }
        } else {
          const alias = relation;
          if (!joinedAliases.has(alias)) {
            qb.leftJoinAndSelect(`entity.${relation}`, alias);
            joinedAliases.add(alias);
          }
        }
      });
    }

    // Apply select if specified
    if (options?.select && options.select.length > 0) {
      const selectFields = options.select.map((field) => {
        if (String(field).includes('.')) {
          // Handle nested select fields (e.g., 'booking.reference', 'booking.profile.fullName')
          const fieldParts = String(field).split('.');
          if (fieldParts.length === 2) {
            // Single level nested (e.g., 'booking.reference')
            return String(field);
          } else if (fieldParts.length > 2) {
            // Multi-level nested (e.g., 'booking.profile.fullName')
            const relationPath = fieldParts.slice(0, -1).join('_'); // 'booking_profile'
            const fieldName = fieldParts[fieldParts.length - 1]; // 'fullName'
            return `${relationPath}.${fieldName}`; // 'booking_profile.fullName'
          }
          return String(field);
        } else {
          return `entity.${String(field)}`;
        }
      });
      qb.select(selectFields);
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (key.includes('.')) {
        // Handle nested filters (e.g., 'user.name', 'booking.profile.fullName')
        const relationParts = key.split('.');
        const field = relationParts.pop(); // Get the last part as the field
        const relationPath = relationParts.join('_'); // Join the rest as the relation alias

        qb.andWhere(`${relationPath}.${field} = :${key}`, { [key]: value });
      } else {
        // Handle TypeORM query operators
        if (value && typeof value === 'object' && '_type' in value) {
          const operatorValue = value as any;
          switch (operatorValue._type) {
            case 'in':
              qb.andWhere(`entity.${key} IN (:...${key})`, { [key]: operatorValue._value });
              break;
            case 'between':
              qb.andWhere(`entity.${key} BETWEEN :${key}_start AND :${key}_end`, {
                [`${key}_start`]: operatorValue._value[0],
                [`${key}_end`]: operatorValue._value[1],
              });
              break;
            case 'like':
              qb.andWhere(`entity.${key} LIKE :${key}`, { [key]: operatorValue._value });
              break;
            case 'ilike':
              qb.andWhere(`entity.${key} ILIKE :${key}`, { [key]: operatorValue._value });
              break;
            case 'isNull':
              qb.andWhere(`entity.${key} IS NULL`);
              break;
            case 'isNotNull':
              qb.andWhere(`entity.${key} IS NOT NULL`);
              break;
            case 'moreThan':
              qb.andWhere(`entity.${key} > :${key}`, { [key]: operatorValue._value });
              break;
            case 'lessThan':
              qb.andWhere(`entity.${key} < :${key}`, { [key]: operatorValue._value });
              break;
            case 'moreThanOrEqual':
              qb.andWhere(`entity.${key} >= :${key}`, { [key]: operatorValue._value });
              break;
            case 'lessThanOrEqual':
              qb.andWhere(`entity.${key} <= :${key}`, { [key]: operatorValue._value });
              break;
            default:
              qb.andWhere(`entity.${key} = :${key}`, { [key]: value });
          }
        } else {
          qb.andWhere(`entity.${key} = :${key}`, { [key]: value });
        }
      }
    });

    // Apply search across defined fields
    if (search && searchFields && searchFields.length) {
      qb.andWhere(
        new Brackets((qb) => {
          searchFields.forEach((field) => {
            if (String(field).includes('.')) {
              // Handle nested search fields (e.g., 'user.name', 'booking.profile.fullName')
              const fieldParts = String(field).split('.');
              if (fieldParts.length === 2) {
                // Single level nested (e.g., 'booking.reference')
                qb.orWhere(`CAST(${String(field)} AS TEXT) ILIKE :search`, {
                  search: `%${search}%`,
                });
              } else if (fieldParts.length > 2) {
                // Multi-level nested (e.g., 'booking.profile.fullName')
                const relationPath = fieldParts.slice(0, -1).join('_'); // 'booking_profile'
                const fieldName = fieldParts[fieldParts.length - 1]; // 'fullName'
                const aliasedField = `${relationPath}.${fieldName}`; // 'booking_profile.fullName'
                qb.orWhere(`CAST(${aliasedField} AS TEXT) ILIKE :search`, {
                  search: `%${search}%`,
                });
              } else {
                qb.orWhere(`CAST(${String(field)} AS TEXT) ILIKE :search`, {
                  search: `%${search}%`,
                });
              }
            } else {
              qb.orWhere(`CAST(entity.${String(field)} AS TEXT) ILIKE :search`, {
                search: `%${search}%`,
              });
            }
          });
        }),
      );
    }

    // Apply custom where conditions if provided
    if (options?.customWhere) {
      options.customWhere(qb);
    }

    // Apply group by if specified
    if (options?.groupBy && options.groupBy.length > 0) {
      options.groupBy.forEach((groupByField) => {
        qb.addGroupBy(groupByField);
      });
    }

    // Apply having if specified
    if (options?.having) {
      qb.having(options.having, options.havingParams);
    }

    // Apply sorting (handle nested sorting)
    if (sortBy.includes('.')) {
      qb.orderBy(sortBy, sortOrder);
    } else {
      qb.orderBy(`entity.${sortBy}`, sortOrder);
    }

    // Apply pagination
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    const pageCount = Math.ceil(total / limit);

    const meta = new ResponseMetaDTO({ total, pageCount, page, limit });

    return { data, meta };
  }
}
