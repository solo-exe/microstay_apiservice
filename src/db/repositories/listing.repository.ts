import { DataSource, SelectQueryBuilder } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository, PaginatedResponse } from './base.repository';
import { ListingEntity } from '../entities/listing.entity';
import { AmenityEntity } from '../entities/amenity.entity';
import { ListingsQueryDTO, StayDurationQueryDTO } from 'src/listing/dto/listing.query.dto';
import { ResponseMetaDTO } from 'src/helpers';

// IMPORTANT:
// For the 'findPopularListings' method to work, your ListingEntity must have relations
// to BookingEntity and ReviewEntity (or similar entities for ratings).
// For example, in ListingEntity:
// @OneToMany(() => BookingEntity, booking => booking.listing)
// bookings: BookingEntity[];
//
// @OneToMany(() => ReviewEntity, review => review.listing)
// reviews: ReviewEntity[];
//
// And ReviewEntity should have a 'rating' column, e.g.:
// @Column({ type: 'int' })
// stars: number; // e.g., 1-5 (Changed from 'rating' to 'stars' to match provided code's usage)

// Define an interface for ListingEntity with the added averageRating
type ListingWithAverageRating = ListingEntity & { rating: number };

@Injectable()
export class ListingRepository extends BaseRepository<ListingEntity> {
  constructor(private dataSource: DataSource) {
    super(ListingEntity, dataSource);
  }

  async createListing(
    listingData: Partial<ListingEntity>,
    amenities?: AmenityEntity[],
  ): Promise<ListingEntity> {
    const listing = this.create(listingData);
    if (amenities && amenities.length > 0) {
      listing.amenities = amenities;
    }
    return this.save(listing);
  }

  async findListingById(id: number): Promise<ListingEntity | null> {
    return this.findOne({
      where: { id, deleted: false },
      relations: ['host', 'amenities', 'images', 'type'],
    });
  }

  async updateListing(
    id: number,
    updateData: Partial<ListingEntity>,
    amenities?: AmenityEntity[] | null, // null means amenities are not being updated, undefined or [] means clear them
  ): Promise<ListingEntity | null> {
    const listing = await this.findListingById(id);
    if (!listing) {
      return null;
    }

    Object.assign(listing, updateData);
    if (amenities !== null) {
      // only update amenities if explicitly provided
      listing.amenities = amenities || [];
    }

    return this.save(listing);
  }

  async softDeleteListing(id: number): Promise<boolean> {
    const result = await this.update(id, { deleted: true, deletedAt: new Date() });
    return result?.affected ? result.affected > 0 : false;
  }

  async updateAvailableUnits(listingId: number, currentAvailableUnits: number): Promise<boolean> {
    const result = await this.update(listingId, { currentAvailableUnits });
    return result?.affected ? result.affected > 0 : false;
  }

