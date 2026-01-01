import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as moment from 'moment';
import { ConfigService } from '@nestjs/config';

import { BookingRepository } from 'src/db/repositories/booking.repository';
import { AgentProfileRepository } from 'src/db/repositories/agent-profile.repository';
import { CompanyDataRepository } from 'src/db/repositories/company-data.repository';
import { VehicleRepository } from 'src/db/repositories/vehicle.repository';
import { UserEntity } from 'src/db/entities/user.entity';
import { BookingStatus } from 'src/db/entities/booking.entity';
import { TransactionService } from 'src/transaction/transaction.service';
import { AgentDashboardResponseDto } from './dtos/response/dashboard.dto';
import { BookingsQueryDTO } from 'src/booking/dtos/booking-query.dto';
import {
  AgentBookingsObjectResponseDto,
  AgentBookingsResponseDto,
} from './dtos/response/agent-bookings-response.dto';
import {
  AgentProfileResponseDTO,
  CompanyDataResponseDTO,
  SellerDashboardStatsDTO,
} from './dtos/response/agent-profile-response.dto';
import {
  CreateCompanyDataDTO,
  SubmitSellerProfileDTO,
} from './dtos/request/create-agent-profile.dto';
import { cleanPhoneNumber, ResponseDTO, ResponseFormatter } from 'src/helpers';
import { TransactionEntity } from 'src/db/entities/transaction.entity';
import { PaginationDTO } from 'src/shared/pagination.dto';
import { ChatRoomRepository } from 'src/db/repositories/chat-room.repository';
import { CompanyDataEntity } from 'src/db/entities/company-data.entity';
import { SellerProfileType } from 'src/db/entities/agent-profile.entity';
import { ApprovalStatus } from 'src/shared/types';
import { KYC_SERVICE, KYCItemType, KYCService } from 'src/kyc/kyc.service';
import { DocumentRepository } from 'src/db/repositories/document.repository';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';
import {
  DojahBVNVerificationResponse,
  DojahCACVerificationResponse,
  DojahNINVerificationResponse,
} from 'src/kyc/implementations/dojah.service';
import { UserRepository } from 'src/db/repositories/user.repository';
import { WithdrawalRequestRepository } from 'src/db/repositories/withdrawal-request.repository';
import { WithdrawalRequestEntity } from 'src/db/entities/withdrawal-request.entity';
import { EmailService } from '../email/email.service';

@Injectable()
export class AgentService {
  constructor(
    private readonly bookingRepo: BookingRepository,
    private readonly agentProfileRepo: AgentProfileRepository,
    private readonly companyDataRepo: CompanyDataRepository,
    private readonly vehicleRepo: VehicleRepository,
    private readonly definitionRepo: DefinitionRepository,
    private readonly documentRepo: DocumentRepository,
    private readonly transactionService: TransactionService,
    private readonly chatRoomRepo: ChatRoomRepository,
    private readonly userRepo: UserRepository,
    @Inject(KYC_SERVICE)
    private readonly kycService: KYCService,
    private readonly configService: ConfigService,
    private readonly withdrawalRequestRepo: WithdrawalRequestRepository,
    private readonly emailService: EmailService,
  ) {}

  async getDashboard(user: UserEntity): Promise<AgentDashboardResponseDto> {
    const data: AgentDashboardResponseDto = {
      activeListings: 0,
      upcomingBookings: 0,
      monthEarnings: 0,
      pendingPayoutAmount: 0,
      lastPayoutDate: null,
      unreadMessages: 0,
    };

    data.activeListings = await this.bookingRepo.count({
      where: { hostId: user.id, status: BookingStatus.ACTIVE },
    });
    data.upcomingBookings = await this.bookingRepo.count({
      where: { hostId: user.id, status: BookingStatus.CONFIRMED },
    });
    data.monthEarnings = await this.transactionService.getSellerMonthEarnings(user.id);
    data.pendingPayoutAmount = await this.transactionService.calculateWalletBalance(user.id);
    data.lastPayoutDate = await this.transactionService.getLastPayoutDate(user.id);
    data.unreadMessages = await this.chatRoomRepo.getTotalUnreadMessagesCountForUser(user.id);

    return new AgentDashboardResponseDto(data);
  }

