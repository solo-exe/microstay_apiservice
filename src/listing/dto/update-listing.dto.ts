import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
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
import { PricePeriodEnum, StayDurationTypeEnum } from 'src/db/entities/listing.entity';
import { Type } from 'class-transformer';

export class UpdateListingDTO {
  @ApiPropertyOptional({
    description: 'Title of the listing',
    example: 'A Cozy Stay',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    description: 'Whether the listing is currently occupied',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  occupied?: boolean;

  @ApiProperty({
    description: 'Type of stay duration (e.g., SHORT_STAY, LONG_STAY)',
    enum: StayDurationTypeEnum,
    example: StayDurationTypeEnum.SHORT_STAY,
  })
  @IsEnum(StayDurationTypeEnum)
  @IsOptional()
  stayDurationType?: StayDurationTypeEnum;

  @ApiPropertyOptional({
    description: 'Cancellation fee for the listing',
    example: 50.0,
    type: Number,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  cancellationFee?: number;

  @ApiPropertyOptional({
    description: 'Inspection fee for the listing',
    example: 20.0,
    type: Number,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  inspectionFee?: number;

  @ApiPropertyOptional({
    description: 'Security deposit for the listing',
    example: 200.0,
    type: Number,
    default: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  securityDeposit?: number;

  @ApiPropertyOptional({ description: 'Number of bedrooms', example: 2, type: Number })
  @IsOptional()
  @IsInt()
  @Min(0)
  bedroomCount?: number;

  @ApiPropertyOptional({ description: 'Number of bathrooms', example: 1, type: Number })
  @IsOptional()
  @IsInt()
  @Min(0)
  bathroomCount?: number;

  @ApiPropertyOptional({
    description: 'Detailed description of the listing',
    example: 'A cozy apartment near the church.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Full address of the listing', example: '123 Main St' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'City where the listing is located', example: 'Los Angeles' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiProperty({ description: 'State where the listing is located', example: 'CA' })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiPropertyOptional({ description: 'Latitude of the listing location', example: 34.052235 })
  @IsOptional()
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({ description: 'Longitude of the listing location', example: -118.243683 })
  @IsOptional()
  @IsLongitude()
  longitude?: number;

  @ApiProperty({ description: 'Price of the listing', example: 150.0, type: Number })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  price?: number;

  @ApiProperty({
    description: 'Period for the price (e.g., NIGHT, MONTH, YEAR)',
    enum: PricePeriodEnum,
    example: PricePeriodEnum.NIGHT,
  })
  @IsEnum(PricePeriodEnum)
  @IsOptional()
  pricePeriod?: PricePeriodEnum;

  @ApiPropertyOptional({
    description: 'IDs of amenities associated with the listing',
    type: [Number],
    example: [1, 2, 3],
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  amenityIds?: number[];

  @ApiPropertyOptional({
    description: 'An array of fully-qualified URLs for the listing images.',
    type: [String],
    example: ['https://example.com/images/image1.jpg', 'https://example.com/images/image2.png'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsUrl({}, { each: true })
  listingImages?: string[];

  @ApiProperty({ description: 'Listing Type ID', type: Number })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  typeId?: number;

  @ApiPropertyOptional({
    description: 'Maximum number of units available for booking',
    example: 5,
    type: Number,
    default: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  maxAvailableUnits?: number;

  @ApiPropertyOptional({
    description: 'Current number of units available for booking',
    example: 3,
    type: Number,
    default: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  currentAvailableUnits?: number;
}
