import { ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate, IsEmail, IsInt, IsObject, IsOptional, IsString, Min } from 'class-validator';
import { PricePeriodEnum } from 'src/db/entities/listing.entity';

export class UpdateBookingProfileDTO {
  constructor(partial: UpdateBookingProfileDTO) {
    Object.assign(this, partial);
  }

  @ApiPropertyOptional({ example: 'johnDoe@gmail.com' })
  @IsEmail()
  @IsOptional()
  @Expose()
  email?: string;

  @ApiPropertyOptional({ example: '09077766565' })
  @IsString()
  @IsOptional()
  @Expose()
  phoneNumber?: string;

  @ApiPropertyOptional({ example: 'John Mike' })
  @IsString()
  @IsOptional()
  @Expose()
  fullName?: string;

  @ApiPropertyOptional({
    description: 'Number of guest staying',
    example: 3,
    type: Number,
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Expose()
  guestCount?: number;

  @ApiPropertyOptional({
    description: 'Any special requests for the seller.',
    example: 'I need like 3 azul on standby',
  })
  @Expose()
  specialRequest?: string;
}

export class UpdateBookingDTO {
  constructor(partial: UpdateBookingDTO) {
    Object.assign(this, partial);
  }

  @ApiPropertyOptional({
    description: 'Pick-up location',
    type: String,
    example: '123 Main St, Anytown, USA',
  })
  @IsOptional()
  @Expose()
  pickUpLocation?: string;

  @ApiPropertyOptional({
    description: 'Drop-off location',
    type: String,
    example: '123 Main St, Anytown, USA',
  })
  @IsOptional()
  @Expose()
  dropOffLocation?: string;

  @ApiPropertyOptional({
    description: 'Check-in date timestamp (ISO 8601).',
    type: String,
    example: '2025-07-07T15:00:00.000Z',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  @Expose()
  startDateTime?: Date;

  @ApiPropertyOptional({
    description: 'Check-out date timestamp (ISO 8601).',
    type: String,
    example: '2025-07-07T15:00:00.000Z',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  @Expose()
  endDateTime?: Date;

  @ApiPropertyOptional({
    description: 'Booking purchase units, e.g 3 Nights, 4 hours',
    example: 3,
    type: Number,
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Expose()
  periodUnits?: number;

  @ApiPropertyOptional({
    description: 'Number of listing units to book',
    example: 2,
    type: Number,
    default: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  @Expose()
  units?: number;

  @ApiPropertyOptional({
    description: 'Booking purchase period',
    enum: PricePeriodEnum,
    example: PricePeriodEnum.NIGHT,
  })
  @IsOptional()
  @Expose()
  purchasePeriod?: PricePeriodEnum;

  @ApiPropertyOptional({ type: UpdateBookingProfileDTO })
  @IsObject()
  @IsOptional()
  @Expose()
  profile?: UpdateBookingProfileDTO;
}

export class RejectBookingDTO {
  @ApiPropertyOptional({
    description: 'Rejection reason',
    type: String,
    example: 'You are a known fraud',
  })
  @IsOptional()
  @Expose()
  reason?: string;
}