  async getAgentBookings(
    user: UserEntity,
    query: BookingsQueryDTO,
  ): Promise<ResponseDTO<AgentBookingsResponseDto>> {
    const userQuery = { hostId: user.id };

    const result = await this.bookingRepo.findWithFilters({ ...query, ...userQuery });

    const bookingsObject: { [key: string]: AgentBookingsObjectResponseDto } = {};

    result.data.forEach((booking) => {
      const bookingDetails = new AgentBookingsObjectResponseDto({
        id: booking.id,
        buyerId: booking.buyerId,
        guest: booking?.profile ? booking.profile.fullName : 'Guest',
        status: booking.status,
        date: moment(booking.startDateTime).format('DD-MM-YYYY'),
      });
      bookingsObject[booking.reference] = bookingDetails;
    });
    const response = new AgentBookingsResponseDto({
      bookings: bookingsObject,
    });

    return ResponseFormatter.success('Success', response, result.meta);
  }

  async getAgentTransactions(
    user: UserEntity,
    query: PaginationDTO,
  ): Promise<ResponseDTO<TransactionEntity[]>> {
    const result = await this.transactionService.getSellerTransactions(user.id, query);
    const { data, meta } = result;
    return ResponseFormatter.success('Success', data, meta);
  }

  // Agent Profile Management Methods
  async createOrUpdateAgentProfile(
    user: UserEntity,
    input: SubmitSellerProfileDTO,
  ): Promise<ResponseDTO<AgentProfileResponseDTO>> {
    const approvedProfile = await this.agentProfileRepo.findByUserId(user.id);
    if (approvedProfile && approvedProfile.approvalStatus === ApprovalStatus.APPROVED) {
      throw new ConflictException('KYC has been completed for this account');
    }

    const {
      bvn,
      nin,
      dob,
      type,
      documentInfo: { url, typeId },
    } = input;

    if (!moment(dob).isValid()) throw new BadRequestException('Invalid date of birth');

    const docType = await this.definitionRepo.fetchOne({ id: typeId });
    if (!docType) throw new BadRequestException('Document type not found');

    const document = await this.documentRepo.createOne({ url, typeId, userId: user.id });

    // Create or update profile
    const profile = await this.agentProfileRepo.createOrUpdateByUserId(user.id, {
      type: input.type as any,
      kycDocId: document.id,
    });

    let bvnResult: DojahBVNVerificationResponse | null = null;
    let ninResult: DojahNINVerificationResponse | null = null;

    if (type === SellerProfileType.COMPANY) {
      if (bvn && !profile.bvnVerified) {
        bvnResult = await this.kycService.verifyBVN<DojahBVNVerificationResponse>(bvn);
        if (!bvnResult.success) throw new BadRequestException(bvnResult.error);

        console.log({ ...bvnResult, image: null }, '<<<<< BVN RESPONSE');
      }

      if (bvnResult && bvnResult.entity) {
        if (
          this.configService.get<string>('NODE_ENV') === 'production' &&
          moment(bvnResult.entity.date_of_birth).format('YYYY-MM-DD') !==
            moment(dob).format('YYYY-MM-DD')
        ) {
          throw new BadRequestException('BVN date of birth does not match');
        }
        await this.agentProfileRepo.updateOne(profile.id, { bvnVerified: true });
        this.emailService
          .sendKYCConfirmation({
            email: user.email,
            firstName: user.firstName,
            kycItem: KYCItemType.BVN,
          })
          .catch(console.error);
      }

      if (nin && !profile.ninVerified) {
        ninResult = await this.kycService.verifyNIN<DojahNINVerificationResponse>(nin);
        if (!ninResult.success) throw new BadRequestException(ninResult.error);
      }

      if (ninResult && ninResult.entity) {
        if (
          this.configService.get<string>('NODE_ENV') === 'production' &&
          moment(ninResult.entity.date_of_birth).format('YYYY-MM-DD') !==
            moment(dob).format('YYYY-MM-DD')
        )
          throw new BadRequestException('NIN date of birth does not match');
        await this.agentProfileRepo.updateOne(profile.id, { ninVerified: true });
        this.emailService
          .sendKYCConfirmation({
            email: user.email,
            firstName: user.firstName,
            kycItem: KYCItemType.NIN,
          })
          .catch(console.error);
      }
    }

    await this.agentProfileRepo.updateOne(profile.id, profile);

    // Handle optional company data
    let companyData: CompanyDataEntity | null = null;
    if (input.type === SellerProfileType.COMPANY) {
      if (!input.companyData) throw new BadRequestException('Company data is required');

      const { registrationNumber, email, name, address } = input.companyData;
      let { phone } = input.companyData;

      phone = cleanPhoneNumber(phone) ?? '';
      if (!phone) throw new BadRequestException('Invalid company phone number');

      const existingByEmail = await this.companyDataRepo.findByEmail(email);
      if (existingByEmail && existingByEmail.userId !== user.id)
        throw new BadRequestException('A company with this email already exists');

      companyData = await this.companyDataRepo.createOrUpdateByUserId(user.id, {
        email,
        name,
        address,
        phone,
      });

      let cacResult: DojahCACVerificationResponse | null = null;
      if (registrationNumber && !companyData.companyVerified) {
        cacResult =
          await this.kycService.verifyCAC<DojahCACVerificationResponse>(registrationNumber);
        if (!cacResult.success) throw new BadRequestException(cacResult.error);

        await this.companyDataRepo.updateOne(companyData.id, { companyVerified: true });
        this.emailService
          .sendKYCConfirmation({
            email: user.email,
            firstName: user.firstName,
            kycItem: KYCItemType.CAC,
          })
          .catch(console.error);
      }
    }

    const response = new AgentProfileResponseDTO({
      ...profile,
      companyData: companyData ? new CompanyDataResponseDTO(companyData) : undefined,
    } as any);
    return ResponseFormatter.success('Agent profile submitted for approval', response);
  }

