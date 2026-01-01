import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { RegisterAdminDTO, UserProfileDTO } from 'src/auth/auth.dto';
import { AuthService } from 'src/auth/auth.service';
import { UserEntity } from 'src/db/entities/user.entity';
import { UserRepository } from 'src/db/repositories/user.repository';
import { AgentProfileRepository } from 'src/db/repositories/agent-profile.repository';
import { VehicleRepository } from 'src/db/repositories/vehicle.repository';
import { DeviceService } from 'src/device/device.service';
import { EmailService } from 'src/email/email.service';
import {
  ApproveRejectProfileDTO,
  ApproveRejectVehicleDTO,
  AdminApprovalStatsDTO,
  BulkApprovalDTO,
  ProcessWithdrawalRequestDTO,
  ProcessWithdrawalRequestAction,
  ApproveRejectListingDTO,
  ApproveRejectEventDTO,
} from './dtos/approval.dto';
import {
  AgentProfileResponseDTO,
  DefinitionResponseDTO,
  KycDocResponseDTO,
} from 'src/agent/dtos/response/agent-profile-response.dto';
import { ImageResDTO, VehicleResDTO } from 'src/vehicle/dto/create-vehicle.dto';
import { PaginationDTO } from 'src/shared/pagination.dto';
import { capitalizeFirstLetter, ResponseFormatter, ResponseDTO } from 'src/helpers';
import { cleanPhoneNumber } from 'src/helpers';
import { UserType } from 'src/user/types';
import { SellerProfileType } from 'src/db/entities/agent-profile.entity';
import { ApprovalStatus } from 'src/shared/types';
import {
  AdminDashboardOverviewDTO,
  AdminMultiSeriesTrendDTO,
  AdminTopVehiclesDTO,
  AdminVehiclesGeoDTO,
  AdminTrendPointDTO,
  AdminTopVehicleDTO,
} from './dtos/dashboard.dto';
import { BookingRepository } from 'src/db/repositories/booking.repository';
import { TransactionRepository } from 'src/db/repositories/transaction.repository';
import { UserQueryDTO } from './dtos/user-query.dto';
import { WithdrawalRequestRepository } from 'src/db/repositories/withdrawal-request.repository';
import {
  WithdrawalRequestEntity,
  WithdrawalRequestStatus,
} from 'src/db/entities/withdrawal-request.entity';
import { TransactionService } from 'src/transaction/transaction.service';
import { TransactionDesignation, TransactionEntity } from 'src/db/entities/transaction.entity';
import { BookingsQueryDTO } from 'src/booking/dtos/booking-query.dto';
import { BookingResponseDTO } from 'src/booking/dtos/booking-response.dto';
import { BookingProfileDTO } from 'src/booking/dtos/create-booking.dto';
import { ListingResDTO } from 'src/listing/dto/create-listing.dto';
import { ListingTypeResDTO } from 'src/listing/dto/get-listing-type.dto';
import { VehicleTypeResDTO } from 'src/vehicle/dto/get-vehicle-type.dto';
import { EventResDTO } from 'src/event/dto/create-event.dto';
import { EventTypeResDTO } from 'src/event/dto/get-event-type.dto';
import { AmenityResDTO } from 'src/listing/dto/get-amenities.dto';
import { ListingRepository } from 'src/db/repositories/listing.repository';
import { EventRepository } from 'src/db/repositories/event.repository';
import { In } from 'typeorm';
import { PAYMENT_SERVICE } from 'src/payment/payment.service';
import { PaystackService } from 'src/payment/implementations/paystack.service';
import { MetaService } from 'src/meta/meta.service';
import { BankAccountRepository } from 'src/db/repositories/bank-account.repository';
import { fa } from '@faker-js/faker/.';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';

@Injectable()
export class AdminService {
  private readonly logger: Logger;

