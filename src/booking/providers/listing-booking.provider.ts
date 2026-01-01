import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { DefaultBookingProvider } from './default-booking.provider';
import { CreateBookingDTO } from '../dtos/create-booking.dto';
import { ListingEntity, PricePeriodEnum } from 'src/db/entities/listing.entity';
import { BookingEntity, BookingType } from 'src/db/entities/booking.entity';
import { UserEntity } from 'src/db/entities/user.entity';

@Injectable()
export class ListingBookingProvider extends DefaultBookingProvider {
  readonly type = BookingType.LISTING as const;

  async loadBookable(input: CreateBookingDTO | BookingEntity): Promise<ListingEntity> {
    if (!input.listingId)
      throw new BadRequestException('Listing ID is required for booking type "listing".');
    const listing = await this.listingRepo.findOne({
      where: { id: input.listingId },
      relations: ['host', 'images'],
    });
    if (!listing) throw new NotFoundException('Listing not found.');
    return listing;
  }

  async validateBookingInput(input: CreateBookingDTO, bookingPeriod: PricePeriodEnum) {
    const { startDateTime, endDateTime, periodUnits, units, profile } = input;
    const guestCount = profile?.guestCount;
    if (startDateTime) {
      const checkInDateOnly = new Date(new Date(startDateTime).toDateString());
      const todayOnly = new Date(new Date().toDateString());
      if (checkInDateOnly < todayOnly) {
        throw new BadRequestException('Check-in date cannot be in the past.');
      }
    }
    if (endDateTime) {
      const checkOutDateOnly = new Date(new Date(endDateTime).toDateString());
      const todayOnly = new Date(new Date().toDateString());
      if (checkOutDateOnly < todayOnly) {
        throw new BadRequestException('Check-out date cannot be in the past.');
      }
    }
    if (startDateTime && endDateTime) {
      if (new Date(endDateTime) <= new Date(startDateTime)) {
        throw new BadRequestException('Check-out date must be after check-in date.');
      }
    }
    if (periodUnits && periodUnits < 1)
      throw new BadRequestException(`Booking period must be at least 1 ${bookingPeriod}`);
    if (units && units < 1)
      throw new BadRequestException('Number of listing units must be at least 1');
    if (guestCount && guestCount < 1)
      throw new BadRequestException('Number of guests must be at least 1');
    return input;
  }

  async validateCreateInput(
    input: CreateBookingDTO,
    toBook: ListingEntity,
  ): Promise<CreateBookingDTO> {
    if (input.units > toBook.currentAvailableUnits) {
      throw new BadRequestException(
        `Only ${toBook.currentAvailableUnits} units available for booking. Requested: ${input.units}`,
      );
    }
    return this.validateBookingInput(input, toBook.pricePeriod);
  }

  async validateUpdateInput(
    update: Partial<CreateBookingDTO>,
    booking: BookingEntity,
  ): Promise<CreateBookingDTO> {
    return this.validateBookingInput(update as CreateBookingDTO, booking.listing.pricePeriod);
  }

  async validatePrePayment(booking: BookingEntity, user: UserEntity): Promise<void> {
    await this.validateBookingInput(
      {
        ...booking,
        listingId: booking.listingId,
        profile: { ...booking.profile },
      } as any,
      booking.listing.pricePeriod,
    );
    this.validatePrePaymentCommon(booking, user, { noun: 'Booking' });

    if (!booking.startDateTime || !booking.endDateTime) {
      throw new BadRequestException(
        'Booking check-in and check-out dates are required for payment.',
      );
    }

    await this.checkClashingBookings(booking);

    if (booking.units > booking.listing.currentAvailableUnits) {
      throw new BadRequestException(
        `Only ${booking.listing.currentAvailableUnits} units available for booking. Requested: ${booking.units}`,
      );
    }
  }

  async adjustUnitsOnConfirm(toBook: ListingEntity, booking: BookingEntity): Promise<void> {
    await this.listingRepo.updateAvailableUnits(
      toBook.id,
      toBook.currentAvailableUnits - booking.units,
    );
  }

  sendConfirmationEmails(toBook: ListingEntity, booking: BookingEntity, user: UserEntity) {
    this.emailService
      .sendListingBookingConfirmation({
        address: toBook.formattedAddress,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        reference: booking.reference,
        checkInCode: booking.checkInCode,
        bookingReference: booking.reference,
        profile: {
          fullName: booking.profile.fullName,
          email: booking.profile.email,
          phoneNumber: booking.profile.phoneNumber,
        },
      })
      .catch(console.error);
  }
}