  async getAgentProfile(userId: number): Promise<ResponseDTO<AgentProfileResponseDTO>> {
    const profile = await this.agentProfileRepo.findOne({ where: { userId }, relations: ['user'] });
    if (!profile) throw new NotFoundException('Agent profile not found');

    console.log({ profile });

    if (!profile.user) {
      const user = await this.userRepo.fetchById(userId);
      if (!user) throw new NotFoundException('User not found');
      profile.user = user;
    }

    let companyData: CompanyDataEntity | null = null;
    if (profile.type === SellerProfileType.COMPANY) {
      companyData = await this.companyDataRepo.findByUserId(userId);
    }

    const response = new AgentProfileResponseDTO({
      ...profile,
      companyData: companyData ? new CompanyDataResponseDTO(companyData) : undefined,
    });

    return ResponseFormatter.success('Agent profile retrieved successfully', response);
  }

  async submitCompanyData(
    userId: number,
    companyDataDto: CreateCompanyDataDTO,
  ): Promise<ResponseDTO<CompanyDataResponseDTO>> {
    // Check if user has a company profile
    const agentProfile = await this.agentProfileRepo.findByUserId(userId);
    if (!agentProfile || agentProfile.type !== SellerProfileType.COMPANY) {
      throw new BadRequestException('Only company sellers can submit company data');
    }

    // Check if company data already exists
    const existingCompany = await this.companyDataRepo.findByUserId(userId);
    if (existingCompany) {
      throw new BadRequestException('Company data already exists. Use update endpoint instead.');
    }

    // Validate unique company email
    const existingCompanyByEmail = await this.companyDataRepo.findByEmail(companyDataDto.email);
    if (existingCompanyByEmail) {
      throw new BadRequestException('A company with this email already exists');
    }

    const companyData = await this.companyDataRepo.createOne({
      userId,
      ...companyDataDto,
    });

    const response = new CompanyDataResponseDTO(companyData);
    return ResponseFormatter.success('Company data submitted successfully', response);
  }

