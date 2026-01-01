import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

import { BookingStatus, BookingType } from 'src/db/entities/booking.entity';
import { PricePeriodEnum } from 'src/db/entities/listing.entity';
import { ListingResDTO } from 'src/listing/dto/create-listing.dto';
import { BookingProfileDTO } from './create-booking.dto';
import { VehicleResDTO } from 'src/vehicle/dto/create-vehicle.dto';
import { EventResDTO } from 'src/event/dto/create-event.dto';

export class BookingResponseDTO {
  constructor(partial: Partial<BookingResponseDTO>) {
    Object.assign(this, partial);
  }

  @ApiProperty({ description: 'Booking ID' })
  @Expose()
  id: number;

  @ApiProperty({ description: 'Booking reference number' })
  @Expose()
  reference: string;

  @ApiProperty({ description: 'Listing ID' })
  @Expose()
  listingId: number;

  @ApiProperty({ description: 'Host ID' })
  @Expose()
  hostId: number;

  @ApiProperty({ description: 'Buyer ID' })
  @Expose()
  buyerId: number;

  @ApiProperty({ description: 'Booking status', enum: BookingStatus })
  @Expose()
  status: BookingStatus;

  @ApiProperty({ description: 'Number of purchase units' })
  @Expose()
  periodUnits: number;

  @ApiProperty({ description: 'Purchase period', enum: PricePeriodEnum })
  @Expose()
  purchasePeriod: PricePeriodEnum;

  @ApiProperty({ description: 'Number of listing units booked' })
  @Expose()
  units: number;

  @ApiProperty({ description: 'Amount due' })
  @Expose()
  @Transform(({ value }) => parseFloat(value))
  amountDue: number;

  @ApiProperty({ description: 'Security Deposit' })
  @Expose()
  @Transform(({ value }) => parseFloat(value))
  securityDeposit: number;

  @ApiProperty({ description: 'Base price' })
  @Expose()
  @Transform(({ value }) => parseFloat(value))
  basePrice: number;

  // LISTING PROPS
  @ApiProperty({ description: '6 digit code to be provided to seller at checkin', type: String })
  @Expose()
  checkInCode: string;

  // VEHICLE PROPS
  @ApiProperty({ description: 'Drop-off location' })
  @Expose()
  dropOffLocation: string;

  @ApiProperty({ description: 'Pick-up location' })
  @Expose()
  pickUpLocation: string;

  // EVENT PROPS

  @ApiProperty({ description: 'Amount paid' })
  @Expose()
  @Transform(({ value }) => parseFloat(value))
  amountPaid: number;

  @ApiProperty({ description: 'System share amount' })
  @Transform(({ value }) => parseFloat(value))
  systemShare: number;

  @ApiProperty({ description: 'Seller share amount' })
  @Transform(({ value }) => parseFloat(value))
  sellerShare: number;

  @ApiProperty({ description: 'Check-in date' })
  @Expose()
  @Transform(({ value }) => new Date(value)?.toISOString())
  startDateTime: Date;

  @ApiProperty({ description: 'Check-out date' })
  @Expose()
  @Transform(({ value }) => new Date(value)?.toISOString())
  endDateTime: Date;

  @ApiProperty({ description: 'Confirmation date' })
  @Expose()
  @Transform(({ value }) => value?.toISOString())
  confirmationDate: Date;

  // Related entities
  @ApiProperty({ description: 'Host information' })
  @Expose()
  host: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };

  @ApiProperty({ description: 'Buyer information' })
  @Expose()
  buyer: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };

  @ApiProperty({ description: 'Listing information' })
  @Expose()
  listing?: ListingResDTO;

  @ApiProperty({ description: 'Vehicle information' })
  @Expose()
  vehicle?: VehicleResDTO;

  @ApiProperty({ description: 'Vehicle information' })
  @Expose()
  event?: EventResDTO;

  @ApiProperty({ name: 'profile', description: 'Booking profile information' })
  @Expose()
  profile: BookingProfileDTO;

  @ApiProperty({ description: 'Booking Type', name: 'type' })
  @Expose()
  type: BookingType;
}