  constructor(
    private readonly authService: AuthService,
    private readonly userRepo: UserRepository,
    private readonly agentProfileRepo: AgentProfileRepository,
    private readonly vehicleRepo: VehicleRepository,
    private readonly bookingRepo: BookingRepository,
    private readonly transactionRepo: TransactionRepository,
    private readonly deviceService: DeviceService,
    private readonly emailService: EmailService,
    private readonly withdrawalRequestRepo: WithdrawalRequestRepository,
    private readonly bankAccountRepo: BankAccountRepository,
    private readonly definitionRepo: DefinitionRepository,
    private readonly transactionService: TransactionService,
    private readonly listingRepo: ListingRepository,
    private readonly eventRepo: EventRepository,
    @Inject(PAYMENT_SERVICE)
    private readonly paymentService: PaystackService,
    private readonly metaService: MetaService,
  ) {
    this.logger = new Logger(AdminService.name);
  }

  async registerAdmin(registerInput: RegisterAdminDTO) {
    const { firstName, lastName, device_os, device_token, notification_token } = registerInput;

    let { phoneNumber, email } = registerInput;

    email = email.trim().toLowerCase();
    if (phoneNumber) {
      phoneNumber = cleanPhoneNumber(phoneNumber) ?? undefined;
      if (!phoneNumber) {
        throw new BadRequestException('Invalid phone number');
      }
    }

    let user = await this.userRepo.findToOnboard(email, UserType.ADMIN);

    if (user && user?.emailVerified)
      throw new ConflictException('Admin account exists. Please login or reset your password.');

    try {
      const data = {
        email,
        firstName: capitalizeFirstLetter(firstName),
        lastName: capitalizeFirstLetter(lastName),
        phoneNumber,
        type: UserType.ADMIN,
      };

      if (user) {
        user = (await this.userRepo.updateOne(user.id, data)) as UserEntity;
      } else {
        user = await this.userRepo.createOne(data);
      }

      if (device_os && device_token && notification_token) {
        await this.deviceService.saveOrCreate(user, device_token, notification_token, device_os);
      }

      const { expiresAt, otp } = await this.authService.saveOTP(
        'reset-password',
        email,
        undefined,
        user,
      );

      this.emailService.sendOTP({ otp, email, firstName, expiresAt }).catch(console.error);

      return ResponseFormatter.success(
        'Admin account created successfully. An OTP has been sent to the provided email',
        {
          otp,
          expiresAt,
        },
      );
    } catch (error) {
      this.logger.error(`Failed to register user: ${email}`, error.stack);
      throw new InternalServerErrorException('Could not register user.');
    }
  }

  // Agent Profile Management Methods
  async getPendingProfiles(query: PaginationDTO): Promise<ResponseDTO<AgentProfileResponseDTO[]>> {
    const result = await this.agentProfileRepo.fetchWithPagination2({
      query: { ...query, filters: { approvalStatus: ApprovalStatus.PENDING } },
      options: {
        relations: ['user'],
      },
    });

    const data = result.data.map((profile) => new AgentProfileResponseDTO(profile));
    return ResponseFormatter.success('Pending profiles retrieved successfully', data, result.meta);
  }

  async getAllProfiles(query: PaginationDTO): Promise<ResponseDTO<AgentProfileResponseDTO[]>> {
    const result = await this.agentProfileRepo.fetchWithPagination2({
      query,
      options: {
        relations: ['user', 'kycDoc', 'kycDoc.type'],
      },
    });

    console.log('result', JSON.stringify(result, null, 5));

    const data = result.data.map((profile: any) => {
      if (profile.kycDoc) {
        if (profile.kycDoc?.type) {
          profile.kycDoc.type = new DefinitionResponseDTO(profile.kycDoc?.type);
        }
        profile.kycDoc = new KycDocResponseDTO(profile.kycDoc);
      }
      return new AgentProfileResponseDTO(profile);
    });
    return ResponseFormatter.success('All profiles retrieved successfully', data, result.meta);
  }