  async updateCompanyData(
    userId: number,
    companyDataDto: Partial<Omit<CreateCompanyDataDTO, 'registrationNumber'>>,
  ): Promise<ResponseDTO<CompanyDataResponseDTO>> {
    const existingCompany = await this.companyDataRepo.findByUserId(userId);
    if (!existingCompany) {
      throw new NotFoundException('Company data not found');
    }

    // Validate unique company email if being updated
    if (companyDataDto.email && companyDataDto.email !== existingCompany.email) {
      const existingCompanyByEmail = await this.companyDataRepo.findByEmail(companyDataDto.email);
      if (existingCompanyByEmail) {
        throw new BadRequestException('A company with this email already exists');
      }
    }

    const updatedCompany = await this.companyDataRepo.updateOne(existingCompany.id, companyDataDto);
    if (!updatedCompany) {
      throw new NotFoundException('Failed to update company data');
    }

    const response = new CompanyDataResponseDTO(updatedCompany);
    return ResponseFormatter.success('Company data updated successfully', response);
  }

  async getSellerDashboardStats(userId: number): Promise<ResponseDTO<SellerDashboardStatsDTO>> {
    const profile = await this.agentProfileRepo.findOrCreate(userId);
    if (!profile) {
      throw new NotFoundException('Agent profile not found');
    }

    // Get vehicle statistics
    const totalVehicles = await this.vehicleRepo.count({
      where: { hostId: userId, deleted: false },
    });

    const pendingVehicles = await this.vehicleRepo.count({
      where: { hostId: userId, deleted: false, approvalStatus: ApprovalStatus.PENDING },
    });

    const approvedVehicles = await this.vehicleRepo.count({
      where: { hostId: userId, deleted: false, approvalStatus: ApprovalStatus.APPROVED },
    });

    const rejectedVehicles = await this.vehicleRepo.count({
      where: { hostId: userId, deleted: false, approvalStatus: ApprovalStatus.REJECTED },
    });

    // Get booking statistics
    const totalBookings = await this.bookingRepo.count({
      where: { hostId: userId, deleted: false },
    });

    const activeBookings = await this.bookingRepo.count({
      where: { hostId: userId, deleted: false, status: BookingStatus.ACTIVE },
    });

    const completedBookings = await this.bookingRepo.count({
      where: { hostId: userId, deleted: false, status: BookingStatus.COMPLETED },
    });

    // Get revenue statistics
    const monthRevenue = await this.transactionService.getSellerMonthEarnings(userId);
    const monthlyRevenue = await this.transactionService.getSellerMonthEarnings(userId);

    // Check if user can list vehicles
    const canListVehicles = await this.agentProfileRepo.canListVehicles(userId);

    const stats = new SellerDashboardStatsDTO({
      totalVehicles,
      pendingVehicles,
      approvedVehicles,
      rejectedVehicles,
      totalBookings,
      activeBookings,
      completedBookings,
      monthRevenue,
      monthlyRevenue,
      profileStatus: profile.approvalStatus,
      canListVehicles,
    });

    return ResponseFormatter.success('Seller dashboard stats retrieved successfully', stats);
  }

  async submitWithdrawalRequest(
    user: UserEntity,
    amount: number,
  ): Promise<ResponseDTO<WithdrawalRequestEntity>> {
    const balance = await this.transactionService.calculateWalletBalance(user.id);
    if (balance < amount) throw new BadRequestException('Insufficient balance');

    const pendingWithdrawalAmount = await this.withdrawalRequestRepo.sumPendingRequestsAmount(
      user.id,
    );

    if (pendingWithdrawalAmount + amount > balance)
      throw new BadRequestException(
        'You have pending withdrawal requests that exceed your current balance',
      );

    const withdrawalRequest = await this.withdrawalRequestRepo.createOne({
      userId: user.id,
      amount,
    });

    return ResponseFormatter.success(
      'Withdrawal request submitted successfully',
      withdrawalRequest,
    );
  }

  async getWithdrawalRequests(
    userId: number,
    query: PaginationDTO,
  ): Promise<ResponseDTO<WithdrawalRequestEntity[]>> {
    const { meta, data } = await this.withdrawalRequestRepo.fetchWithPagination({
      ...query,
      filters: { userId, deleted: false },
    });
    return ResponseFormatter.success('Withdrawal requests retrieved successfully', data, meta);
  }
}
