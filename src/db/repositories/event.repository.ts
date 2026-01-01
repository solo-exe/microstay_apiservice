import { DataSource, SelectQueryBuilder } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository, PaginatedResponse } from './base.repository';
import { AmenityEntity } from '../entities/amenity.entity';
import { EventQueryDTO } from 'src/listing/dto/listing.query.dto';
import { ResponseMetaDTO } from 'src/helpers';
import { EventEntity } from '../entities/event.entity';
import { ApprovalStatus } from '../../shared/types';

type EventWithAverageRating = EventEntity & { rating: number };

@Injectable()
export class EventRepository extends BaseRepository<EventEntity> {
  constructor(private dataSource: DataSource) {
    super(EventEntity, dataSource);
  }

  async createEvent(
    eventData: Partial<EventEntity>,
    amenities?: AmenityEntity[],
  ): Promise<EventEntity> {
    const event = this.create(eventData);
    if (amenities && amenities.length > 0) {
      event.amenities = amenities;
    }
    return this.save(event);
  }

  async findEventById(id: number): Promise<EventEntity | null> {
    return this.findOne({
      where: { id, deleted: false },
      relations: ['amenities', 'images', 'type'],
    });
  }

  async updateEvent(
    id: number,
    updateData: Partial<EventEntity>,
    amenities?: AmenityEntity[] | null, // null means amenities are not being updated, undefined or [] means clear them
  ): Promise<EventEntity | null> {
    const event = await this.findEventById(id);
    if (!event) {
      return null;
    }

    Object.assign(event, updateData);
    if (amenities !== null) {
      // only update amenities if explicitly provided
      event.amenities = amenities || [];
    }

    return this.save(event);
  }

  async softDeleteEvent(id: number): Promise<boolean> {
    const result = await this.update(id, { deleted: true, deletedAt: new Date() });
    return result?.affected ? result.affected > 0 : false;
  }

  async updateAvailableUnits(eventId: number, currentAvailableUnits: number): Promise<boolean> {
    const result = await this.update(eventId, { currentAvailableUnits });
    return result?.affected ? result.affected > 0 : false;
  }