  async approveRejectProfile(
    profileId: number,
    approvalData: ApproveRejectProfileDTO,
  ): Promise<ResponseDTO<AgentProfileResponseDTO>> {
    const profile = await this.agentProfileRepo.fetchById(profileId, ['user']);

    if (!profile) {
      throw new NotFoundException('Agent profile not found');
    }

    const updatedProfile = await this.agentProfileRepo.updateOne(profileId, {
      approvalStatus: approvalData.status,
      approvalDate: new Date(),
    });

    if (!updatedProfile) {
      throw new InternalServerErrorException('Failed to update profile status');
    }

    // Send notification email to user
    try {
      if (approvalData.status === ApprovalStatus.APPROVED) {
        this.emailService
          .sendAgentProfileApproval({
            email: profile.user.email,
            firstName: profile.user.firstName,
            profileType: profile.type,
          })
          .catch(console.error);
      } else {
        this.emailService
          .sendAgentProfileRejection({
            email: profile.user.email,
            firstName: profile.user.firstName,
            profileType: profile.type,
            comment: approvalData.comment,
          })
          .catch(console.error);
      }
    } catch (error) {
      this.logger.error('Failed to send profile approval email', error);
    }

    const response = new AgentProfileResponseDTO(updatedProfile);
    return ResponseFormatter.success(
      `Profile ${approvalData.status.toLowerCase()} successfully`,
      response,
    );
  }

  // Vehicle Management Methods
  async getPendingVehicles(query: PaginationDTO): Promise<ResponseDTO<VehicleResDTO[]>> {
    const result = await this.vehicleRepo.fetchWithPagination2({
      query: { ...query, filters: { approvalStatus: ApprovalStatus.PENDING } },
      options: {
        relations: ['host', 'type', 'images', 'amenities'],
      },
    });

    const data = result.data.map((vehicle) => new VehicleResDTO(vehicle as any));
    return ResponseFormatter.success('Pending vehicles retrieved successfully', data, result.meta);
  }

  async getAllVehicles(query: PaginationDTO): Promise<ResponseDTO<VehicleResDTO[]>> {
    const result = await this.vehicleRepo.fetchWithPagination2({
      query,
      options: {
        relations: ['host', 'type', 'images', 'amenities'],
      },
    });

    const data = result.data.map((e: any) => {
      e.images = e.images.map((i: any) => new ImageResDTO(i));
      e.host = new UserProfileDTO(e.host);
      e.amenities = e.amenities.map((i: any) => new AmenityResDTO(i));
      return new VehicleResDTO(e);
    });
    return ResponseFormatter.success('All vehicles retrieved successfully', data, result.meta);
  }

  async approveRejectVehicle(
    vehicleId: number,
    approvalData: ApproveRejectVehicleDTO,
    adminId: number,
  ): Promise<ResponseDTO<VehicleResDTO>> {
    const vehicle = await this.vehicleRepo.findVehicleById(vehicleId);

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    const updatedVehicle = await this.vehicleRepo.updateOne(vehicleId, {
      approvalStatus: approvalData.status,
      reviewComment: approvalData.reviewComment,
      reviewerId: adminId,
    });

    if (!updatedVehicle) {
      throw new InternalServerErrorException('Failed to update vehicle status');
    }

    // Send notification email to vehicle owner
    try {
      if (approvalData.status === ApprovalStatus.APPROVED) {
        this.emailService
          .sendVehicleApproval({
            email: vehicle.host.email,
            firstName: vehicle.host.firstName,
            brand: vehicle.brand,
            model: vehicle.model,
            year: vehicle.year,
            colourName: vehicle.colourName,
            plateNumber: vehicle.plateNumber,
            city: vehicle.city,
            state: vehicle.state,
          })
          .catch(console.error);
      } else {
        this.emailService
          .sendVehicleRejection({
            email: vehicle.host.email,
            firstName: vehicle.host.firstName,
            brand: vehicle.brand,
            model: vehicle.model,
            year: vehicle.year,
            reviewComment: approvalData.reviewComment,
          })
          .catch(console.error);
      }
    } catch (error) {
      this.logger.error('Failed to send vehicle approval email', error);
    }

    const response = new VehicleResDTO(updatedVehicle as any);
    return ResponseFormatter.success(
      `Vehicle ${approvalData.status.toLowerCase()} successfully`,
      response,
    );
  }

