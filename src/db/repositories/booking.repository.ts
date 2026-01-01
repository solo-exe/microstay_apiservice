import { DataSource, SelectQueryBuilder } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository, PaginatedResponse } from './base.repository';
import { BookingEntity, BookingStatus, BookingType } from '../entities/booking.entity';
import { AdminBookingsQueryDTO } from 'src/booking/dtos/booking-query.dto';
import { ResponseMetaDTO } from 'src/helpers';

@Injectable()
export class BookingRepository extends BaseRepository<BookingEntity> {
  constructor(private dataSource: DataSource) {
    super(BookingEntity, dataSource);
  }

  async findWithFilters(filters: AdminBookingsQueryDTO): Promise<PaginatedResponse<BookingEntity>> {
    const {
      page = 1,
      limit = 10,
      search,
      hostId,
      buyerId,
      listingId,
      vehicleId,
      eventId,
      type,
      status,
      reference,
      minAmountDue,
      maxAmountDue,
      minAmountPaid,
      maxAmountPaid,
      startDateTime,
      endDateTime,
      confirmationDate,
      minPurchaseUnits,
      maxPurchaseUnits,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = filters;

    const queryBuilder: SelectQueryBuilder<BookingEntity> = this.createQueryBuilder('booking')
      .leftJoinAndSelect('booking.host', 'host')
      .leftJoinAndSelect('booking.profile', 'profile')

      .leftJoinAndSelect('booking.listing', 'listing')
      .leftJoinAndSelect('listing.type', 'listingType')
      .leftJoinAndSelect('listing.images', 'listingImages')

      .leftJoinAndSelect('booking.vehicle', 'vehicle')
      .leftJoinAndSelect('vehicle.type', 'vehicleType')
      .leftJoinAndSelect('vehicle.images', 'vehicleImages')

      .leftJoinAndSelect('booking.event', 'event')
      .leftJoinAndSelect('event.type', 'eventType')
      .leftJoinAndSelect('event.images', 'eventImages')

      // .where('listing.deleted = :deleted', { deleted: false })
      .andWhere('booking.deleted = :deleted', { deleted: false });

    if (typeof search === 'string') {
      queryBuilder.andWhere(
        '(booking.reference ILIKE :search OR host.firstName ILIKE :search OR host.lastName ILIKE :search OR profile.fullName ILIKE :search OR profile.email ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (hostId) {
      queryBuilder.andWhere('booking.hostId = :hostId', { hostId });
    }

    if (buyerId) {
      queryBuilder.andWhere('booking.buyerId = :buyerId', { buyerId });
    }

    if (listingId) {
      queryBuilder.andWhere('booking.listingId = :listingId', { listingId });
    } else if (vehicleId) {
      queryBuilder.andWhere('booking.vehicleId = :vehicleId', { vehicleId });
    } else if (eventId) {
      queryBuilder.andWhere('booking.eventId = :eventId', { eventId });
    }

    if (status) {
      queryBuilder.andWhere('booking.status = :status', { status });
    }

    if (type) {
      queryBuilder.andWhere('booking.type = :type', { type });
    }

    if (reference) {
      queryBuilder.andWhere('booking.reference ILIKE :reference', { reference: `%${reference}%` });
    }

    if (minAmountDue !== undefined) {
      queryBuilder.andWhere('booking.amountDue >= :minAmountDue', { minAmountDue });
    }

    if (maxAmountDue !== undefined) {
      queryBuilder.andWhere('booking.amountDue <= :maxAmountDue', { maxAmountDue });
    }

    if (minAmountPaid !== undefined) {
      queryBuilder.andWhere('booking.amountPaid >= :minAmountPaid', { minAmountPaid });
    }

    if (maxAmountPaid !== undefined) {
      queryBuilder.andWhere('booking.amountPaid <= :maxAmountPaid', { maxAmountPaid });
    }

    if (startDateTime) {
      queryBuilder.andWhere('DATE(booking.startDateTime) >= DATE(:checkInDate)', {
        checkInDate: startDateTime,
      });
    }

    if (endDateTime) {
      queryBuilder.andWhere('DATE(booking.endDateTime) <= DATE(:checkOutDate)', {
        checkOutDate: endDateTime,
      });
    }

    if (confirmationDate) {
      queryBuilder.andWhere('DATE(booking.confirmationDate) = DATE(:confirmationDate)', {
        confirmationDate,
      });
    }

    if (minPurchaseUnits !== undefined) {
      queryBuilder.andWhere('booking.purchaseUnits >= :minPurchaseUnits', { minPurchaseUnits });
    }

    if (maxPurchaseUnits !== undefined) {
      queryBuilder.andWhere('booking.purchaseUnits <= :maxPurchaseUnits', { maxPurchaseUnits });
    }

    const validSortByFields = [
      'id',
      'reference',
      'status',
      'amountDue',
      'amountPaid',
      'checkIn',
      'checkOut',
      'confirmationDate',
      'createdAt',
      'updatedAt',
    ];
    const sortField = validSortByFields.includes(sortBy) ? sortBy : 'createdAt';

    queryBuilder.orderBy(`booking.${sortField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    queryBuilder.skip((page - 1) * limit).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    const pageCount = Math.ceil(total / limit);
    const meta = new ResponseMetaDTO({ total, pageCount, page, limit });

    return { data, meta };
  }

  async findBookingById(id: number): Promise<BookingEntity | null> {
    return this.findOne({
      where: { id, deleted: false },
      relations: [
        'host',
        'buyer',
        'listing',
        'listing.images',
        'listing.type',
        'listing.amenities',

        'vehicle',
        'vehicle.images',
        'vehicle.type',
        'vehicle.amenities',

        'event',
        'event.images',
        'event.type',
        'event.amenities',

        'profile',
        'transactions',
      ],
    });
  }

  async getTotalBookedUnits(toBookId: number, type: BookingType): Promise<number> {
    const result = await this.createQueryBuilder('booking')
      .where(`booking.${type}Id = :toBookId`, { toBookId })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: ['confirmed', 'accepted'],
      })
      .andWhere('booking.deleted = :deleted', { deleted: false })
      .select('SUM(booking.units)', 'total')
      .getRawOne();

    return parseInt(result?.total || '0');
  }

  async getBookingsByListingId(listingId: number): Promise<BookingEntity[]> {
    return this.find({
      where: { listingId, deleted: false },
      relations: ['profile', 'host', 'buyer'],
    });
  }

  async getBookingsToUpdateStatus(): Promise<{
    bookingsToActivate: BookingEntity[];
    bookingsToComplete: BookingEntity[];
  }> {
    const today = new Date();
    const todayString = today.toISOString().split('T')[0]; // Get YYYY-MM-DD format

    // For bookings to activate: find bookings that start today
    // Use DATE() function to handle timezone issues properly
    const bookingsToActivate = await this.createQueryBuilder('booking')
      .leftJoinAndSelect('booking.profile', 'profile')
      .leftJoinAndSelect('booking.host', 'host')
      .leftJoinAndSelect('booking.buyer', 'buyer')
      .leftJoinAndSelect('booking.listing', 'listing')
      .leftJoinAndSelect('booking.event', 'event')
      .leftJoinAndSelect('booking.vehicle', 'vehicle')
      .where('booking.status = :status', { status: BookingStatus.ACCEPTED })
      .andWhere('booking.deleted = :deleted', { deleted: false })
      // .andWhere('booking.startDateTime <= CURRENT_DATE')
      .andWhere('booking.endDateTime <= CURRENT_DATE')
      // .andWhere('booking.endDateTime > CURRENT_DATE')
      .getMany();

    // For bookings to complete: find bookings that end today or earlier
    // Use DATE() function to handle timezone issues properly
    const bookingsToComplete = await this.createQueryBuilder('booking')
      .leftJoinAndSelect('booking.profile', 'profile')
      .leftJoinAndSelect('booking.host', 'host')
      .leftJoinAndSelect('booking.buyer', 'buyer')
      .leftJoinAndSelect('booking.listing', 'listing')
      .leftJoinAndSelect('booking.event', 'event')
      .leftJoinAndSelect('booking.vehicle', 'vehicle')
      .where('booking.status = :status', { status: BookingStatus.ACTIVE })
      .andWhere('booking.deleted = :deleted', { deleted: false })
      // .andWhere('booking.endDateTime <= CURRENT_DATE', { today: todayString })
      .andWhere('booking.endDateTime <= CURRENT_DATE', { today: todayString })
      .getMany();

    const data = {
      bookingsToActivate,
      bookingsToComplete,
    };
    return data;
  }

  async getConfirmedBookings(): Promise<BookingEntity[]> {
    return this.createQueryBuilder('booking')
      .leftJoinAndSelect('booking.host', 'host')
      .leftJoinAndSelect('booking.buyer', 'buyer')
      .where('booking.status = :status', { status: BookingStatus.CONFIRMED })
      .andWhere('booking.deleted = :deleted', { deleted: false })
      .getMany();
  }

  async countAggregatedByStatus(): Promise<{
    totalBookings: number;
    pending: number;
    accepted: number;
    confirmed: number;
    active: number;
    completed: number;
    cancelled: number;
    rejected: number;
  }> {
    const qb = this.createQueryBuilder('booking')
      .select('COUNT(*)', 'totalBookings')
      .addSelect('COUNT(*) FILTER (WHERE booking.status = :pending)', 'pending')
      .addSelect('COUNT(*) FILTER (WHERE booking.status = :accepted)', 'accepted')
      .addSelect('COUNT(*) FILTER (WHERE booking.status = :confirmed)', 'confirmed')
      .addSelect('COUNT(*) FILTER (WHERE booking.status = :active)', 'active')
      .addSelect('COUNT(*) FILTER (WHERE booking.status = :completed)', 'completed')
      .addSelect('COUNT(*) FILTER (WHERE booking.status = :cancelled)', 'cancelled')
      .addSelect('COUNT(*) FILTER (WHERE booking.status = :rejected)', 'rejected')
      .where('booking.deleted = :deleted', { deleted: false })
      .setParameters({
        pending: BookingStatus.PENDING,
        accepted: BookingStatus.ACCEPTED,
        confirmed: BookingStatus.CONFIRMED,
        active: BookingStatus.ACTIVE,
        completed: BookingStatus.COMPLETED,
        cancelled: BookingStatus.CANCELLED,
        rejected: BookingStatus.REJECTED,
      });

    const row = (await qb.getRawOne<{
      totalBookings: string;
      pending: string;
      accepted: string;
      confirmed: string;
      active: string;
      completed: string;
      cancelled: string;
      rejected: string;
    }>()) || {
      totalBookings: '0',
      pending: '0',
      accepted: '0',
      confirmed: '0',
      active: '0',
      completed: '0',
      cancelled: '0',
      rejected: '0',
    };

    return {
      totalBookings: parseInt(row.totalBookings || '0'),
      pending: parseInt(row.pending || '0'),
      accepted: parseInt(row.accepted || '0'),
      confirmed: parseInt(row.confirmed || '0'),
      active: parseInt(row.active || '0'),
      completed: parseInt(row.completed || '0'),
      cancelled: parseInt(row.cancelled || '0'),
      rejected: parseInt(row.rejected || '0'),
    };
  }

  async dailyBookings(from: Date, to: Date): Promise<Array<{ date: string; value: number }>> {
    const rows = await this.createQueryBuilder('booking')
      .select("TO_CHAR(DATE_TRUNC('day', booking.createdAt), 'YYYY-MM-DD')", 'date')
      .addSelect('COUNT(*)', 'value')
      .where('booking.deleted = :deleted', { deleted: false })
      .andWhere('booking.createdAt BETWEEN :from AND :to', { from, to })
      .groupBy("DATE_TRUNC('day', booking.createdAt)")
      .orderBy("DATE_TRUNC('day', booking.createdAt)", 'ASC')
      .getRawMany<{ date: string; value: string }>();

    return rows.map((r) => ({ date: r.date, value: parseInt(r.value || '0') }));
  }
}
