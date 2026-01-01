import { applyDecorators } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { PricePeriodEnum } from 'src/db/entities/listing.entity';
import { FuelTypeEnum, TransmissionEnum } from 'src/db/entities/vehicle.entity';

export function SwaggerVehicleFilterDecorator() {
  const decorators = [
    ApiQuery({ name: 'hostId', required: false, type: Number, description: 'Filter by host ID' }),
    ApiQuery({ name: 'typeId', required: false, type: Number, description: 'Filter by type ID' }),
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
      name: 'transmission',
      required: false,
      enum: TransmissionEnum,
      description: 'Transamission type',
    }),
    ApiQuery({
      name: 'fuelType',
      required: false,
      enum: FuelTypeEnum,
      description: 'Fuel type',
    }),
    ApiQuery({
      name: 'amenityIds',
      required: false,
      type: String,
      description: 'An array of amenity IDs to filter by',
    }),
  ];
  return applyDecorators(...decorators);
}