  // Bulk Operations
  async bulkApproveRejectProfiles(
    bulkData: BulkApprovalDTO,
  ): Promise<ResponseDTO<{ successCount: number; failureCount: number }>> {
    let successCount = 0;
    let failureCount = 0;

    for (const profileId of bulkData.ids) {
      try {
        await this.approveRejectProfile(profileId, {
          status: bulkData.status,
          comment: bulkData.comment,
        });
        successCount++;
      } catch (error) {
        this.logger.error(`Failed to update profile ${profileId}`, error);
        failureCount++;
      }
    }

    return ResponseFormatter.success('Bulk operation completed', {
      successCount,
      failureCount,
    });
  }

  async bulkApproveRejectVehicles(
    bulkData: BulkApprovalDTO,
    adminId: number,
  ): Promise<ResponseDTO<{ successCount: number; failureCount: number }>> {
    let successCount = 0;
    let failureCount = 0;

    for (const vehicleId of bulkData.ids) {
      try {
        await this.approveRejectVehicle(
          vehicleId,
          { status: bulkData.status, reviewComment: bulkData.comment },
          adminId,
        );
        successCount++;
      } catch (error) {
        this.logger.error(`Failed to update vehicle ${vehicleId}`, error);
        failureCount++;
      }
    }

    return ResponseFormatter.success('Bulk operation completed', {
      successCount,
      failureCount,
    });
  }

  // Statistics
  async getApprovalStats(): Promise<ResponseDTO<AdminApprovalStatsDTO>> {
    const [
      totalProfiles,
      pendingProfiles,
      approvedProfiles,
      rejectedProfiles,
      totalVehicles,
      pendingVehicles,
      approvedVehicles,
      rejectedVehicles,
    ] = await Promise.all([
      this.agentProfileRepo.count({ where: { deleted: false } }),
      this.agentProfileRepo.count({
        where: { deleted: false, approvalStatus: ApprovalStatus.PENDING },
      }),
      this.agentProfileRepo.count({
        where: { deleted: false, approvalStatus: ApprovalStatus.APPROVED },
      }),
      this.agentProfileRepo.count({
        where: { deleted: false, approvalStatus: ApprovalStatus.REJECTED },
      }),
      this.vehicleRepo.count({ where: { deleted: false } }),
      this.vehicleRepo.count({ where: { deleted: false, approvalStatus: ApprovalStatus.PENDING } }),
      this.vehicleRepo.count({
        where: { deleted: false, approvalStatus: ApprovalStatus.APPROVED },
      }),
      this.vehicleRepo.count({
        where: { deleted: false, approvalStatus: ApprovalStatus.REJECTED },
      }),
    ]);

    // Get company-specific stats
    const totalCompanies = await this.agentProfileRepo.count({
      where: { deleted: false, type: SellerProfileType.COMPANY },
    });
    const pendingCompanies = await this.agentProfileRepo.count({
      where: {
        deleted: false,
        type: SellerProfileType.COMPANY,
        approvalStatus: ApprovalStatus.PENDING,
      },
    });
    const approvedCompanies = await this.agentProfileRepo.count({
      where: {
        deleted: false,
        type: SellerProfileType.COMPANY,
        approvalStatus: ApprovalStatus.APPROVED,
      },
    });
    const rejectedCompanies = await this.agentProfileRepo.count({
      where: {
        deleted: false,
        type: SellerProfileType.COMPANY,
        approvalStatus: ApprovalStatus.REJECTED,
      },
    });

    const stats = new AdminApprovalStatsDTO({
      totalProfiles,
      pendingProfiles,
      approvedProfiles,
      rejectedProfiles,
      totalVehicles,
      pendingVehicles,
      approvedVehicles,
      rejectedVehicles,
      totalCompanies,
      pendingCompanies,
      approvedCompanies,
      rejectedCompanies,
    });

    return ResponseFormatter.success('Approval statistics retrieved successfully', stats);
  }

