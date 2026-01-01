import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsDateString,
  Min,
} from 'class-validator';
import { BookingStatus, BookingType } from 'src/db/entities/booking.entity';
import { PricePeriodEnum } from 'src/db/entities/listing.entity';

export class BookingProfileDTO {
  constructor(partial: BookingProfileDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  id: number;

  @ApiProperty({ example: 'johnDoe@gmail.com', nullable: false })
  @IsEmail()
  @IsNotEmpty()
  @Expose()
  email: string;

  @ApiPropertyOptional({ example: '09077766565' })
  @IsString()
  @IsOptional()
  @Expose()
  phoneNumber: string;

  @ApiProperty({ example: 'John Mike', nullable: false })
  @IsString()
  @IsNotEmpty()
  @Expose()
  fullName: string;

  @ApiProperty({
    description: 'Number of guest staying',
    example: 3,
    type: Number,
  })
  @IsNotEmpty()
  @IsInt()
  @Type(() => Number)
  @Expose()
  guestCount?: number;

  @ApiPropertyOptional({
    description: 'Any special requests for the seller.',
    example: 'I need like 3 azul on standby',
  })
  @Expose()
  @Expose()
  specialRequest?: string;
}

export class BaseBookingDTO {
  constructor(partial: BaseBookingDTO) {
    Object.assign(this, partial);
  }

  @ApiPropertyOptional({
    description: 'Pick-up location',
    type: String,
    example: '123 Main St, Anytown, USA',
  })
  @IsOptional()
  @IsString()
  @Expose()
  pickUpLocation?: string;

  @ApiPropertyOptional({
    description: 'Drop-off location',
    type: String,
    example: '123 Main St, Anytown, USA',
  })
  @IsOptional()
  @IsString()
  @Expose()
  dropOffLocation?: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Check-in date timestamp (ISO 8601).',
    type: String,
    example: '2025-07-07T15:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  startDateTime?: string | Date;

  @Expose()
  @ApiPropertyOptional({
    description: 'Check-out date timestamp (ISO 8601).',
    type: String,
    example: '2025-07-07T15:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  endDateTime?: string | Date;

  @ApiPropertyOptional({ description: 'Listing ID', example: 82, type: Number })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Expose()
  listingId?: number;

  @ApiPropertyOptional({ description: 'Vehicle ID', example: 83, type: Number })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Expose()
  vehicleId?: number;

  @ApiPropertyOptional({ description: 'Event ID', example: 84, type: Number })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Expose()
  eventId?: number;

  @ApiProperty({
    description: 'Booking purchase units, e.g 3 Nights, 4 hours',
    example: 3,
    type: Number,
  })
  @IsNotEmpty()
  @IsInt()
  @Type(() => Number)
  @Expose()
  periodUnits: number;

  @ApiProperty({
    description: 'Number of listing units to book',
    example: 2,
    type: Number,
    default: 1,
  })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  @Expose()
  units: number;

  @Expose()
  @IsOptional()
  @IsEnum(PricePeriodEnum)
  bookingPeriod?: PricePeriodEnum;

  @Expose()
  status?: BookingStatus;

  @Expose()
  confirmationDate: Date;

  @Expose()
  @ApiProperty({ type: BookingProfileDTO })
  @IsObject()
  profile: BookingProfileDTO;

  @Expose()
  @ApiProperty({
    description: 'What the customer wants to book i.e listing, event, or vehicle',
    enum: BookingType,
  })
  @IsNotEmpty()
  @IsEnum(BookingType)
  type: BookingType;
}

export class CreateBookingDTO extends BaseBookingDTO {
  constructor(partial: CreateBookingDTO) {
    super(partial);
    Object.assign(this, partial);
  }
}
