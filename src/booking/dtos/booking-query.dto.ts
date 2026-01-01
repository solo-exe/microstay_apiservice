import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';

import { BookingStatus, BookingType } from 'src/db/entities/booking.entity';
import { PaginationDTO } from 'src/shared/pagination.dto';

export class BookingsQueryDTO extends PaginationDTO {
  @ApiPropertyOptional({ description: 'Filter by listing ID', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  listingId?: number;

  @ApiPropertyOptional({ description: 'Filter by listing ID', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  vehicleId?: number;

  @ApiPropertyOptional({ description: 'Filter by listing ID', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  eventId?: number;

  @ApiPropertyOptional({ description: 'Filter by booking type', enum: BookingType })
  @IsOptional()
  @IsEnum(BookingType)
  type?: BookingType;

  @ApiPropertyOptional({ description: 'Filter by booking status', enum: BookingStatus })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @ApiPropertyOptional({ description: 'Filter by reference number' })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiPropertyOptional({ description: 'Filter by minimum amount due', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minAmountDue?: number;

  @ApiPropertyOptional({ description: 'Filter by maximum amount due', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxAmountDue?: number;

  @ApiPropertyOptional({ description: 'Filter by minimum amount paid', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minAmountPaid?: number;

  @ApiPropertyOptional({ description: 'Filter by maximum amount paid', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxAmountPaid?: number;

  @ApiPropertyOptional({ description: 'Filter by check-in date (ISO string)' })
  @IsOptional()
  @IsDateString()
  startDateTime?: string;

  @ApiPropertyOptional({ description: 'Filter by check-out date (ISO string)' })
  @IsOptional()
  @IsDateString()
  endDateTime?: string;

  @ApiPropertyOptional({ description: 'Filter by confirmation date (ISO string)' })
  @IsOptional()
  @IsString()
  confirmationDate?: string;

  @ApiPropertyOptional({ description: 'Filter by minimum purchase units', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  minPurchaseUnits?: number;

  @ApiPropertyOptional({ description: 'Filter by maximum purchase units', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxPurchaseUnits?: number;
}

export class AdminBookingsQueryDTO extends BookingsQueryDTO {
  @ApiPropertyOptional({ description: 'Filter by host ID', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  hostId?: number;

  @ApiPropertyOptional({ description: 'Filter by buyer ID', type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  buyerId?: number;
}
