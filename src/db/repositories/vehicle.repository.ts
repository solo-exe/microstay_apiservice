import { DataSource, SelectQueryBuilder } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository, PaginatedResponse } from './base.repository';
import { AmenityEntity } from '../entities/amenity.entity';
import { VehicleQueryDTO } from 'src/listing/dto/listing.query.dto';
import { ResponseMetaDTO } from 'src/helpers';
import { VehicleEntity } from '../entities/vehicle.entity';
import { ApprovalStatus } from 'src/shared/types';

type VehicleWithAverageRating = VehicleEntity & { rating: number };

@Injectable()
export class VehicleRepository extends BaseRepository<VehicleEntity> {
  constructor(private dataSource: DataSource) {
    super(VehicleEntity, dataSource);
  }

  async createVehicle(
    vehicleData: Partial<VehicleEntity>,
    amenities?: AmenityEntity[],
  ): Promise<VehicleEntity> {
    const vehicle = this.create(vehicleData);
    if (amenities && amenities.length > 0) {
      vehicle.amenities = amenities;
    }
    return this.save(vehicle);
  }

  async findVehicleById(id: number): Promise<VehicleEntity | null> {
    return this.findOne({
      where: { id, deleted: false },
      relations: ['host', 'amenities', 'images', 'type'],
    });
  }

  async updateVehicle(
    id: number,
    updateData: Partial<VehicleEntity>,
    amenities?: AmenityEntity[] | null, // null means amenities are not being updated, undefined or [] means clear them
  ): Promise<VehicleEntity | null> {
    const vehicle = await this.findVehicleById(id);
    if (!vehicle) {
      return null;
    }

    Object.assign(vehicle, updateData);
    if (amenities !== null) {
      // only update amenities if explicitly provided
      vehicle.amenities = amenities || [];
    }

    return this.save(vehicle);
  }

  async softDeleteVehicle(id: number): Promise<boolean> {
    const result = await this.update(id, { deleted: true, deletedAt: new Date() });
    return result?.affected ? result.affected > 0 : false;
  }

  async updateAvailableUnits(vehicleId: number, currentAvailableUnits: number): Promise<boolean> {
    const result = await this.update(vehicleId, { currentAvailableUnits });
    return result?.affected ? result.affected > 0 : false;
  }