  // Admin Dashboard - Overview
  async getDashboardOverview(): Promise<ResponseDTO<AdminDashboardOverviewDTO>> {
    const [userTotals, vehicleTotals, bookingTotals, totalRevenue, totalSellerPayout] =
      await Promise.all([
        this.userRepo.countTotalsByType(),
        this.vehicleRepo.countByApprovalStatusAggregated(),
        this.bookingRepo.countAggregatedByStatus(),
        this.transactionRepo.sumTotalRevenue(),
        this.transactionRepo.sumTotalSellerPayout(),
      ]);

    const dto = new AdminDashboardOverviewDTO({
      totalUsers: userTotals.totalUsers,
      totalAdmins: userTotals.totalAdmins,
      totalSellers: userTotals.totalSellers,
      totalBuyers: userTotals.totalBuyers,
      totalVehicles: vehicleTotals.totalVehicles,
      approvedVehicles: vehicleTotals.approvedVehicles,
      pendingVehicles: vehicleTotals.pendingVehicles,
      rejectedVehicles: vehicleTotals.rejectedVehicles,
      totalBookings: bookingTotals.totalBookings,
      pendingBookings: bookingTotals.pending,
      acceptedBookings: bookingTotals.accepted,
      confirmedBookings: bookingTotals.confirmed,
      activeBookings: bookingTotals.active,
      completedBookings: bookingTotals.completed,
      cancelledBookings: bookingTotals.cancelled,
      rejectedBookings: bookingTotals.rejected,
      totalRevenue,
      totalSellerPayout,
    });

    return ResponseFormatter.success('Overview retrieved successfully', dto);
  }

  // Admin Dashboard - Trends
  async getDashboardTrends(
    from?: string,
    to?: string,
  ): Promise<ResponseDTO<AdminMultiSeriesTrendDTO>> {
    // Default to last 30 days
    const end = to ? new Date(to) : new Date();
    const start = from ? new Date(from) : new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);

    const [bookingsPerDay, revenuePerDay, newUsersPerDay, newSellersPerDay, newBuyersPerDay] =
      await Promise.all([
        this.bookingRepo.dailyBookings(start, end),
        this.transactionRepo.dailyRevenue(start, end),
        this.userRepo.dailyNewUsers(start, end),
        this.userRepo.dailyNewUsersByType(start, end, UserType.SELLER),
        this.userRepo.dailyNewUsersByType(start, end, UserType.BUYER),
      ]);

    const dto = new AdminMultiSeriesTrendDTO({
      bookingsPerDay: bookingsPerDay.map((p) => new AdminTrendPointDTO(p)),
      revenuePerDay: revenuePerDay.map((p) => new AdminTrendPointDTO(p)),
      newUsersPerDay: newUsersPerDay.map((p) => new AdminTrendPointDTO(p)),
      newSellersPerDay: newSellersPerDay.map((p) => new AdminTrendPointDTO(p)),
      newBuyersPerDay: newBuyersPerDay.map((p) => new AdminTrendPointDTO(p)),
    });

