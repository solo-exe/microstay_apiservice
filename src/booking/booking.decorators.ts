import { applyDecorators } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';

import { BookingStatus } from 'src/db/entities/booking.entity';

export function SwaggerBookingFilterDecorator() {
  const decorators = [
    ApiQuery({ name: 'hostId', required: false, type: Number, description: 'Filter by host ID' }),
    ApiQuery({ name: 'buyerId', required: false, type: Number, description: 'Filter by buyer ID' }),
    ApiQuery({
      name: 'listingId',
      required: false,
      type: Number,
      description: 'Filter by listing ID',
    }),
    ApiQuery({
      name: 'status',
      required: false,
      enum: BookingStatus,
      description: 'Filter by booking status',
    }),
    ApiQuery({
      name: 'reference',
      required: false,
      type: String,
      description: 'Filter by reference number',
    }),
    // ApiQuery({
    //   name: 'minAmountDue',
    //   required: false,
    //   type: Number,
    //   description: 'Filter by minimum amount due',
    // }),
    // ApiQuery({
    //   name: 'maxAmountDue',
    //   required: false,
    //   type: Number,
    //   description: 'Filter by maximum amount due',
    // }),
    ApiQuery({
      name: 'minAmountPaid',
      required: false,
      type: Number,
      description: 'Filter by minimum amount paid',
    }),
    ApiQuery({
      name: 'maxAmountPaid',
      required: false,
      type: Number,
      description: 'Filter by maximum amount paid',
    }),
    ApiQuery({
      name: 'checkInDate',
      required: false,
      type: String,
      description: 'Filter by check-in date (ISO string)',
    }),
    ApiQuery({
      name: 'checkOutDate',
      required: false,
      type: String,
      description: 'Filter by check-out date (ISO string)',
    }),
    ApiQuery({
      name: 'confirmationDate',
      required: false,
      type: String,
      description: 'Filter by confirmation date (ISO string)',
    }),
    // ApiQuery({
    //   name: 'minPurchaseUnits',
    //   required: false,
    //   type: Number,
    //   description: 'Filter by minimum purchase units',
    // }),
    // ApiQuery({
    //   name: 'maxPurchaseUnits',
    //   required: false,
    //   type: Number,
    //   description: 'Filter by maximum purchase units',
    // }),
  ];
  return applyDecorators(...decorators);
}