  async findWithFilters(
    filters: ListingsQueryDTO,
  ): Promise<PaginatedResponse<ListingWithAverageRating>> {
    const {
      page = 1,
      limit = 10,
      search,
      hostId,
      city,
      state,
      minPrice,
      maxPrice,
      pricePeriod,
      stayDurationType,
      bedroomCountMin,
      bedroomCountMax,
      bathroomCountMin,
      bathroomCountMax,
      occupied,
      typeId,
      amenityIds,
      approvalStatus,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = filters;

    const queryBuilder: SelectQueryBuilder<ListingEntity> = this.createQueryBuilder('listing')
      .leftJoinAndSelect('listing.host', 'host')
      .leftJoinAndSelect('listing.amenities', 'amenities')
      .leftJoinAndSelect('listing.type', 'type')
      .leftJoinAndSelect('listing.images', 'images')
      .where('listing.deleted = :deleted', { deleted: false });

    if (amenityIds && amenityIds.length) {
      queryBuilder.andWhere('amenities.id IN (:...amenityIds)', { amenityIds });
    }

    if (typeof search === 'string') {
      queryBuilder.andWhere(
        '(listing.address ILIKE :search OR listing.city ILIKE :search OR listing.state ILIKE :search OR listing.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }
    if (hostId) {
      queryBuilder.andWhere('listing.hostId = :hostId', { hostId });
    }
    if (typeId) {
      queryBuilder.andWhere('listing.typeId = :typeId', { typeId });
    }
    if (city) {
      queryBuilder.andWhere('listing.city ILIKE :city', { city: `%${city}%` });
    }
    if (state) {
      queryBuilder.andWhere('listing.state ILIKE :state', { state: `%${state}%` });
    }
    if (minPrice !== undefined) {
      queryBuilder.andWhere('listing.price >= :minPrice', { minPrice });
    }
    if (maxPrice !== undefined) {
      queryBuilder.andWhere('listing.price <= :maxPrice', { maxPrice });
    }
    if (pricePeriod) {
      queryBuilder.andWhere('listing.pricePeriod = :pricePeriod', { pricePeriod });
    }
    if (stayDurationType) {
      queryBuilder.andWhere('listing.stayDurationType = :stayDurationType', { stayDurationType });
    }
    if (bedroomCountMin !== undefined) {
      queryBuilder.andWhere('listing.bedroomCount >= :bedroomCountMin', { bedroomCountMin });
    }
    if (bedroomCountMax !== undefined) {
      queryBuilder.andWhere('listing.bedroomCount <= :bedroomCountMax', { bedroomCountMax });
    }
    if (bathroomCountMin !== undefined) {
      queryBuilder.andWhere('listing.bathroomCount >= :bathroomCountMin', { bathroomCountMin });
    }
    if (bathroomCountMax !== undefined) {
      queryBuilder.andWhere('listing.bathroomCount <= :bathroomCountMax', { bathroomCountMax });
    }
    if (occupied !== undefined) {
      queryBuilder.andWhere('listing.occupied = :occupied', { occupied });
    }
    if (approvalStatus) {
      queryBuilder.andWhere('listing.approvalStatus = :approvalStatus', { approvalStatus });
    }

    const validSortByFields = [
      'id',
      'price',
      'createdAt',
      'updatedAt',
      'city',
      'state',
      'bedroomCount',
      'bathroomCount',
    ];
    const sortField = validSortByFields.includes(sortBy) ? sortBy : 'createdAt';

    queryBuilder.orderBy(`listing.${sortField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    queryBuilder.skip((page - 1) * limit).take(limit);

    // Step 1: Execute the main query to get paginated listings and total count
    const [data, total] = await queryBuilder.getManyAndCount();

    // Step 2: If listings are found, fetch their average ratings in a separate query
    const listingIds = data.map((listing) => listing.id);
    let listingsWithRatings: ListingWithAverageRating[] = [];

    if (listingIds.length > 0) {
      const ratings = await this.createQueryBuilder('listing')
        .select('listing.id', 'listingId')
        .addSelect('COALESCE(AVG(review.stars), 0)', 'averageRating') // Calculate average stars
        .leftJoin('listing.reviews', 'review') // Join with the reviews relation
        .whereInIds(listingIds) // Filter for the currently fetched listings
        .groupBy('listing.id') // Group by listing ID to get aggregate
        .getRawMany(); // Get raw results (listingId and averageRating)

      const ratingMap = new Map<number, number>();
      ratings.forEach((r) => ratingMap.set(r.listingId, parseFloat(r.averageRating)));

      // Step 3: Attach the averageRating to each listing object
      listingsWithRatings = data.map((listing) => ({
        ...listing,
        rating: ratingMap.get(listing.id) || 0, // Default to 0 if no reviews/rating found
      }));
    }

    const pageCount = Math.ceil(total / limit);
    const meta = new ResponseMetaDTO({ total, pageCount, page, limit });

    return { data: listingsWithRatings, meta };
  }

  async findPopularListings(query: StayDurationQueryDTO): Promise<ListingWithAverageRating[]> {
    const TOP_N_POPULAR = 10; // Fixed number of popular listings to return

    // Step 1: Find the IDs of the most popular listings, including their average rating
    const popularityQuery = this.createQueryBuilder('listing')
      .select('listing.id', 'id')
      .addSelect('COUNT(booking.id)', 'bookingsCount') // Count bookings for popularity
      .addSelect('COALESCE(AVG(review.stars), 0)', 'averageRating') // Calculate and select average stars
      .leftJoin('listing.bookings', 'booking') // Join with the bookings relation
      .leftJoin('listing.reviews', 'review') // Join with the reviews relation
      .where('listing.deleted = :deleted', { deleted: false });

    if (query.stayDurationType) {
      popularityQuery.andWhere('listing.stayDurationType = :stayType', {
        stayType: query.stayDurationType,
      });
    }

    if (query.approvalStatus) {
      popularityQuery.andWhere('listing.approvalStatus = :approvalStatus', {
        approvalStatus: query.approvalStatus,
      });
    }

    const popularityScores: Array<{ id: number; bookingsCount: string; averageRating: string }> =
      await popularityQuery
        .groupBy('listing.id') // Group by listing to perform aggregates
        .orderBy('COUNT(booking.id)', 'DESC') // Prioritize listings with more bookings
        .addOrderBy('COALESCE(AVG(review.stars), 0)', 'DESC') // Then, prioritize by higher average rating
        .limit(TOP_N_POPULAR) // Get only the top N popular listing IDs
        .getRawMany(); // getRawMany returns an array of plain objects

    const listingIds = popularityScores.map((score) => score.id);

    // If no popular listings are found, return an empty response
    if (listingIds.length === 0) return [];

    // Step 2: Fetch the full ListingEntity objects for the identified popular IDs
    const listings = await this.createQueryBuilder('listing')
      .leftJoinAndSelect('listing.host', 'host')
      .leftJoinAndSelect('listing.amenities', 'amenities')
      .leftJoinAndSelect('listing.type', 'type')
      .leftJoinAndSelect('listing.images', 'images')
      .where('listing.id IN (:...listingIds)', { listingIds })
      .andWhere('listing.deleted = :deleted', { deleted: false }) // Ensure only non-deleted listings are fetched
      .getMany();

    // Step 3: Create a map for quick lookup of average ratings from the popularityScores
    const ratingMap = new Map<number, number>();
    popularityScores.forEach((score) => ratingMap.set(score.id, parseFloat(score.averageRating)));

    // Step 4: Order the listings by popularity and attach the averageRating
    const orderedListingsWithRatings = listingIds
      .map((id) => {
        const listing = listings.find((l) => l.id === id);
        if (listing) {
          return {
            ...listing,
            rating: ratingMap.get(id) || 0, // Attach the rating, default to 0 if not found (shouldn't happen here)
          };
        }
        return null;
      })
      .filter(Boolean) as ListingWithAverageRating[]; // Filter out any nulls and cast

    return orderedListingsWithRatings;
  }
}