    return ResponseFormatter.success('Trends retrieved successfully', dto);
  }

  // Admin Dashboard - Top Vehicles
  async getTopVehicles(limit?: number): Promise<ResponseDTO<AdminTopVehiclesDTO>> {
    const rows = await this.vehicleRepo.topVehicles(limit ?? 5);
    const dto = new AdminTopVehiclesDTO({
      items: rows.map((r) => new AdminTopVehicleDTO(r)),
    });
    return ResponseFormatter.success('Top vehicles retrieved successfully', dto);
  }

  // Admin Dashboard - Vehicles Geo Distribution
  async getVehiclesGeo(): Promise<ResponseDTO<AdminVehiclesGeoDTO>> {
    const rows = await this.vehicleRepo.vehiclesByStateCounts();
    const dto = new AdminVehiclesGeoDTO({ byState: rows });
    return ResponseFormatter.success('Vehicles geo distribution retrieved successfully', dto);
  }

  async getCustomers(query: UserQueryDTO) {
    const rows = await this.userRepo.findWithFilters(query);
    return ResponseFormatter.success('Customers retrieved successfully', rows.data, rows.meta);
  }

  async getCustomer(userId: number) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['agentProfile', 'bankAccount'],
    });
    if (!user) throw new NotFoundException('User not found');
    return ResponseFormatter.success('User retrieved successfully', user);
  }

  async processWithdrawalRequest(admin: UserEntity, processData: ProcessWithdrawalRequestDTO) {
    if (admin.type !== UserType.ADMIN) throw new ForbiddenException();

    const { withdrawalRequestIds, action, comment, receiptUrl } = processData;

    if (!Array.isArray(withdrawalRequestIds) || withdrawalRequestIds.length === 0)
      throw new BadRequestException('withdrawalRequestIds must be a non-empty array');

    // Fetch and validate all requests first

    const requests = await this.withdrawalRequestRepo.find({
      where: { id: In(withdrawalRequestIds) },
      relations: ['user', 'user.bankAccount'],
    });

    if (requests.length !== withdrawalRequestIds.length) {
      const missingRequests: number[] = [];
      requests.map((e) => {
        if (!withdrawalRequestIds.includes(e.id)) missingRequests.push(e.id);
      });
      throw new BadRequestException(
        `One or more withdrawal requests not found: ${missingRequests.join(', ')}`,
      );
    }

    // Ensure all are pending
    const nonPending = requests.find((r) => r.status !== WithdrawalRequestStatus.PENDING);
    if (nonPending)
      throw new BadRequestException(
        `Request ${nonPending.id} has been ${nonPending.status}. All requests must be pending.`,
      );

    // Ensure all belong to the same user for single debit transaction
    const userId = requests[0].user.id;
    const mixedUser = requests.find((r) => r.user.id !== userId);
    if (mixedUser) throw new BadRequestException('All requests must belong to the same user');

    let transaction: TransactionEntity | null = null;
    if (action === ProcessWithdrawalRequestAction.RESOLVE) {
      if (!receiptUrl)
        throw new BadRequestException('Receipt URL is required to resolve the withdrawal request');

      // Sum all amounts and check balance once
      const totalAmount = requests.reduce((sum, r) => sum + Number(r.amount), 0);
      const userBalance = await this.transactionService.calculateWalletBalance(userId);
      if (userBalance < totalAmount)
        throw new BadRequestException(
          'User balance is less than the total withdrawal request amount',
        );

      // Create a single debit transaction for the total
      transaction = await this.transactionService.createWalletDebit(userId, {
        amount: totalAmount,
        receiptUrl: receiptUrl,
        designation: TransactionDesignation.WITHDRAWAL_REQUEST_PAYOUT,
        description: `Withdrawal requests resolved (IDs: ${requests.map((r) => r.id).join(', ')})`,
      });

      const bankAccount = await this.bankAccountRepo.fetchOne({
        userId: userId,
        deleted: false,
      });
      if (!bankAccount) throw new NotFoundException('User Bank account not found');
      const bank = await this.definitionRepo.fetchOne({
        additionalCode: bankAccount.bankCode,
        deleted: false,
        baseCode: 'A1',
      });
      if (!bank) throw new NotFoundException('Bank not found');

      const {
        data: { account_number, account_name, bank_name, paystackRecipientCode },
      } = await this.metaService.validateBank(admin, {
        bankId: bank.id,
        accountNumber: bankAccount.accountNumber,
      });

      await this.paymentService.transfer({
        reference: transaction.reference,
        amount: totalAmount,
      });
    }

    // Update all requests with the final status and the single transaction id (if resolved)
    await Promise.all(
      requests.map((r) =>
        this.withdrawalRequestRepo.updateOne(r.id, {
          resolverId: admin.id,
          comment,
          status:
            action === ProcessWithdrawalRequestAction.RESOLVE
              ? WithdrawalRequestStatus.RESOLVED
              : WithdrawalRequestStatus.REJECTED,
          processedAt: new Date(),
          transactionId: transaction?.id,
        }),
      ),
    );

    return ResponseFormatter.success(
      `Withdrawal requests ${
        action === ProcessWithdrawalRequestAction.RESOLVE
          ? WithdrawalRequestStatus.RESOLVED
          : WithdrawalRequestStatus.REJECTED
      } successfully`,
      requests,
    );
  }

  async getWithdrawalRequests(
    query: PaginationDTO,
  ): Promise<ResponseDTO<WithdrawalRequestEntity[]>> {
    const { meta, data } = await this.withdrawalRequestRepo.fetchWithPagination2({
      query: { ...query, filters: { ...query.filters, deleted: false } },
      options: {
        relations: ['user', 'user.bankAccount'],
      },
    });
    return ResponseFormatter.success('Withdrawal requests retrieved successfully', data, meta);
  }

  async getWithdrawalRequest(id: number): Promise<ResponseDTO<WithdrawalRequestEntity>> {
    const data = await this.withdrawalRequestRepo.findOne({
      where: { id, deleted: false },
      relations: ['user', 'user.bankAccount'],
    });

    if (!data) throw new NotFoundException('Withdrawal request not found');
    return ResponseFormatter.success('Withdrawal request retrieved successfully', data);
  }

  async fetchBookings(
    user: UserEntity,
    query: BookingsQueryDTO,
  ): Promise<ResponseDTO<BookingResponseDTO[]>> {
    if (user.type !== UserType.ADMIN) throw new UnauthorizedException();

    const result = await this.bookingRepo.findWithFilters({ ...query });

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

  async approveRejectListing(approvalData: ApproveRejectListingDTO, user: UserEntity) {
    const { listingId, status, reviewComment } = approvalData;

    const listing = await this.listingRepo.findOne({
      where: { id: listingId },
      relations: ['host'],
    });
    if (!listing) throw new NotFoundException('Listing not found');

    if (status === ApprovalStatus.REJECTED) {
      if (!reviewComment) throw new BadRequestException('Review comment is required for rejection');
    }

    listing.approvalStatus = status;
    listing.reviewComment = reviewComment ?? '';
    listing.reviewerId = user.id;

    await this.listingRepo.save(listing);

    if (status === ApprovalStatus.APPROVED) {
      // send approval email to host
      this.emailService
        .sendListingApproval({
          email: listing.host.email,
          firstName: listing.host.firstName,
          listingTitle: listing.title,
        })
        .catch(console.error);
    } else {
      // send rejection email to host
      this.emailService
        .sendListingRejection({
          reason: reviewComment ?? 'No reason provided',
          email: listing.host.email,
          firstName: listing.host.firstName,
          listingTitle: listing.title,
        })
        .catch(console.error);
    }

    return ResponseFormatter.success(`Listing ${status.toLowerCase()} successfully.`, listing);
  }

  async approveRejectEvent(approvalData: ApproveRejectEventDTO, user: UserEntity) {
    const { eventId, status, reviewComment } = approvalData;

    const event = await this.eventRepo.findOne({
      where: { id: eventId },
      relations: ['host'],
    });
    if (!event) throw new NotFoundException('Event not found');

    if (status === ApprovalStatus.REJECTED) {
      if (!reviewComment) throw new BadRequestException('Review comment is required for rejection');
    }

    event.approvalStatus = status;
    event.reviewComment = reviewComment ?? '';
    event.reviewerId = user.id;

    await this.eventRepo.save(event);

    if (event.host) {
      if (status === ApprovalStatus.APPROVED) {
        if (event.host) {
          this.emailService
            .sendEventApproval({
              email: event.host.email,
              firstName: event.host.firstName,
              eventTitle: event.title,
            })
            .catch(console.error);
        }
      } else {
        // send rejection email to host
        this.emailService
          .sendEventRejection({
            reason: reviewComment ?? 'No reason provided',
            email: event.host.email,
            firstName: event.host.firstName,
            eventTitle: event.title,
          })
          .catch(console.error);
      }
    }

    return ResponseFormatter.success(`Event ${status.toLowerCase()} successfully.`, event);
  }
}
