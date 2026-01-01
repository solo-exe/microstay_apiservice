import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { DataSource, LessThanOrEqual, MoreThan } from 'typeorm';
import * as moment from 'moment';

import { BookingRepository } from 'src/db/repositories/booking.repository';
import { ListingRepository } from 'src/db/repositories/listing.repository';
import {
  BookingEntity,
  BookingStatus,
  BookingType,
  DepositStatus,
} from 'src/db/entities/booking.entity';
import { BookingProfileDTO, CreateBookingDTO } from './dtos/create-booking.dto';
import { BookingsQueryDTO } from './dtos/booking-query.dto';
import { BookingResponseDTO } from './dtos/booking-response.dto';
import { UpdateBookingDTO } from './dtos/update-booking.dto';
import { UserType } from 'src/user/types';
import {
  generateOTP,
  generateReference,
  ResponseDTO,
  ResponseFormatter,
  toNearest,
} from 'src/helpers';
import { UserEntity } from 'src/db/entities/user.entity';
import { ListingEntity } from 'src/db/entities/listing.entity';
import { PAYMENT_SERVICE, PaymentService } from 'src/payment/payment.service';
import { TransactionRepository } from 'src/db/repositories/transaction.repository';
import { TransactionStatus, TransactionEntity } from 'src/db/entities/transaction.entity';
import { EmailService } from 'src/email/email.service';
import { Transactional } from 'src/shared/decorators/transactional.decorator';
import { InitBookingPaymentDTO } from './dtos/init-booking-payment.dto';
import { BookingProfileRepository } from 'src/db/repositories/booking-profile.repository';
import { ImageResDTO, ListingResDTO } from 'src/listing/dto/create-listing.dto';
import { UserProfileDTO } from 'src/auth/auth.dto';
import {
  EventTypeResDTO,
  ListingTypeResDTO,
  VehicleTypeResDTO,
} from 'src/listing/dto/get-listing-type.dto';
import { AmenityResDTO } from 'src/listing/dto/get-amenities.dto';
import { VehicleEntity } from 'src/db/entities/vehicle.entity';
import { EventEntity } from 'src/db/entities/event.entity';
import { VehicleRepository } from 'src/db/repositories/vehicle.repository';
import { EventRepository } from 'src/db/repositories/event.repository';
import { ListingBookingProvider } from './providers/listing-booking.provider';
import { VehicleBookingProvider } from './providers/vehicle-booking.provider';
import { EventBookingProvider } from './providers/event-booking.provider';
import { BookableEntity } from './providers/booking-provider.service';
import { VehicleResDTO } from 'src/vehicle/dto/create-vehicle.dto';
import { EventResDTO } from 'src/event/dto/create-event.dto';
import { TransactionService } from 'src/transaction/transaction.service';
import { DisputeEntity, DisputeStatus } from 'src/db/entities/dispute.entity';

@Injectable()
export class BookingService {
  private readonly logger: Logger;

  constructor(
    private readonly dataSource: DataSource,
    private readonly bookingRepo: BookingRepository,
    private readonly bookingProfileRepo: BookingProfileRepository,
    private readonly listingRepo: ListingRepository,
    private readonly vehicleRepo: VehicleRepository,
    private readonly eventRepo: EventRepository,
    private readonly transactionRepo: TransactionRepository,
    @Inject(PAYMENT_SERVICE)
    private readonly paymentService: PaymentService,
    private readonly emailService: EmailService,
    private readonly listingBookingProvider: ListingBookingProvider,
    private readonly vehicleBookingProvider: VehicleBookingProvider,
    private readonly eventBookingProvider: EventBookingProvider,
    private readonly transactionService: TransactionService,
  ) {
    this.logger = new Logger(BookingService.name);
  }

  private getBookingProvider(type: BookingType) {
    switch (type) {
      case BookingType.LISTING:
        return this.listingBookingProvider;
      case BookingType.VEHICLE:
        return this.vehicleBookingProvider;
      case BookingType.EVENT:
        return this.eventBookingProvider;
      default:
        throw new BadRequestException('Invalid booking type.');
    }
  }

  async browseBookings(
    user: UserEntity,
    query: BookingsQueryDTO,
  ): Promise<ResponseDTO<BookingResponseDTO[]>> {
    let userQuery = {};
    if (user.type == UserType.BUYER) {
      userQuery = { buyerId: user.id };
    }
    if (user.type == UserType.SELLER) userQuery = { hostId: user.id };

    const result = await this.bookingRepo.findWithFilters({ ...query, ...userQuery });

    const data = result.data.map((booking: any) => {
      return new BookingResponseDTO({
        ...booking,
        host: new UserProfileDTO(booking.host),
        profile: new BookingProfileDTO(booking.profile),
        listing: booking.listing
          ? new ListingResDTO({
              ...booking.listing,
              images: booking.listing.images.map((image) => new ImageResDTO(image)),
              type: new ListingTypeResDTO(booking.listing.type),
            })
          : undefined,
        vehicle: booking.vehicle
          ? new VehicleResDTO({
              ...booking.vehicle,
              images: booking.vehicle.images.map((image) => new ImageResDTO(image)),
              type: new VehicleTypeResDTO(booking.vehicle.type),
            })
          : undefined,
        event: booking.event
          ? new EventResDTO({
              ...booking.event,
              images: booking.event.images.map((image) => new ImageResDTO(image)),
              type: new EventTypeResDTO(booking.event.type),
            })
          : undefined,
      });
    });

    return ResponseFormatter.success('Bookings retrieved successfully', data, result.meta);
  }

