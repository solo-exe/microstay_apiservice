import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { DefaultBookingProvider } from './default-booking.provider';
import { CreateBookingDTO } from '../dtos/create-booking.dto';
import { PricePeriodEnum } from 'src/db/entities/listing.entity';
import { BookingEntity, BookingType } from 'src/db/entities/booking.entity';
import { UserEntity } from 'src/db/entities/user.entity';
import { EventEntity } from 'src/db/entities/event.entity';
import { BookingProvider } from './booking-provider.service';

@Injectable()
export class EventBookingProvider extends DefaultBookingProvider implements BookingProvider {
  readonly type = BookingType.EVENT as const;

  async loadBookable(input: CreateBookingDTO): Promise<EventEntity> {
    if (!input.eventId)
      throw new BadRequestException('Event ID is required for booking type "event".');
    const event = await this.eventRepo.findOne({
      where: { id: input.eventId },
      relations: ['images'],
    });
    if (!event) throw new NotFoundException('Event not found.');
    return event;
  }

  async validateBookingInput(
    input: CreateBookingDTO,
    bookingPeriod: PricePeriodEnum,
  ): Promise<CreateBookingDTO> {
    const { startDateTime, periodUnits, units, profile } = input;
    const guestCount = profile?.guestCount;
    if (startDateTime) {
      const eventDate = new Date(startDateTime);
      const todayOnly = new Date(new Date().toDateString());
      if (eventDate < todayOnly) throw new BadRequestException('Event date cannot be in the past.');
    }
    if (periodUnits && periodUnits < 1)
      throw new BadRequestException(`Event period must be at least 1 ${bookingPeriod}`);
    if (units && units < 1)
      throw new BadRequestException('Number of purchase units must be at least 1');
    if (guestCount && guestCount < 1)
      throw new BadRequestException('Number of participants must be at least 1');
    return input;
  }

  async validateCreateInput(
    input: CreateBookingDTO,
    toBook: EventEntity,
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
    return this.validateBookingInput(update as CreateBookingDTO, booking.event.pricePeriod);
  }

  async validatePrePayment(booking: BookingEntity, user: UserEntity): Promise<void> {
    await this.validateBookingInput(
      {
        ...booking,
        eventId: booking.eventId,
        profile: { ...booking.profile },
      } as any,
      booking.event.pricePeriod,
    );
    this.validatePrePaymentCommon(booking, user, { noun: 'Booking' });
    if (!booking.startDateTime)
      throw new BadRequestException('Event date is required for payment.');
  }

  async adjustUnitsOnConfirm(toBook: EventEntity, booking: BookingEntity): Promise<void> {
    await this.eventRepo.updateAvailableUnits(
      toBook.id,
      toBook.currentAvailableUnits - booking.units,
    );
  }

  async sendConfirmationEmails(
    toBook: EventEntity,
    booking: BookingEntity,
    user: UserEntity,
  ): Promise<void> {
    this.emailService
      .sendEventBookingConfirmation({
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