  async findWithFilters(
    filters: EventQueryDTO,
  ): Promise<PaginatedResponse<EventWithAverageRating>> {
    const {
      page = 1,
      limit = 10,
      search,
      city,
      state,
      minPrice,
      maxPrice,
      pricePeriod,
      typeId,
      // amenityIds,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      hostId,
      approvalStatus,
    } = filters;

    const queryBuilder: SelectQueryBuilder<EventEntity> = this.createQueryBuilder('event')
      .leftJoinAndSelect('event.amenities', 'amenities')
      .leftJoinAndSelect('event.type', 'type')
      .leftJoinAndSelect('event.images', 'images')
      .leftJoinAndSelect('event.host', 'host')
      .where('event.deleted = :deleted', { deleted: false });

    if (typeof search === 'string') {
      queryBuilder.andWhere(
        '(event.title ILIKE :search OR event.city ILIKE :search OR event.state ILIKE :search OR event.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (approvalStatus) {
      queryBuilder.andWhere('event.approvalStatus = :approvalStatus', { approvalStatus });
    }
    if (hostId) {
      queryBuilder.andWhere('event.hostId = :hostId', { hostId });
    }
    if (typeId) {
      queryBuilder.andWhere('event.typeId = :typeId', { typeId });
    }
    if (city) {
      queryBuilder.andWhere('event.city ILIKE :city', { city: `%${city}%` });
    }
    if (state) {
      queryBuilder.andWhere('event.state ILIKE :state', { state: `%${state}%` });
    }
    if (minPrice !== undefined) {
      queryBuilder.andWhere('event.price >= :minPrice', { minPrice });
    }
    if (maxPrice !== undefined) {
      queryBuilder.andWhere('event.price <= :maxPrice', { maxPrice });
    }
    if (pricePeriod) {
      queryBuilder.andWhere('event.pricePeriod = :pricePeriod', { pricePeriod });
    }

    const validSortByFields = ['id', 'price', 'createdAt', 'updatedAt', 'city', 'state'];
    const sortField = validSortByFields.includes(sortBy) ? sortBy : 'createdAt';

    queryBuilder.orderBy(`event.${sortField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    queryBuilder.skip((page - 1) * limit).take(limit);

    // Step 1: Execute the main query to get paginated events and total count
    const [data, total] = await queryBuilder.getManyAndCount();

    // Step 2: If events are found, fetch their average ratings in a separate query
    const eventIds = data.map((event) => event.id);
    let eventsWithRatings: EventWithAverageRating[] = [];

    if (eventIds.length > 0) {
      const ratings = await this.createQueryBuilder('event')
        .select('event.id', 'eventId')
        .addSelect('COALESCE(AVG(review.stars), 0)', 'averageRating') // Calculate average stars
        .leftJoin('event.reviews', 'review') // Join with the reviews relation
        .whereInIds(eventIds) // Filter for the currently fetched events
        .groupBy('event.id') // Group by listing ID to get aggregate
        .getRawMany(); // Get raw results (listingId and averageRating)

      const ratingMap = new Map<number, number>();
      ratings.forEach((r) => ratingMap.set(r.eventId, parseFloat(r.averageRating)));

      // Step 3: Attach the averageRating to each events object
      eventsWithRatings = data.map((events) => ({
        ...events,
        rating: ratingMap.get(events.id) || 0, // Default to 0 if no reviews/rating found
      }));
    }

    const pageCount = Math.ceil(total / limit);
    const meta = new ResponseMetaDTO({ total, pageCount, page, limit });

    return { data: eventsWithRatings, meta };
  }

  async findPopularEvents(admin: boolean = false): Promise<EventWithAverageRating[]> {
    const TOP_N_POPULAR = 10;

    // Step 1: Find the IDs of the most popular listings, including their average rating
    const popularityQuery = this.createQueryBuilder('event')
      .select('event.id', 'id')
      .addSelect('COUNT(booking.id)', 'bookingsCount') // Count bookings for popularity
      .addSelect('COALESCE(AVG(review.stars), 0)', 'averageRating') // Calculate and select average stars
      .leftJoin('event.bookings', 'booking') // Join with the bookings relation
      .leftJoin('event.reviews', 'review') // Join with the reviews relation
      .where('event.deleted = :deleted', { deleted: false });

    if (!admin)
      popularityQuery.andWhere('event.approvalStatus = :status', {
        status: ApprovalStatus.APPROVED,
      }); // Ensure only approved events are fetched for non admins

    const popularityScores: Array<{ id: number; bookingsCount: string; averageRating: string }> =
      await popularityQuery
        .groupBy('event.id') // Group by listing to perform aggregates
        .orderBy('COUNT(booking.id)', 'DESC') // Prioritize listings with more bookings
        .addOrderBy('COALESCE(AVG(review.stars), 0)', 'DESC') // Then, prioritize by higher average rating
        .limit(TOP_N_POPULAR) // Get only the top N popular listing IDs
        .getRawMany(); // getRawMany returns an array of plain objects

    const eventIds = popularityScores.map((score) => score.id);

    // If no popular listings are found, return an empty response
    if (eventIds.length === 0) return [];

    // Step 2: Fetch the full EventEntity objects for the identified popular IDs
    const eventQuery = this.createQueryBuilder('event')
      .leftJoinAndSelect('event.amenities', 'amenities')
      .leftJoinAndSelect('event.type', 'type')
      .leftJoinAndSelect('event.images', 'images')
      .where('event.id IN (:...eventIds)', { eventIds })
      .andWhere('event.deleted = :deleted', { deleted: false }); // Ensure only non-deleted events are fetched

    if (!admin) {
      eventQuery.andWhere('event.approvalStatus = :status', {
        status: ApprovalStatus.APPROVED,
      }); // Ensure only approved events are fetched for non admins
    }
    const events = await eventQuery.getMany();

    // Step 3: Create a map for quick lookup of average ratings from the popularityScores
    const ratingMap = new Map<number, number>();
    popularityScores.forEach((score) => ratingMap.set(score.id, parseFloat(score.averageRating)));

    // Step 4: Order the listings by popularity and attach the averageRating
    return eventIds
      .map((id) => {
        const event = events.find((l) => l.id === id);
        if (event) {
          return {
            ...event,
            rating: ratingMap.get(id) || 0, // Attach the rating, default to 0 if not found (shouldn't happen here)
          };
        }
        return null;
      })
      .filter(Boolean) as EventWithAverageRating[]; // Filter out any nulls and cast
  }
}
