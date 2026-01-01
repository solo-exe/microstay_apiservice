import { BookingEntity, BookingType } from 'src/db/entities/booking.entity';
import { ListingEntity, PricePeriodEnum } from 'src/db/entities/listing.entity';
import { VehicleEntity } from 'src/db/entities/vehicle.entity';
import { EventEntity } from 'src/db/entities/event.entity';
import { CreateBookingDTO } from '../dtos/create-booking.dto';

export type BookableEntity = ListingEntity | VehicleEntity | EventEntity;

export interface PaymentDistribution {
  systemShare: number;
  sellerShare: number;
}

export interface BookingProvider {
  readonly type: BookingType;

  computeAmountDue(
    toBook: BookableEntity,
    purchaseUnits: number,
    useToNearest: boolean,
  ): { amountDue: number; securityDeposit: number; basePrice: number };

  checkClashingBookings(booking: BookingEntity): Promise<void>;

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
  ): void;

  validateBookingInput(
    input: CreateBookingDTO,
    _bookingPeriod: PricePeriodEnum,
  ): Promise<CreateBookingDTO>;

  getPaymentDistribution(booking: BookingEntity): PaymentDistribution;
}
