import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { DefaultBookingProvider } from './default-booking.provider';
import { CreateBookingDTO } from '../dtos/create-booking.dto';
import { PricePeriodEnum } from 'src/db/entities/listing.entity';
import { BookingEntity, BookingType } from 'src/db/entities/booking.entity';
import { UserEntity } from 'src/db/entities/user.entity';
import { VehicleEntity } from 'src/db/entities/vehicle.entity';

@Injectable()
export class VehicleBookingProvider extends DefaultBookingProvider {
  readonly type = BookingType.VEHICLE as const;

  async loadBookable(input: CreateBookingDTO): Promise<VehicleEntity> {
    if (!input.vehicleId)
      throw new BadRequestException('Vehicle ID is required for booking type "vehicle".');
    const vehicle = await this.vehicleRepo.findOne({
      where: { id: input.vehicleId },
      relations: ['host', 'images'],
    });
    if (!vehicle) throw new NotFoundException('Vehicle not found.');
    return vehicle;
  }

  async validateBookingInput(input: CreateBookingDTO, bookingPeriod: PricePeriodEnum) {
    const { startDateTime, endDateTime, periodUnits, units, profile } = input;
    const guestCount = profile?.guestCount ?? 1;
    if (startDateTime) {
      const pickUpTime = new Date(startDateTime);
      const now = new Date();
      if (pickUpTime < now) throw new BadRequestException('Pick-up date cannot be in the past.');
    }
    if (endDateTime) {
      const dropOffTime = new Date(endDateTime);
      const now = new Date();
      if (dropOffTime < now) throw new BadRequestException('Drop-off date cannot be in the past.');
    }
    if (startDateTime && endDateTime) {
      if (new Date(endDateTime) <= new Date(startDateTime)) {
        throw new BadRequestException('Drop-off date must be after pick-up date.');
      }
    }
    if (periodUnits && periodUnits < 1)
      throw new BadRequestException(`Rental period must be at least 1 ${bookingPeriod}`);
    if (units && units < 1)
      throw new BadRequestException('Number of rental units must be at least 1');
    if (guestCount && guestCount < 1)
      throw new BadRequestException('Number of passengers must be at least 1');
    return input;
  }

  async validateCreateInput(
    input: CreateBookingDTO,
    toBook: VehicleEntity,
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
    return this.validateBookingInput(update as CreateBookingDTO, booking.vehicle.pricePeriod);
  }

  async validatePrePayment(booking: BookingEntity, user: UserEntity): Promise<void> {
    await this.validateBookingInput(
      {
        ...booking,
        vehicleId: booking.vehicleId,
        profile: { ...booking.profile },
      } as any,
      booking.vehicle.pricePeriod,
    );
    this.validatePrePaymentCommon(booking, user, {
      noun: 'Rental',
      rejectedActor: 'provider',
      periodUnitsMsg: 'Rental period specifications are missing or invalid.',
    });

    const { pickUpLocation, dropOffLocation } = booking;
    if (!(pickUpLocation && dropOffLocation))
      throw new BadRequestException(
        'Rental pick-up and drop-off locations must be provided before for payment.',
      );
    if (!booking.startDateTime || !booking.endDateTime)
      throw new BadRequestException('Rental pick-up and drop-off dates are required for payment.');
  }

  async adjustUnitsOnConfirm(toBook: VehicleEntity, booking: BookingEntity): Promise<void> {
    await this.vehicleRepo.updateAvailableUnits(
      toBook.id,
      toBook.currentAvailableUnits - booking.units,
    );
  }

  async sendConfirmationEmails(
    toBook: VehicleEntity,
    booking: BookingEntity,
    user: UserEntity,
  ): Promise<void> {
    await this.emailService.sendVehicleBookingConfirmation({
      address: booking.pickUpLocation ?? '',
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
    });
  }
}
