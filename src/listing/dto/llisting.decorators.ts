import { applyDecorators } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';

import { PricePeriodEnum, StayDurationTypeEnum } from 'src/db/entities/listing.entity';

export function SwaggerListingFilterDecorator() {
  const decorators = [
    ApiQuery({ name: 'hostId', required: false, type: Number, description: 'Filter by host ID' }),
    ApiQuery({ name: 'city', required: false, type: String, description: 'Filter by city' }),
    ApiQuery({ name: 'state', required: false, type: String, description: 'Filter by state' }),
    ApiQuery({ name: 'minPrice', required: false, type: Number, description: 'Minimum price' }),
    ApiQuery({ name: 'maxPrice', required: false, type: Number, description: 'Maximum price' }),
    ApiQuery({
      name: 'pricePeriod',
      required: false,
      enum: PricePeriodEnum,
      description: 'Filter by price period',
    }),
    ApiQuery({
      name: 'stayDurationType',
      required: false,
      enum: StayDurationTypeEnum,
      description: 'Filter by stay duration type',
    }),
    ApiQuery({
      name: 'bedroomCountMin',
      required: false,
      type: Number,
      description: 'Minimum number of bedrooms',
    }),
    ApiQuery({
      name: 'bedroomCountMax',
      required: false,
      type: Number,
      description: 'Maximum number of bedrooms',
    }),
    ApiQuery({
      name: 'bathroomCountMin',
      required: false,
      type: Number,
      description: 'Minimum number of bathrooms',
    }),
    ApiQuery({
      name: 'bathroomCountMax',
      required: false,
      type: Number,
      description: 'Maximum number of bathrooms',
    }),
    ApiQuery({
      name: 'amenityIds',
      required: false,
      type: Array,
      description: 'An array of amenity IDs to filter by',
    }),
    ApiQuery({
      name: 'occupied',
      required: false,
      type: Boolean,
      description: 'Filter by occupied status',
    }),
  ];
  return applyDecorators(...decorators);
}
