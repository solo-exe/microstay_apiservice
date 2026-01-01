import {
  Injectable,
  Logger,
  BadRequestException,
  UnauthorizedException,
  NotImplementedException,
} from '@nestjs/common';
import {
  DataSource,
  Between,
  LessThanOrEqual,
  MoreThanOrEqual,
  FindOptionsWhere,
  Not,
} from 'typeorm';

import { BookingRepository } from 'src/db/repositories/booking.repository';
import { BookingProfileRepository } from 'src/db/repositories/booking-profile.repository';
import { ListingRepository } from 'src/db/repositories/listing.repository';
import { VehicleRepository } from 'src/db/repositories/vehicle.repository';
import { EventRepository } from 'src/db/repositories/event.repository';
import { TransactionRepository } from 'src/db/repositories/transaction.repository';
import { PAYMENT_SERVICE, PaymentService } from 'src/payment/payment.service';
import { Inject } from '@nestjs/common';
import { EmailService } from 'src/email/email.service';
import { BookingEntity, BookingStatus, BookingType } from 'src/db/entities/booking.entity';
import { PricePeriodEnum } from 'src/db/entities/listing.entity';
import { toNearest } from 'src/helpers';
import { BookableEntity, BookingProvider, PaymentDistribution } from './booking-provider.service';

import { config as appConfig } from 'src/config/app.config';
const config = appConfig();
@Injectable()
export abstract class DefaultBookingProvider implements BookingProvider {
  protected readonly logger: Logger;

  abstract readonly type: BookingType;

  constructor(
    protected readonly dataSource: DataSource,
    protected readonly bookingRepo: BookingRepository,
    protected readonly bookingProfileRepo: BookingProfileRepository,
    protected readonly listingRepo: ListingRepository,
    protected readonly vehicleRepo: VehicleRepository,
    protected readonly eventRepo: EventRepository,
    protected readonly transactionRepo: TransactionRepository,
    @Inject(PAYMENT_SERVICE)
    protected readonly paymentService: PaymentService,
    protected readonly emailService: EmailService,
  ) {
    this.logger = new Logger(DefaultBookingProvider.name);
  }

  computeAmountDue(
    toBook: BookableEntity,
    purchaseUnits: number,
    useToNearest: boolean = false,
  ): { amountDue: number; securityDeposit: number; basePrice: number } {
    let amountDue = 0;
    let securityDeposit = 0;
    let basePrice = 0;

    if (purchaseUnits && purchaseUnits > 0) {
      basePrice = +toBook.price * +purchaseUnits;
      amountDue = useToNearest ? toNearest(basePrice) : Math.ceil(basePrice);
    }

    if (toBook.securityDeposit && toBook.securityDeposit > 0) {
      securityDeposit = Number(toBook.securityDeposit);
      amountDue += securityDeposit;
    }

    return { amountDue, securityDeposit, basePrice };
  }

  async checkClashingBookings(booking: BookingEntity) {
    const baseQuery: Partial<FindOptionsWhere<BookingEntity>> = {
      status: BookingStatus.CONFIRMED,
      id: Not(booking.id),
    };
    if (booking.type === BookingType.LISTING) {
      baseQuery.listingId = booking.listingId;
    } else if (booking.type === BookingType.VEHICLE) {
      baseQuery.vehicleId = booking.vehicleId;
    } else if (booking.type === BookingType.EVENT) {
      baseQuery.eventId = booking.eventId;
    }
    const conflictingBookings = await this.bookingRepo.find({
      where: [
        {
          ...baseQuery,
          startDateTime: Between(booking.startDateTime, booking.endDateTime),
        },
        {
          ...baseQuery,
          endDateTime: Between(booking.startDateTime, booking.endDateTime),
        },
        {
          ...baseQuery,
          startDateTime: LessThanOrEqual(booking.startDateTime),
          endDateTime: MoreThanOrEqual(booking.endDateTime),
        },
      ],
    });

    if (conflictingBookings.length > 0) {
      this.logger.warn(
        `Conflicting booking found for ${booking.type} during ${booking.startDateTime?.toISOString()} - ${booking.endDateTime?.toISOString()}`,
      );
      throw new Error(
        'The selected dates are no longer available. Another booking has been confirmed for part or all of this period.',
      );
    }
  }

  validatePrePaymentCommon(
    booking: BookingEntity,
    user: { id: number },
    config: {
      noun: 'Booking' | 'Rental';
      confirmedMsg?: string; // fallback constructed from noun if not provided
      cancelledMsg?: string; // fallback constructed from noun if not provided
      rejectedActor?: 'seller' | 'provider'; // used to build rejected message
      periodUnitsMsg?: string; // full sentence for period units error
    },
  ): void {
    // Authorization
    if (booking.buyerId !== user.id) {
      throw new UnauthorizedException(
        'You are not authorized to initiate payment for this booking.',
      );
    }

    // Status checks
    if (booking.status !== BookingStatus.PENDING) {
      const nounLower = config.noun.toLowerCase();
      const confirmed = config.confirmedMsg || `This ${nounLower} is already confirmed.`;
      const cancelled =
        config.cancelledMsg || `This ${nounLower} has been cancelled and cannot be paid for.`;
      const rejectedActor = config.rejectedActor || 'seller';
      const rejected = `This ${nounLower} has been rejected by the ${rejectedActor}.`;

      if (booking.status === BookingStatus.CONFIRMED) throw new BadRequestException(confirmed);
      if (booking.status === BookingStatus.CANCELLED) throw new BadRequestException(cancelled);
      if (booking.status === BookingStatus.REJECTED) throw new BadRequestException(rejected);
      throw new BadRequestException(
        `Payment cannot be initiated for a booking with status: ${booking.status}.`,
      );
    }

    // Amount due
    const amountMsg = `${config.noun} amount due is missing or invalid.`;
    if (!booking.amountDue || booking.amountDue <= 0) {
      throw new BadRequestException(amountMsg);
    }

    // Period units
    if (!booking.periodUnits || booking.periodUnits <= 0) {
      const defaultPeriodMsg =
        config.noun === 'Rental'
          ? 'Rental period specifications are missing or invalid.'
          : config.noun === 'Booking'
            ? 'Booking period units are missing or invalid.'
            : 'Booking period units are missing or invalid.';
      throw new BadRequestException(config.periodUnitsMsg || defaultPeriodMsg);
    }
  }

  async validateBookingInput(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    input: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _bookingPeriod: PricePeriodEnum,
  ): Promise<any> {
    throw new NotImplementedException();
  }

  getPaymentDistribution(booking: BookingEntity): PaymentDistribution {
    if (booking.type === BookingType.LISTING) {
      if (!booking.listing) throw new Error('Could not fetch payment distribution');
      const stayType = booking.listing.stayDurationType;
      return config.purchaseSettings[booking.type][stayType];
    }
    return config.purchaseSettings[booking.type] as PaymentDistribution;
  }
}
