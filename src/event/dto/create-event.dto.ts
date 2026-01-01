import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsEnum,
  IsArray,
  Min,
  IsLatitude,
  IsLongitude,
  IsInt,
  IsUrl,
} from 'class-validator';
import { Expose, Type } from 'class-transformer';

import { PricePeriodEnum } from 'src/db/entities/listing.entity';
import { EventTypeResDTO } from './get-event-type.dto';
import { AmenityResDTO } from 'src/listing/dto/get-amenities.dto';
import { ApprovalStatus } from '../../shared/types';

export class CreateEventDTO {
  @ApiProperty({
    description: 'Title of the event',
    example: 'Summer Music Festival',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the event',
    example: 'A fantastic summer music festival featuring top artists.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Cancellation fee for the event',
    example: 25.0,
    type: Number,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  cancellationFee?: number;

  @ApiPropertyOptional({
    description: 'Security deposit for the event',
    example: 100.0,
    type: Number,
    default: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  securityDeposit?: number;

  @ApiProperty({ description: 'Full address of the event', example: '123 Main St' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ description: 'City where the event is located', example: 'Los Angeles' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ description: 'State where the event is located', example: 'CA' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiPropertyOptional({ description: 'Latitude of the event location', example: 34.052235 })
  @IsOptional()
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({ description: 'Longitude of the event location', example: -118.243683 })
  @IsOptional()
  @IsLongitude()
  longitude?: number;

  @ApiProperty({ description: 'Price of the event ticket', example: 75.0, type: Number })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsNotEmpty()
  price: number;

  @ApiProperty({
    description: 'Period for the price (e.g., NIGHT, MONTH, YEAR)',
    enum: PricePeriodEnum,
    example: PricePeriodEnum.NIGHT,
  })
  @IsEnum(PricePeriodEnum)
  @IsNotEmpty()
  pricePeriod: PricePeriodEnum;

  @ApiPropertyOptional({
    description: 'IDs of amenities associated with the event',
    type: [Number],
    example: [1, 2, 3],
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  amenityIds?: number[];

  @ApiPropertyOptional({
    description: 'An array of fully-qualified URLs for the event images.',
    type: [String],
    example: ['https://example.com/images/event1.jpg', 'https://example.com/images/event2.png'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsUrl({}, { each: true })
  eventImages?: string[];

  @ApiProperty({ description: 'Event Type ID', type: Number })
  @IsNotEmpty()
  @IsInt()
  @Type(() => Number)
  typeId: number;

  @ApiPropertyOptional({
    description: 'Maximum number of tickets available for the event',
    example: 500,
    type: Number,
    default: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  maxAvailableUnits?: number;

  @ApiPropertyOptional({
    description: 'Current number of tickets available for the event',
    example: 450,
    type: Number,
    default: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  currentAvailableUnits?: number;
}

export class ImageResDTO {
  constructor(partial: ImageResDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  id: number;

  @Expose()
  imageUrl: string;

  @Expose()
  isVisible: boolean;

  @Expose()
  type: string;
}

export class EventResDTO {
  constructor(partial: EventResDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty({ description: 'The unique identifier of the event.', example: 1 })
  @Expose()
  id: number;

  @ApiProperty({ description: 'Title of the event.', example: 'Summer Music Festival' })
  @Expose()
  title: string;

  @ApiPropertyOptional({
    description: 'Description of the event.',
    example: 'A fantastic summer music festival.',
  })
  @Expose()
  description: string;

  @ApiPropertyOptional({ description: 'Cancellation fee for the event.', example: 25.0 })
  @Expose()
  cancellationFee: number;

  @ApiPropertyOptional({ description: 'Security deposit for the event.', example: 100.0 })
  @Expose()
  securityDeposit: number;

  @ApiPropertyOptional({ description: 'City of the event.', example: 'Los Angeles' })
  @Expose()
  city: string;

  @ApiPropertyOptional({ description: 'State of the event.', example: 'CA' })
  @Expose()
  state: string;

  @ApiPropertyOptional({ description: 'The original address provided.', example: '123 Main St' })
  @Expose()
  address: string;

  @ApiPropertyOptional({
    description: 'The geocoded and formatted address.',
    example: '123 Main Street, Los Angeles, CA, USA',
  })
  @Expose()
  formattedAddress: string | null;

  @ApiProperty({ description: 'Price of the event ticket.', example: 75.0 })
  @Expose()
  price: number;

  @Expose()
  rating?: number;

  @Expose()
  averageRating?: number;

  @ApiProperty({
    description: 'Period for the price.',
    enum: PricePeriodEnum,
    example: PricePeriodEnum.NIGHT,
  })
  @Expose()
  pricePeriod: PricePeriodEnum;

  @ApiPropertyOptional({
    description: 'IDs of amenities associated with the event.',
    type: [Number],
    example: [1, 2, 3],
  })
  @Expose()
  amenityIds?: number[];

  @ApiPropertyOptional({
    description: 'An array of URLs for the event images.',
    type: [String],
    example: ['https://example.com/images/event1.jpg'],
  })
  @Expose()
  images: ImageResDTO[];

  @ApiProperty({ description: 'The type of the event.', type: () => EventTypeResDTO })
  @Expose()
  type: EventTypeResDTO;

  @ApiProperty({
    description: 'List of amenities for the event.',
    isArray: true,
    type: () => AmenityResDTO,
  })
  @Expose()
  amenities: AmenityResDTO[];

  @ApiPropertyOptional({
    description: 'Maximum number of tickets available for the event.',
    example: 500,
  })
  @Expose()
  maxAvailableUnits: number;

  @ApiPropertyOptional({
    description: 'Current number of tickets available for the event.',
    example: 450,
  })
  @Expose()
  currentAvailableUnits: number;

  @Expose()
  approvalStatus: ApprovalStatus;
}
