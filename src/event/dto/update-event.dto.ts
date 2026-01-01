import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from 'class-validator';
import { PricePeriodEnum } from 'src/db/entities/listing.entity';
import { Type } from 'class-transformer';

export class UpdateEventDTO {
  @ApiPropertyOptional({
    description: 'Title of the event',
    example: 'Summer Music Festival',
  })
  @IsOptional()
  @IsString()
  title?: string;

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

  @ApiPropertyOptional({ description: 'Full address of the event', example: '123 Main St' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: 'City where the event is located', example: 'Los Angeles' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({ description: 'State where the event is located', example: 'CA' })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiPropertyOptional({ description: 'Latitude of the event location', example: 34.052235 })
  @IsOptional()
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({ description: 'Longitude of the event location', example: -118.243683 })
  @IsOptional()
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({ description: 'Price of the event ticket', example: 75.0, type: Number })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  price?: number;

  @ApiPropertyOptional({
    description: 'Period for the price (e.g., NIGHT, MONTH, YEAR)',
    enum: PricePeriodEnum,
    example: PricePeriodEnum.NIGHT,
  })
  @IsEnum(PricePeriodEnum)
  @IsOptional()
  pricePeriod?: PricePeriodEnum;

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

  @ApiPropertyOptional({ description: 'Event Type ID', type: Number })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  typeId?: number;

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