  async findWithFilters(
    filters: VehicleQueryDTO,
    forBuyers: boolean = true,
  ): Promise<PaginatedResponse<VehicleWithAverageRating>> {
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
      typeId,
      // amenityIds,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = filters;

    const queryBuilder: SelectQueryBuilder<VehicleEntity> = this.createQueryBuilder('vehicle')
      .leftJoinAndSelect('vehicle.host', 'host')
      .leftJoinAndSelect('vehicle.amenities', 'amenities')
      .leftJoinAndSelect('vehicle.type', 'type')
      .leftJoinAndSelect('vehicle.images', 'images')
      .leftJoin('host.agentProfile', 'agentProfile')
      .where('vehicle.deleted = :deleted', { deleted: false });

    if (typeof search === 'string') {
      queryBuilder.andWhere(
        `(
          vehicle.brand ILIKE :search 
          OR vehicle.model ILIKE :search 
          OR vehicle.city ILIKE :search 
          OR vehicle.state ILIKE :search 
          OR vehicle.description ILIKE :search
        )`,
        { search: `%${search}%` },
      );
    }
    if (hostId) {
      queryBuilder.andWhere('vehicle.hostId = :hostId', { hostId });
    }
    if (typeId) {
      queryBuilder.andWhere('vehicle.typeId = :typeId', { typeId });
    }
    if (city) {
      queryBuilder.andWhere('vehicle.city ILIKE :city', { city: `%${city}%` });
    }
    if (state) {
      queryBuilder.andWhere('vehicle.state ILIKE :state', { state: `%${state}%` });
    }
    if (minPrice !== undefined) {
      queryBuilder.andWhere('vehicle.price >= :minPrice', { minPrice });
    }
    if (maxPrice !== undefined) {
      queryBuilder.andWhere('vehicle.price <= :maxPrice', { maxPrice });
    }
    if (pricePeriod) {
      queryBuilder.andWhere('vehicle.pricePeriod = :pricePeriod', { pricePeriod });
    }

    // Apply approval logic for buyer queries
    if (forBuyers) {
      // Only show approved vehicles
      queryBuilder.andWhere('vehicle.approvalStatus = :vehicleApprovalStatus', {
        vehicleApprovalStatus: ApprovalStatus.APPROVED,
      });

      // Only show vehicles from sellers with approved profiles
      // Individual sellers are always allowed, but company sellers must be approved
      // queryBuilder.andWhere(
      //   '(agentProfile.type = :individualType OR (agentProfile.type = :companyType AND agentProfile.approvalStatus = :profileApprovalStatus))',
      //   {
      //     individualType: SellerProfileType.INDIVIDUAL,
      //     companyType: SellerProfileType.COMPANY,
      //     profileApprovalStatus: ApprovalStatus.APPROVED,
      //   },
      // );
    }

    const validSortByFields = ['id', 'price', 'createdAt', 'updatedAt', 'city', 'state'];
    const sortField = validSortByFields.includes(sortBy) ? sortBy : 'createdAt';

    queryBuilder.orderBy(`vehicle.${sortField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    queryBuilder.skip((page - 1) * limit).take(limit);

    // Step 1: Execute the main query to get paginated vehicles and total count
    const [data, total] = await queryBuilder.getManyAndCount();

    // Step 2: If vehicles are found, fetch their average ratings in a separate query
    const vehicleIds = data.map((vehicle) => vehicle.id);
    let vehiclesWithRatings: VehicleWithAverageRating[] = [];

    if (vehicleIds.length > 0) {
      const ratings = await this.createQueryBuilder('vehicle')
        .select('vehicle.id', 'vehicleId')
        .addSelect('COALESCE(AVG(review.stars), 0)', 'averageRating') // Calculate average stars
        .leftJoin('vehicle.reviews', 'review') // Join with the reviews relation
        .whereInIds(vehicleIds) // Filter for the currently fetched vehicles
        .groupBy('vehicle.id') // Group by listing ID to get aggregate
        .getRawMany(); // Get raw results (listingId and averageRating)

      const ratingMap = new Map<number, number>();
      ratings.forEach((r) => ratingMap.set(r.vehicleId, parseFloat(r.averageRating)));

      // Step 3: Attach the averageRating to each vehicle object
      vehiclesWithRatings = data.map((vehicle) => ({
        ...vehicle,
        rating: ratingMap.get(vehicle.id) || 0, // Default to 0 if no reviews/rating found
      }));
    }

    const pageCount = Math.ceil(total / limit);
    const meta = new ResponseMetaDTO({ total, pageCount, page, limit });

    return { data: vehiclesWithRatings, meta };
  }

  async findPopularVehicles(admin: boolean = false): Promise<VehicleWithAverageRating[]> {
    const TOP_N_POPULAR = 10;

    // Step 1: Find the IDs of the most popular listings, including their average rating
    const popularityQuery = this.createQueryBuilder('vehicle')
      .select('vehicle.id', 'id')
      .addSelect('COUNT(booking.id)', 'bookingsCount') // Count bookings for popularity
      .addSelect('COALESCE(AVG(review.stars), 0)', 'averageRating') // Calculate and select average stars
      .leftJoin('vehicle.bookings', 'booking') // Join with the bookings relation
      .leftJoin('vehicle.reviews', 'review') // Join with the reviews relation
      .where('vehicle.deleted = :deleted', { deleted: false });

    if (!admin)
      popularityQuery.andWhere('vehicle.approvalStatus = :status', {
        status: ApprovalStatus.APPROVED,
      }); // Ensure only approved events are fetched for non admins

    const popularityScores: Array<{ id: number; bookingsCount: string; averageRating: string }> =
      await popularityQuery
        .groupBy('vehicle.id') // Group by listing to perform aggregates
        .orderBy('COUNT(booking.id)', 'DESC') // Prioritize listings with more bookings
        .addOrderBy('COALESCE(AVG(review.stars), 0)', 'DESC') // Then, prioritize by higher average rating
        .limit(TOP_N_POPULAR) // Get only the top N popular listing IDs
        .getRawMany(); // getRawMany returns an array of plain objects

    const vehicleIds = popularityScores.map((score) => score.id);

    // If no popular listings are found, return an empty response
    if (vehicleIds.length === 0) return [];

    // Step 2: Fetch the full ListingEntity objects for the identified popular IDs
    const vehicles = await this.createQueryBuilder('vehicle')
      .leftJoinAndSelect('vehicle.host', 'host')
      .leftJoinAndSelect('vehicle.amenities', 'amenities')
      .leftJoinAndSelect('vehicle.type', 'type')
      .leftJoinAndSelect('vehicle.images', 'images')
      .where('vehicle.id IN (:...vehicleIds)', { vehicleIds })
      .andWhere('vehicle.deleted = :deleted', { deleted: false }) // Ensure only non-deleted listings are fetched
      .getMany();

    // Step 3: Create a map for quick lookup of average ratings from the popularityScores
    const ratingMap = new Map<number, number>();
    popularityScores.forEach((score) => ratingMap.set(score.id, parseFloat(score.averageRating)));

    // Step 4: Order the listings by popularity and attach the averageRating
    const orderedVehicleWithRatings = vehicleIds
      .map((id) => {
        const vehicle = vehicles.find((l) => l.id === id);
        if (vehicle) {
          return {
            ...vehicle,
            rating: ratingMap.get(id) || 0, // Attach the rating, default to 0 if not found (shouldn't happen here)
          };
        }
        return null;
      })
      .filter(Boolean) as VehicleWithAverageRating[]; // Filter out any nulls and cast

    return orderedVehicleWithRatings;
  }

  async countByApprovalStatusAggregated(): Promise<{
    totalVehicles: number;
    pendingVehicles: number;
    approvedVehicles: number;
    rejectedVehicles: number;
  }> {
    const row = await this.createQueryBuilder('vehicle')
      .select('COUNT(*)', 'totalVehicles')
      .addSelect('COUNT(*) FILTER (WHERE vehicle.approvalStatus = :pending)', 'pendingVehicles')
      .addSelect('COUNT(*) FILTER (WHERE vehicle.approvalStatus = :approved)', 'approvedVehicles')
      .addSelect('COUNT(*) FILTER (WHERE vehicle.approvalStatus = :rejected)', 'rejectedVehicles')
      .where('vehicle.deleted = :deleted', { deleted: false })
      .setParameters({
        pending: ApprovalStatus.PENDING,
        approved: ApprovalStatus.APPROVED,
        rejected: ApprovalStatus.REJECTED,
      })
      .getRawOne<{
        totalVehicles: string;
        pendingVehicles: string;
        approvedVehicles: string;
        rejectedVehicles: string;
      }>();

    return {
      totalVehicles: parseInt(row?.totalVehicles || '0'),
      pendingVehicles: parseInt(row?.pendingVehicles || '0'),
      approvedVehicles: parseInt(row?.approvedVehicles || '0'),
      rejectedVehicles: parseInt(row?.rejectedVehicles || '0'),
    };
  }

  async topVehicles(limit: number = 5): Promise<
    Array<{
      vehicleId: number;
      title: string;
      brand: string;
      model: string;
      city: string;
      state: string;
      bookingsCount: number;
      totalRevenue: number;
      averageRating: number;
    }>
  > {
    const rows = await this.createQueryBuilder('vehicle')
      .leftJoin('vehicle.bookings', 'booking')
      .leftJoin('booking.transactions', 'transaction')
      .select('vehicle.id', 'vehicleId')
      .addSelect("COALESCE(vehicle.brand || ' ' || vehicle.model, vehicle.plateNumber)", 'title')
      .addSelect('vehicle.brand', 'brand')
      .addSelect('vehicle.model', 'model')
      .addSelect('vehicle.city', 'city')
      .addSelect('vehicle.state', 'state')
      .addSelect('COUNT(booking.id)', 'bookingsCount')
      .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalRevenue')
      .addSelect('COALESCE(AVG(vehicle.averageRating), 0)', 'averageRating')
      .where('vehicle.deleted = :deleted', { deleted: false })
      .andWhere('vehicle.approvalStatus = :approved', { approved: ApprovalStatus.APPROVED })
      .andWhere('transaction.status IS NULL OR transaction.status = :success', {
        success: 'success',
      })
      .groupBy('vehicle.id')
      .orderBy('COUNT(booking.id)', 'DESC')
      .addOrderBy('COALESCE(SUM(transaction.amount), 0)', 'DESC')
      .limit(limit)
      .getRawMany<{
        vehicleId: number;
        title: string;
        brand: string;
        model: string;
        city: string;
        state: string;
        bookingsCount: string;
        totalRevenue: string;
        averageRating: string;
      }>();

    return rows.map((r) => ({
      vehicleId: Number(r.vehicleId),
      title: r.title,
      brand: r.brand,
      model: r.model,
      city: r.city,
      state: r.state,
      bookingsCount: parseInt(r.bookingsCount || '0'),
      totalRevenue: parseFloat(r.totalRevenue || '0'),
      averageRating: parseFloat(r.averageRating || '0'),
    }));
  }

  async vehiclesByStateCounts(): Promise<Array<{ state: string; count: number }>> {
    const rows = await this.createQueryBuilder('vehicle')
      .select('vehicle.state', 'state')
      .addSelect('COUNT(*)', 'count')
      .where('vehicle.deleted = :deleted', { deleted: false })
      .andWhere('vehicle.approvalStatus = :approved', { approved: ApprovalStatus.APPROVED })
      .andWhere('vehicle.state IS NOT NULL')
      .groupBy('vehicle.state')
      .orderBy('COUNT(*)', 'DESC')
      .getRawMany<{ state: string; count: string }>();

    return rows.map((r) => ({ state: r.state, count: parseInt(r.count || '0') }));
  }
}