  async getSingleBooking(id: number): Promise<ResponseDTO<BookingResponseDTO>> {
    const booking = await this.bookingRepo.findBookingById(id);
    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found.`);
    }
    return ResponseFormatter.success(
      'Booking retrieved successfully',
      new BookingResponseDTO({
        ...booking,
        host: new UserProfileDTO(booking.host),
        profile: new BookingProfileDTO(booking.profile),
        listing: booking.listing
          ? new ListingResDTO({
              ...booking.listing,
              images: booking.listing.images.map((image) => new ImageResDTO(image)),
              amenities: booking.listing.amenities.map((amenity) => new AmenityResDTO(amenity)),
              type: new ListingTypeResDTO(booking.listing.type),
            })
          : undefined,
        vehicle: booking.vehicle
          ? new VehicleResDTO({
              ...booking.vehicle,
              images: booking.vehicle.images.map((image) => new ImageResDTO(image)),
              amenities: booking.vehicle.amenities.map((amenity) => new AmenityResDTO(amenity)),
              type: new VehicleTypeResDTO(booking.vehicle.type),
            })
          : undefined,
        event: booking.event
          ? new EventResDTO({
              ...booking.event,
              images: booking.event.images.map((image) => new ImageResDTO(image)),
              amenities: booking.event.amenities.map((amenity) => new AmenityResDTO(amenity)),
              type: new EventTypeResDTO(booking.event.type),
            })
          : undefined,
      }),
    );
  }

  private computeAmountDue(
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

  /**
   * Validates that the booking amount matches the current listing price
   * @param booking - The booking entity
   * @param toBook - The listing entity with current price
   * @throws BadRequestException if amounts don't match
   */
  validateBookingAmountMatch(booking: BookingEntity, toBook: BookableEntity): void {
    const { amountDue } = this.computeAmountDue(toBook, booking.periodUnits);

    if (Math.abs(+booking.amountDue - amountDue) > 0.01) {
      throw new BadRequestException({
        message: `The price for this ${booking.type} has been updated. Please update your booking to get the latest price before proceeding to payment.`,
        code: 'BOOKING_AMOUNT_MISMATCH',
        currentAmount: amountDue,
        bookingAmount: booking.amountDue,
        requiresUpdate: true,
      });
    }
  }

  @Transactional()
  async createBooking(
    user: UserEntity,
    input: CreateBookingDTO,
  ): Promise<ResponseDTO<BookingResponseDTO>> {
    let toBook: BookableEntity | null = null;

    const { listingId, vehicleId, eventId } = input;

    const providedIdsCount = (listingId ? 1 : 0) + (vehicleId ? 1 : 0) + (eventId ? 1 : 0);

    if (providedIdsCount !== 1) {
      throw new BadRequestException('Provide exactly one of listingId, vehicleId, or eventId.');
    }

    const bookingProvider = this.getBookingProvider(input.type);
    toBook = await bookingProvider.loadBookable(input);

    if (!toBook) throw new NotFoundException(`${input.type} not found.`);

    const bookingItemQuery = {
      ...(input.type === BookingType.LISTING
        ? { listingId: toBook.id, type: BookingType.LISTING }
        : input.type === BookingType.VEHICLE
          ? { vehicleId: toBook.id, type: BookingType.VEHICLE }
          : { eventId: toBook.id, type: BookingType.EVENT }),
    };

    // Validate listing units availability
    if (input.units > toBook.currentAvailableUnits) {
      throw new BadRequestException(
        `Only ${toBook.currentAvailableUnits} units available for booking. Requested: ${input.units}`,
      );
    }

    const data: CreateBookingDTO = await bookingProvider.validateCreateInput(input, toBook as any);

    if (!data) throw new Error('Unable to validate booking information');

    const { amountDue, securityDeposit, basePrice } = this.computeAmountDue(
      toBook,
      data.periodUnits,
    );

    // Check if a pending booking already exists for this user and listing
    const existingPendingBooking = await this.bookingRepo.fetchOne(
      {
        buyerId: user.id,
        ...bookingItemQuery,
        status: BookingStatus.PENDING,
        type: data.type,
      },
      ['profile'],
    );

    if (existingPendingBooking) {
      throw new BadRequestException(
        `You already have a pending booking for this listing. Please update your existing booking instead of creating a new one.`,
      );
    }

    const bookingTypeInfo: Partial<BookingEntity> = {
      type: data.type,
      ...(data.type === BookingType.LISTING
        ? { listingId: data.listingId, hostId: (toBook as ListingEntity).hostId }
        : data.type === BookingType.VEHICLE
          ? { vehicleId: data.vehicleId, hostId: (toBook as VehicleEntity).hostId }
          : { eventId: data.eventId }),
    };

    const { profile, ...bookingData } = data;
    const booking = await this.bookingRepo.createOne({
      ...bookingData,
      ...bookingTypeInfo,
      reference: generateReference('BK_', 10),
      buyerId: user.id,
      purchasePeriod: data.bookingPeriod,
      amountDue,
      securityDeposit,
      basePrice,
      status: BookingStatus.PENDING,
      amountPaid: 0,
      systemShare: 0,
      sellerShare: 0,
    });

    booking.profile = await this.bookingProfileRepo.createOne({
      bookingId: booking.id,
      ...profile,
    });

    try {
      if (input.type === BookingType.LISTING) {
        booking.listing = toBook as ListingEntity;
      } else if (input.type === BookingType.VEHICLE) {
        booking.vehicle = toBook as VehicleEntity;
      } else if (input.type === BookingType.EVENT) {
        booking.event = toBook as EventEntity;
      }

      if ((toBook as ListingEntity | VehicleEntity)?.host)
        booking.host = (toBook as ListingEntity | VehicleEntity).host;

      const data = new BookingResponseDTO({
        ...booking,
        profile: new BookingProfileDTO(booking.profile),
        ...(input.type === BookingType.LISTING
          ? {
              ...(booking.host ? { host: new UserProfileDTO(booking.host) } : {}),
              listing: new ListingResDTO({
                ...booking.listing,
                images: booking.listing.images.map((image) => new ImageResDTO(image)),
              } as any),
            }
          : input.type === BookingType.VEHICLE
            ? {
                ...(booking.host ? { host: new UserProfileDTO(booking.host) } : {}),
                vehicle: new VehicleResDTO({
                  ...booking.vehicle,
                  images: booking.vehicle.images.map((image) => new ImageResDTO(image)),
                } as any),
              }
            : {
                event: new EventResDTO({
                  ...booking.event,
                  images: booking.event.images.map((image) => new ImageResDTO(image)),
                } as any),
              }),
      });
      return ResponseFormatter.success('Booking draft saved', data);
    } catch (error) {
      this.logger.error(`Error creating booking: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to create booking.');
    }
  }

  @Transactional()
  async updateBooking(
    user: UserEntity,
    bookingId: number,
    updateData: UpdateBookingDTO,
  ): Promise<ResponseDTO<BookingResponseDTO>> {
    if (user.type !== UserType.BUYER) throw new UnauthorizedException();

    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId },
      relations: [
        `listing`,
        `listing.images`,
        `vehicle`,
        `vehicle.images`,
        `event`,
        `event.images`,
        'profile',
        'host',
      ],
    });

    if (!booking) throw new NotFoundException(`Booking with ID ${bookingId} not found.`);

    // Only pending bookings can be updated
    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException(
        `Cannot update booking with status: ${booking.status}. Only pending bookings can be updated.`,
      );
    }

    // Ensure user can only update their own bookings
    if (booking.buyerId !== user.id) {
      throw new UnauthorizedException('You are not authorized to update this booking.');
    }

    let toBook: BookableEntity | null = null;
    if (booking.type === BookingType.LISTING) {
      toBook = booking.listing;
      if (!toBook) throw new NotFoundException('Listing not found.');
    }
    if (booking.type === BookingType.VEHICLE) {
      toBook = booking.vehicle;
      if (!toBook) throw new NotFoundException('Vehicle not found.');
    }
    if (booking.type === BookingType.EVENT) {
      toBook = booking.event;
      if (!toBook) throw new NotFoundException('Event not found.');
    }
    if (!toBook) throw new NotFoundException(`${booking.type} not found.`);

    // Validate listing units availability if listingUnits is being updated
    if (updateData.units !== undefined && updateData.units !== booking.units) {
      const newBookingItemUnits = updateData.units;
      const currentBookedUnits = await this.bookingRepo.getTotalBookedUnits(
        toBook.id,
        booking.type,
      );
      const availableUnits = toBook.maxAvailableUnits - currentBookedUnits;

      if (newBookingItemUnits > availableUnits) {
        throw new BadRequestException(
          `Cannot book ${newBookingItemUnits} units. Only ${availableUnits} units available.`,
        );
      }
    }

    // Validate input data
    const validatedData: CreateBookingDTO = await this.getBookingProvider(
      booking.type,
    ).validateUpdateInput(updateData as CreateBookingDTO, booking);

    // Update booking fields
    if (validatedData.startDateTime !== undefined)
      booking.startDateTime = new Date(validatedData.startDateTime);
    if (validatedData.endDateTime !== undefined)
      booking.endDateTime = new Date(validatedData.endDateTime);

    Object.assign(booking, {
      ...(validatedData.periodUnits !== undefined && {
        periodUnits: validatedData.periodUnits,
      }),
      ...(validatedData.bookingPeriod !== undefined && {
        purchasePeriod: validatedData.bookingPeriod,
      }),
      ...(validatedData.units !== undefined && { units: validatedData.units }),
      ...(validatedData.pickUpLocation !== undefined && {
        pickUpLocation: validatedData.pickUpLocation,
      }),
      ...(validatedData.dropOffLocation !== undefined && {
        dropOffLocation: validatedData.dropOffLocation,
      }),
    });

    // Update profile if provided
    if (updateData.profile) {
      const p = updateData.profile;
      Object.assign(booking.profile, {
        ...(p.fullName !== undefined && { fullName: p.fullName }),
        ...(p.email !== undefined && { email: p.email }),
        ...(p.phoneNumber !== undefined && { phoneNumber: p.phoneNumber }),
        ...(p.guestCount !== undefined && { guestCount: p.guestCount }),
        ...(p.specialRequest !== undefined && { specialRequest: p.specialRequest }),
      });
    }

    // Recalculate amount due based on listing price and purchase units
    const { amountDue, securityDeposit, basePrice } = this.computeAmountDue(
      toBook,
      booking.periodUnits,
    );

    booking.amountDue = amountDue;
    booking.securityDeposit = securityDeposit;
    booking.basePrice = basePrice;

    if ((booking.listing || booking.vehicle) && !booking.hostId) {
      booking.hostId = (toBook as ListingEntity | VehicleEntity).hostId;
    }

    try {
      await this.bookingRepo.save(booking);

      const data = new BookingResponseDTO({
        ...booking,
        profile: new BookingProfileDTO(booking.profile),
        ...(booking.type === BookingType.LISTING
          ? {
              host: new UserProfileDTO(booking.host),
              listing: new ListingResDTO({
                ...booking.listing,
                images: booking.listing.images.map((image) => new ImageResDTO(image)),
              }),
            }
          : booking.type === BookingType.VEHICLE
            ? {
                host: new UserProfileDTO(booking.host),
                vehicle: new VehicleResDTO({
                  ...booking.vehicle,
                  images: booking.vehicle.images.map((image) => new ImageResDTO(image)),
                }),
              }
            : {
                event: new EventResDTO({
                  ...booking.event,
                  images: booking.event.images.map((image) => new ImageResDTO(image)),
                }),
              }),
      });

      return ResponseFormatter.success('Booking updated successfully', data);
    } catch (error) {
      this.logger.error(`Error updating booking: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to update booking.');
    }
  }

  @Transactional()
  async initiateBookingPayment(
    user: UserEntity,
    bookingId: number,
  ): Promise<ResponseDTO<InitBookingPaymentDTO>> {
    if (user.type !== UserType.BUYER) throw new UnauthorizedException();

    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId },
      relations: ['listing', 'event', 'vehicle', 'profile', 'host'],
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${bookingId} not found.`);
    }

    const bookingProvider = this.getBookingProvider(booking.type);

    if (!booking.reference) booking.reference = generateReference('BK_', 10);

    await bookingProvider.validatePrePayment(booking, user);

    // Validate that booking amount matches current listing price
    this.validateBookingAmountMatch(booking, booking[booking.type]);

    const toBook = booking.listing || booking.vehicle || booking.event;

    const { amountDue, securityDeposit, basePrice } = this.computeAmountDue(
      toBook,
      booking.periodUnits,
    );

    const reference = generateReference();

    await this.transactionService.createBookingPaymentTransaction({
      booking,
      user,
      amountDue,
      reference,
      channel: this.paymentService.channel,
    });

    await this.bookingRepo.save({ ...booking, amountDue, securityDeposit, basePrice });

    const paymentInfo = await this.paymentService.initiatePayment({
      amount: toNearest(Number(booking.amountDue)),
      email: user.email,
      currency: 'NGN',
      reference,
      callbackUrl: `${process.env.API_URL}/bookings`,
    });

    return ResponseFormatter.success(
      'Booking payment initiated successfully',
      new InitBookingPaymentDTO(paymentInfo),
    );
  }

  async confirmBookingPayment(transaction: TransactionEntity) {
    if (!transaction.user) throw new NotFoundException('User not found.');

    if (!transaction.booking) throw new NotFoundException('Booking not found.');

    const booking = transaction.booking;

    const bookingProvider = this.getBookingProvider(booking.type);

    if (booking.type === BookingType.LISTING) {
      if (!booking.listing) throw new NotFoundException('Listing not found.');
    } else if (booking.type === BookingType.EVENT) {
      if (!booking.event) throw new NotFoundException('Event not found.');
    } else if (booking.type === BookingType.VEHICLE) {
      if (!booking.vehicle) throw new NotFoundException('Vehicle not found.');
    } else throw new InternalServerErrorException('Invalid booking type.');

    if (transaction.status !== TransactionStatus.SUCCESS)
      throw new BadRequestException(`This booking payment status is ${transaction.status}`);

    const user = transaction.user;
    const toBook =
      booking[
        booking.type === BookingType.LISTING
          ? 'listing'
          : booking.type === BookingType.EVENT
            ? 'event'
            : 'vehicle'
      ];

    if (!toBook) throw new NotFoundException('Listing not found.');

    if (booking.status !== BookingStatus.PENDING)
      throw new BadRequestException(`This booking has been ${booking.status}`);

    booking.amountPaid = toNearest(+booking.amountPaid + +transaction.amount);
    if (booking.amountPaid >= booking.amountDue) {
      const provider = this.getBookingProvider(booking.type);
      const paymentDist = provider.getPaymentDistribution(booking);

      booking.status = BookingStatus.CONFIRMED;
      booking.confirmationDate = new Date();
      booking.systemShare = toNearest(+booking.amountDue * paymentDist.systemShare);
      booking.sellerShare = toNearest(+booking.amountDue * paymentDist.sellerShare);
      booking.checkInCode = generateOTP(6);

      this.emailService
        .sendBookingPaymentNotification({
          email: user.email,
          firstName: user.firstName,
          amountPaid: transaction.amount,
          reference: transaction.reference,
          bookingReference: booking.reference,
        })
        .catch(console.error);

      await this.bookingRepo.save(booking);

      await bookingProvider.adjustUnitsOnConfirm(toBook as any, booking).catch(console.error);

      await bookingProvider.sendConfirmationEmails(toBook as any, booking, user);

      if ([BookingType.LISTING, BookingType.VEHICLE].includes(booking.type)) {
        this.emailService
          .sendNewRequestNotification({
            email: booking.host.email,
            reference: booking.reference,
            firstName: (toBook as ListingEntity | VehicleEntity).host.firstName,
          })
          .catch(console.error);
      }
    }

    const data = new CreateBookingDTO({
      ...booking,
      profile: new BookingProfileDTO(booking.profile),
    } as any);
    return ResponseFormatter.success('Booking Confirmed.', data);
  }

  async cancelBooking(user: UserEntity, bookingId: number): Promise<ResponseDTO<CreateBookingDTO>> {
    if (user.type !== UserType.BUYER) throw new UnauthorizedException();

    const booking = await this.bookingRepo.fetchOne({ id: bookingId });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${bookingId} not found.`);
    }

    if ([BookingStatus.ACTIVE].includes(booking.status))
      throw new Error('Cannot cancel an ongoing booking');

    // Only pending or confirmed bookings can be cancelled
    if (booking.status !== BookingStatus.PENDING && booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestException(
        `Cannot cancel booking with status: ${booking.status}. Only pending or confirmed bookings can be cancelled.`,
      );
    }

    // Ensure user can only cancel their own bookings
    if (booking.buyerId !== user.id) {
      throw new UnauthorizedException('You are not authorized to cancel this booking.');
    }

    // Restore available units if booking was confirmed
    if (booking.status === BookingStatus.CONFIRMED) {
      switch (booking.type) {
        case BookingType.LISTING:
          await this.listingRepo.updateAvailableUnits(
            booking.listing.id,
            booking.listing.currentAvailableUnits + booking.units,
          );
          break;
        case BookingType.VEHICLE:
          await this.vehicleRepo.updateAvailableUnits(
            booking.vehicle.id,
            booking.vehicle.currentAvailableUnits + booking.units,
          );
          break;
        case BookingType.EVENT:
          await this.eventRepo.updateAvailableUnits(
            booking.event.id,
            booking.event.currentAvailableUnits + booking.units,
          );
          break;
        default:
          throw new BadRequestException('Invalid booking type.');
      }
    }

    booking.status = BookingStatus.CANCELLED;
    booking.cancellationDate = new Date();
    try {
      await this.bookingRepo.save(booking);
      const data = new CreateBookingDTO({
        ...booking,
        profile: new BookingProfileDTO(booking.profile),
      } as any);
      return ResponseFormatter.success('Booking cancelled successfully', data);
    } catch (error) {
      this.logger.error(`Error cancelling booking: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to cancel booking.');
    }
  }

  @Transactional()
  async acceptBooking(
    user: UserEntity,
    bookingId: number,
    auto: boolean = false,
  ): Promise<ResponseDTO<null>> {
    let booking: BookingEntity | null = null;

    // For auto-accept (cron), bypass user checks and fetch required relations directly
    if (auto) {
      booking = await this.bookingRepo.findOne({
        where: { id: bookingId },
        relations: ['listing', 'buyer', 'host'],
      });
    } else {
      if (user.type !== UserType.SELLER) throw new UnauthorizedException();

      booking = await this.bookingRepo.findOne({
        where: { id: bookingId, hostId: user.id },
        relations: ['listing', 'buyer', 'host'],
      });
    }

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${bookingId} not found.`);
    }

    // Only pending bookings can be accepted
    if (![BookingStatus.CONFIRMED, BookingStatus.PENDING].includes(booking.status)) {
      throw new BadRequestException(
        `Cannot accept booking with status: ${booking.status}. Only pending bookings can be accepted.`,
      );
    }

    // Ensure seller can only accept bookings for their own listings
    if (!auto && booking.hostId !== user.id) {
      throw new UnauthorizedException('You are not authorized to accept this booking.');
    }

    booking.status = BookingStatus.ACCEPTED;
    booking.acceptanceDate = new Date();
    booking.depositStatus = DepositStatus.PENDING;
    booking.autoAccepted = auto;

    try {
      await this.transactionService.createSellerBookingCreditTransaction({ booking });

      await this.bookingRepo.save(booking);

      // Send email notification to buyer
      await this.emailService
        .sendBookingAcceptedNotification({
          email: booking.buyer.email,
          firstName: booking.buyer.firstName,
          lastName: booking.buyer.lastName,
          reference: booking.reference,
          listingAddress: booking.listing?.formattedAddress ?? '',
        })
        .catch(console.error);

      if (auto) {
        await this.emailService
          .sendAutoBookingAcceptedNotificationToSeller({
            email: booking.host.email,
            firstName: booking.host.firstName,
            lastName: booking.host.lastName,
            reference: booking.reference,
            type: booking.type,
            listingAddress: booking.listing?.formattedAddress ?? '',
          })
          .catch(console.error);
      }

      return ResponseFormatter.success('Booking accepted successfully', null);
    } catch (error) {
      this.logger.error(`Error accepting booking: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to accept booking.');
    }
  }

  async rejectBooking(
    user: UserEntity,
    bookingId: number,
    reason: string = 'No reason provided',
  ): Promise<ResponseDTO<null>> {
    if (user.type !== UserType.SELLER) throw new UnauthorizedException();

    const booking = await this.bookingRepo.findOne({
      where: { id: bookingId, status: BookingStatus.CONFIRMED },
      relations: ['listing', 'buyer'],
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${bookingId} not found.`);
    }

    // Only pending bookings can be rejected
    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestException(
        `Cannot reject booking with status: ${booking.status}. Only confirmed bookings can be rejected.`,
      );
    }

    if (booking.hostId !== user.id) {
      // Ensure seller can only reject bookings for their own listings
      throw new UnauthorizedException('You are not authorized to reject this booking.');
    }

    // const bookingTransaction = await this.transactionRepo.fetchOne({
    //   userId: booking.buyerId,
    //   bookingId,
    //   status: TransactionStatus.SUCCESS,
    //   designation: TransactionDesignation.BOOKING_PAYMENT,
    // });

    // if (bookingTransaction && bookingTransaction.status == TransactionStatus.SUCCESS) {
    //   this.transactionService.reverseTransaction(bookingTransaction).catch(console.error);
    // }

    booking.status = BookingStatus.REJECTED;
    booking.rejectionDate = new Date();
    booking.rejectionReason = reason;

    const itemBooked = await this.getBookingProvider(booking.type).loadBookable(booking);

    console.log(itemBooked);
    console.log(booking.units);

    if (itemBooked instanceof ListingEntity) {
      await this.listingRepo.updateAvailableUnits(
        itemBooked.id,
        itemBooked.currentAvailableUnits + booking.units,
      );
    } else if (itemBooked instanceof VehicleEntity) {
      await this.vehicleRepo.updateAvailableUnits(
        itemBooked.id,
        itemBooked.currentAvailableUnits + booking.units,
      );
    } else if (itemBooked instanceof EventEntity) {
      await this.eventRepo.updateAvailableUnits(
        itemBooked.id,
        itemBooked.currentAvailableUnits + booking.units,
      );
    }

    try {
      await this.bookingRepo.save(booking);

      // Send email notification to buyer
      await this.emailService
        .sendBookingRejectedNotification({
          email: booking.buyer.email,
          firstName: booking.buyer.firstName,
          lastName: booking.buyer.lastName,
          reference: booking.reference,
          listingAddress: booking.listing.formattedAddress,
          reason: reason,
        })
        .catch(console.error);

      return ResponseFormatter.success('Booking rejected successfully', null);
    } catch (error) {
      this.logger.error(`Error rejecting booking: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to reject booking.');
    }
  }

  @OnEvent('booking.payment.success')
  async handlePaymentSuccess(payload: { userId: number; reference: string; amount: number }) {
    try {
      this.logger.log(
        `Processing payment success for user ${payload.userId}, reference: ${payload.reference}`,
      );

      // Find the transaction by reference
      const transaction = await this.transactionRepo.findOne({
        where: { reference: payload.reference },
        relations: [
          'user',
          'booking',
          'booking.host',
          'booking.profile',
          'booking.listing',
          'booking.listing.host',
          'booking.vehicle',
          'booking.vehicle.host',
          'booking.event',
        ],
      });

      if (!transaction || !transaction.booking) {
        this.logger.error(`Transaction or booking not found for reference: ${payload.reference}`);
        return;
      }

      // Confirm the booking payment
      await this.confirmBookingPayment(transaction);

      this.logger.log(`Booking payment confirmed successfully for reference: ${payload.reference}`);
    } catch (error) {
      this.logger.error(`Error processing payment success: ${error.message}`, error.stack);
    }
  }

  /**
   * Updates booking status to ACTIVE when check-in date matches current date
   * and sets bookings to COMPLETED when check-out date has passed
   * This method is designed to be called by a cron job
   */
  async updateBookingsStatus(): Promise<void> {
    try {
      this.logger.log('Starting scheduled task to update bookings status');

      // Send test email to monitor if the job is running
      // this.emailService
      //   .sendCronJobTestEmail({ email: 'solomonabu90@gmail.com' })
      //   .then(() => {
      //     this.logger.log('Cron job test email sent to solomonabu90@gmail.com - Job is running');
      //   })
      //   .catch((error) => {
      //     this.logger.error(`Failed to send cron job test email: ${error.message}`);
      //   });

      const { bookingsToActivate, bookingsToComplete } =
        await this.bookingRepo.getBookingsToUpdateStatus();

      this.logger.log(`Found ${bookingsToActivate.length} bookings to activate`);

      this.logger.log(`Found ${bookingsToComplete.length} bookings to complete`);

      this.logger.log(
        `Found ${bookingsToActivate.length} bookings to activate and ${bookingsToComplete.length} bookings to complete`,
      );

      // Process bookings to activate
      for (const booking of bookingsToActivate) {
        try {
          booking.status = BookingStatus.ACTIVE;
          await this.bookingRepo.save(booking);

          this.logger.log(`Updated booking ${booking.reference} to ACTIVE status`);

          // Send notification email to buyer about active booking
          await this.emailService
            .sendBookingActiveNotification({
              email: booking.buyer.email,
              firstName: booking.buyer.firstName,
              lastName: booking.buyer.lastName,
              reference: booking.reference,
              checkInCode: booking.checkInCode,
              listingAddress: booking.listing?.formattedAddress ?? '',
              checkIn: moment(booking.startDateTime).format('DD-MMM-YYYY h:mm A') ?? '',
              checkOut: moment(booking.endDateTime).format('DD-MMM-YYYY h:mm A') ?? '',
            })
            .catch((error) => {
              this.logger.error(
                `Failed to send active booking email for ${booking.reference}: ${error.message}`,
              );
            });

          // Send notification email to host about active booking
          await this.emailService
            .sendHostBookingActiveNotification({
              email: booking.host.email,
              firstName: booking.host.firstName,
              lastName: booking.host.lastName,
              reference: booking.reference,
              listingAddress: booking.listing?.formattedAddress ?? '',
              checkIn: moment(booking.startDateTime).format('DD-MMM-YYYY h:mm A') ?? '',
              checkOut: moment(booking.endDateTime).format('DD-MMM-YYYY h:mm A') ?? '',
              guestName: booking.profile?.fullName || 'Guest',
            })
            .catch((error) => {
              this.logger.error(
                `Failed to send host active booking email for ${booking.reference}: ${error.message}`,
              );
            });
        } catch (error) {
          this.logger.error(
            `Failed to update booking ${booking.reference} to active: ${error.message}`,
            error.stack,
          );
        }
      }

      // Process bookings to complete
      for (const booking of bookingsToComplete) {
        try {
          booking.status = BookingStatus.COMPLETED;
          const itemBooked = this.getBookingProvider(booking.type).loadBookable(booking);

          if (itemBooked instanceof ListingEntity) {
            await this.listingRepo.updateAvailableUnits(
              itemBooked.id,
              itemBooked.currentAvailableUnits + booking.units,
            );
          } else if (itemBooked instanceof VehicleEntity) {
            await this.vehicleRepo.updateAvailableUnits(
              itemBooked.id,
              itemBooked.currentAvailableUnits + booking.units,
            );
          } else if (itemBooked instanceof EventEntity) {
            await this.eventRepo.updateAvailableUnits(
              itemBooked.id,
              itemBooked.currentAvailableUnits + booking.units,
            );
          }

          await this.bookingRepo.save(booking);

          this.logger.log(`Updated booking ${booking.reference} to COMPLETED status`);

          // Send completion notification email to buyer
          await this.emailService
            .sendBookingCompletionNotification({
              email: booking?.buyer?.email ?? '',
              firstName: booking?.buyer?.firstName ?? '',
              lastName: booking?.buyer?.lastName ?? '',
              reference: booking.reference ?? '',
              listingAddress: booking?.listing?.formattedAddress ?? '',
              checkIn: moment(booking.startDateTime).format('DD-MMM-YYYY h:mm A') ?? '',
              checkOut: moment(booking.endDateTime).format('DD-MMM-YYYY h:mm A') ?? '',
            })
            .catch((error) => {
              this.logger.error(
                `Failed to send completion email for ${booking.reference}: ${error.message}`,
              );
            });

          // Send completion notification email to host
          await this.emailService
            .sendHostBookingCompletionNotification({
              email: booking?.host?.email ?? '',
              firstName: booking?.host?.firstName ?? '',
              lastName: booking?.host?.lastName ?? '',
              reference: booking.reference ?? '',
              listingAddress: booking?.listing?.formattedAddress ?? '',
              checkIn: moment(booking.startDateTime).format('DD-MMM-YYYY h:mm A') ?? '',
              checkOut: moment(booking.endDateTime).format('DD-MMM-YYYY h:mm A') ?? '',
              guestName: booking?.profile?.fullName || 'Guest',
            })
            .catch((error) => {
              this.logger.error(
                `Failed to send host completion email for ${booking.reference}: ${error.message}`,
              );
            });
        } catch (error) {
          this.logger.error(
            `Failed to update booking ${booking.reference} to completed: ${error.message}`,
            error.stack,
          );
        }
      }

      this.logger.log(
        `Successfully processed ${bookingsToActivate.length} bookings for activation and ${bookingsToComplete.length} bookings for completion`,
      );
    } catch (error) {
      this.logger.error(`Error in updateBookingsToActive: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to update bookings status');
    }
  }

  async handleSecurityDeposits(): Promise<void> {
    try {
      const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);

      const completedBookings = await this.bookingRepo.find({
        where: {
          status: BookingStatus.COMPLETED,
          depositStatus: DepositStatus.PENDING,
          deleted: false,
          endDateTime: LessThanOrEqual(twoDaysAgo),
          securityDeposit: MoreThan(0),
        },
        relations: [
          'host',
          'buyer',
          'disputes',
          'disputes.createdBy',
          'listing',
          'vehicle',
          'event',
        ],
      });

      if (!completedBookings.length) return;

      const toRefund: BookingEntity[] = [];
      const toRemit: BookingEntity[] = [];

      completedBookings.map((e) => {
        e.disputes = e.disputes.filter((i: DisputeEntity) => !i.deleted);
        if (!e.disputes.length) {
          toRefund.push(e);
          return;
        }

        const inReviewDispute = e.disputes.find(
          (i) =>
            [DisputeStatus.IN_REVIEW, DisputeStatus.PENDING].includes(i.status) &&
            i.createdBy.type === UserType.SELLER,
        );

        if (inReviewDispute) return;

        for (const dispute of e.disputes) {
          const sellerRaised = dispute.createdBy.type === UserType.SELLER;

          const disputeAccepted = dispute.status == DisputeStatus.ACCEPTED;
          const disputeRejected = dispute.status == DisputeStatus.REJECTED;
          const disputePending = dispute.status == DisputeStatus.PENDING;

          if (sellerRaised && disputeRejected) {
            toRefund.push(e);
            return;
          }

          if (sellerRaised && disputeAccepted) {
            toRemit.push(e);
            return;
          }

          if (sellerRaised && disputePending) return;
        }
      });

      await Promise.all([
        this.createSecurityDepositTransactions(toRemit, UserType.SELLER),
        this.createSecurityDepositTransactions(toRefund, UserType.BUYER),
      ]);
    } catch (error) {
      this.logger.error(`Error in handleSecurityDeposits: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to handle security deposits');
    }
  }

  async createSecurityDepositTransactions(
    bookings: BookingEntity[],
    recipient: UserType.SELLER | UserType.BUYER,
  ) {
    try {
      const promises: Promise<void>[] = [];
      for (const booking of bookings) {
        promises.push(
          this.transactionService.createSecurityDepositTransaction({
            booking,
            recipient,
          }),
        );
      }

      await Promise.all(promises);
    } catch (error) {
      this.logger.error(
        `Error in createSecurityDepositTransactions: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to remit security deposits');
    }
  }

  async autoAcceptBookings() {
    try {
      const bookings = await this.bookingRepo.getConfirmedBookings();

      const total = bookings.length;
      this.logger.log(`Auto-accept queue size: ${total}`);

      const batchSize = 3;
      for (let i = 0; i < total; i += batchSize) {
        const batch = bookings.slice(i, i + batchSize);

        const tasks = batch
          .filter((b) => b.status === BookingStatus.CONFIRMED)
          .map((b) =>
            this.acceptBooking(b.host, b.id, true).catch((err) => {
              this.logger.warn(`Auto-accept failed for booking ${b.id}: ${err?.message || err}`);
            }),
          );

        await Promise.all(tasks);

        this.logger.log(
          `Processed auto-accept batch ${Math.floor(i / batchSize) + 1} of ${Math.ceil(total / batchSize)}`,
        );
      }
    } catch (error) {
      this.logger.error(`Error in autoAcceptBooking: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to auto accept booking');
    }
  }
}
