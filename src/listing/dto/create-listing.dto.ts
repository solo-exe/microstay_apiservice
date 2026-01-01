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

import { PricePeriodEnum, StayDurationTypeEnum } from 'src/db/entities/listing.entity';
import { ListingTypeResDTO } from './get-listing-type.dto';
import { AmenityResDTO } from './get-amenities.dto';
import { UserProfileDTO } from 'src/auth/auth.dto';
import { ApprovalStatus } from 'src/shared/types';
// import { UserProfileDTO } from 'src/auth/auth.dto';

export class BaseListingDTO {
  @ApiProperty({
    description: 'Title of the listing',
    example: 'A Cozy Stay',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Type of stay duration (e.g., SHORT_STAY, LONG_STAY)',
    enum: StayDurationTypeEnum,
    example: StayDurationTypeEnum.SHORT_STAY,
  })
  @IsEnum(StayDurationTypeEnum)
  @IsNotEmpty()
  stayDurationType: StayDurationTypeEnum;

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
    example: 'A cozy apartment near the beach.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Full address of the listing', example: '123 Main St' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ description: 'City where the listing is located', example: 'Los Angeles' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ description: 'State where the listing is located', example: 'CA' })
  @IsString()
  @IsNotEmpty()
  state: string;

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
  @IsNotEmpty()
  @IsInt()
  @Type(() => Number)
  typeId: number;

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

export class CreateListingDTO extends BaseListingDTO {}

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

export class ListingResDTO {
  constructor(partial: ListingResDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty({ description: 'The unique identifier of the listing.', example: 1 })
  @Expose()
  id: number;

  @ApiProperty({
    description: 'Type of stay duration.',
    enum: StayDurationTypeEnum,
    example: StayDurationTypeEnum.SHORT_STAY,
  })
  @Expose()
  stayDurationType: StayDurationTypeEnum;

  @ApiPropertyOptional({ description: 'Cancellation fee for the listing.', example: 50.0 })
  @Expose()
  cancellationFee: number;

  @ApiPropertyOptional({ description: 'Inspection fee for the listing.', example: 20.0 })
  @Expose()
  inspectionFee: number;

  @ApiPropertyOptional({ description: 'Security deposit for the listing.', example: 200.0 })
  @Expose()
  securityDeposit: number;

  @ApiPropertyOptional({ description: 'Number of bedrooms.', example: 2 })
  @Expose()
  bedroomCount: number;

  @ApiPropertyOptional({ description: 'Number of bathrooms.', example: 1 })
  @Expose()
  bathroomCount: number;

  @ApiPropertyOptional({
    description: 'Detailed description of the listing.',
    example: 'A cozy apartment near the beach.',
  })
  @Expose()
  description: string;

  @ApiPropertyOptional({
    description: 'Title of the listing.',
    example: 'A Cozy Stay',
  })
  @Expose()
  title: string;

  @ApiPropertyOptional({ description: 'The original address provided.', example: '123 Main St' })
  @Expose()
  address: string;

  @ApiPropertyOptional({
    description: 'The geocoded and formatted address.',
    example: '123 Main Street, Los Angeles, CA, USA',
  })
  @Expose()
  formattedAddress: string | null;

  @ApiPropertyOptional({ description: 'City of the listing.', example: 'Los Angeles' })
  @Expose()
  city: string;

  @ApiPropertyOptional({ description: 'State of the listing.', example: 'CA' })
  @Expose()
  state: string;

  @ApiPropertyOptional({ description: 'Latitude of the listing.', example: 34.052235 })
  @Expose()
  latitude: number;

  @ApiPropertyOptional({ description: 'Longitude of the listing.', example: -118.243683 })
  @Expose()
  longitude: number;

  @ApiProperty({ description: 'Price of the listing.', example: 150.0 })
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
    description: 'IDs of amenities associated with the listing.',
    type: [Number],
    example: [1, 2, 3],
  })
  @Expose()
  amenityIds?: number[];

  @ApiPropertyOptional({
    description: 'An array of URLs for the listing images.',
    type: [String],
    example: ['https://example.com/images/image1.jpg'],
  })
  @Expose()
  images: ImageResDTO[];

  @Expose()
  host: UserProfileDTO;

  @ApiProperty({ description: 'The type of the listing.', type: () => ListingTypeResDTO })
  @Expose()
  type: ListingTypeResDTO;

  @ApiProperty({
    description: 'List of amenities for the listing.',
    isArray: true,
    type: () => AmenityResDTO,
  })
  @Expose()
  amenities: AmenityResDTO[];

  @ApiPropertyOptional({
    description: 'Maximum number of units available for booking.',
    example: 5,
  })
  @Expose()
  maxAvailableUnits: number;

  @ApiPropertyOptional({
    description: 'Current number of units available for booking.',
    example: 3,
  })
  @Expose()
  currentAvailableUnits: number;

  @ApiPropertyOptional({
    description: 'Approval status of the listing.',
    enum: ApprovalStatus,
    example: ApprovalStatus.APPROVED,
  })
  @Expose()
  approvalStatus: ApprovalStatus;

  @ApiPropertyOptional({
    description: 'Review comment from admin.',
    example: 'Listing approved after review',
  })
  @Expose()
  reviewComment: string;

  @ApiPropertyOptional({
    description: 'ID of the reviewer (admin).',
    example: 1,
  })
  @Expose()
  reviewerId: number;
}
