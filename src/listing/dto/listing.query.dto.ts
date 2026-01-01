import { ApiPropertyOptional, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { SellerProfileType } from 'src/db/entities/agent-profile.entity';

import { PricePeriodEnum, StayDurationTypeEnum } from 'src/db/entities/listing.entity';
import { PaginationDTO } from 'src/shared/pagination.dto';
import { ApprovalStatus } from 'src/shared/types';

export class StayDurationQueryDTO {
  @ApiPropertyOptional({ description: 'Filter by stay duration type' })
  @IsOptional()
  @IsEnum(StayDurationTypeEnum)
  stayDurationType?: StayDurationTypeEnum;

  @ApiPropertyOptional({ description: 'Filter by approval status' })
  @IsOptional()
  @IsEnum(ApprovalStatus)
  approvalStatus?: ApprovalStatus;
}

export class ListingsQueryDTO extends IntersectionType(PaginationDTO, StayDurationQueryDTO) {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  hostId?: number;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @IsEnum(PricePeriodEnum)
  pricePeriod?: PricePeriodEnum;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bedroomCountMin?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bedroomCountMax?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bathroomCountMin?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bathroomCountMax?: number;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true, message: 'Each amenity ID must be an integer.' })
  @Type(() => Number)
  amenityIds?: number[];

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  typeId?: number;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean) // Ensure transformation from string "true" or "false"
  occupied?: boolean;
}

export class VehicleQueryDTO extends PaginationDTO {
  @ApiPropertyOptional({
    description: 'Host ID',
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  hostId?: number;

  @ApiPropertyOptional({
    description: 'Seller type',
    type: String,
    enum: SellerProfileType,
  })
  @IsOptional()
  @IsEnum(SellerProfileType)
  sellerType?: SellerProfileType;

  @ApiPropertyOptional({
    description: 'Brand',
    example: 'Toyota',
    type: String,
  })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiPropertyOptional({
    description: 'Model',
    type: String,
  })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional({
    description: 'Year',
    type: Number,
    example: 2023,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  year: number;

  @ApiPropertyOptional({
    description: 'City',
    type: String,
    example: 'Gbagada',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: 'State',
    type: String,
    example: 'Lagos',
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({
    description: 'Minimum price',
    type: Number,
    example: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({
    description: 'Maximum price',
    type: Number,
    example: 1000,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({
    description: 'Price period',
    type: String,
    enum: PricePeriodEnum,
  })
  @IsOptional()
  @IsEnum(PricePeriodEnum)
  pricePeriod?: PricePeriodEnum;

  @ApiPropertyOptional({
    description: 'Type ID',
    type: Number,
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  typeId?: number;
}

export class EventQueryDTO extends PaginationDTO {
  @ApiPropertyOptional({
    name: 'city',
    type: String,
    description: 'Filter by city',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    name: 'state',
    type: String,
    description: 'Filter by state',
  })
  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({
    name: 'maxPrice',
    type: Number,
    description: 'Minimum price filter',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({
    name: 'pricePeriod',
    enum: PricePeriodEnum,
    description: 'Filter by price period',
  })
  @IsOptional()
  @IsEnum(PricePeriodEnum)
  pricePeriod?: PricePeriodEnum;

  @ApiPropertyOptional({
    name: 'typeId',
    type: Number,
    description: 'Filter by event type ID',
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  typeId?: number;

  @ApiPropertyOptional({ description: 'Host Id' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  hostId?: number;

  @ApiPropertyOptional({ description: 'Filter by approval status' })
  @IsOptional()
  @IsEnum(ApprovalStatus)
  approvalStatus?: ApprovalStatus;
}
