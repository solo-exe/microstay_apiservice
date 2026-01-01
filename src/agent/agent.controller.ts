import { Controller, Get, Post, Query, Body } from '@nestjs/common';

import { AgentService } from './agent.service';
import { UserEntity } from 'src/db/entities/user.entity';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import {
  SecuredGetOperation,
  SecuredPostOperation,
  SwaggerPaginationDecorator,
} from 'src/shared/decorators/generic-controller.decorator';
import { AgentDashboardResponseDto } from './dtos/response/dashboard.dto';
import {
  CreateCompanyDataDTO,
  SubmitSellerProfileDTO,
} from './dtos/request/create-agent-profile.dto';
import {
  AgentProfileResponseDTO,
  CompanyDataResponseDTO,
  SellerDashboardStatsDTO,
} from './dtos/response/agent-profile-response.dto';
import { AllowedUserTypes } from 'src/shared/decorators/roles.decorator';
import { UserType } from 'src/user/types';
import { AgentBookingsResponseDto } from './dtos/response/agent-bookings-response.dto';
import { BookingsQueryDTO } from 'src/booking/dtos/booking-query.dto';
import { PaginationDTO } from 'src/shared/pagination.dto';
import { SubmitWithdrawalRequestDTO } from './dtos/request/withdrawal-req.dto';
import { WithdrawalRequestEntity } from 'src/db/entities/withdrawal-request.entity';
import { ListingResDTO } from 'src/listing/dto/create-listing.dto';
import { SwaggerListingFilterDecorator } from 'src/listing/dto/llisting.decorators';
import {
  EventQueryDTO,
  ListingsQueryDTO,
  StayDurationQueryDTO,
} from 'src/listing/dto/listing.query.dto';
import { ResponseDTO } from 'src/helpers';
import { ListingService } from 'src/listing/listing.service';
import { ApiQuery } from '@nestjs/swagger';
import { StayDurationTypeEnum } from 'src/db/entities/listing.entity';
import { EventResDTO } from '../event/dto/create-event.dto';
import { EventService } from '../event/event.service';
import { AuditLog } from '../audit/audit-log.decorator';
import { AuditActionEnum } from '../audit/audit.map';

@AllowedUserTypes(UserType.SELLER)
@Controller('agent')
export class AgentController {
  constructor(
    private readonly agentService: AgentService,
    private readonly listingService: ListingService,
    private readonly eventService: EventService,
  ) {}

  @Get('dashboard')
  @AllowedUserTypes(UserType.SELLER)
  @SecuredGetOperation('Get Dashboard', 'Success', AgentDashboardResponseDto)
  async getDashboard(@CurrentUser() user: UserEntity) {
    return this.agentService.getDashboard(user);
  }

  @Get('bookings')
  @AllowedUserTypes(UserType.SELLER)
  @SecuredGetOperation('Get Bookings', 'Success', AgentBookingsResponseDto)
  async getBookings(@CurrentUser() user: UserEntity, @Query() query: BookingsQueryDTO) {
    return this.agentService.getAgentBookings(user, query);
  }

  @Get('transactions')
  @AllowedUserTypes(UserType.SELLER)
  @SecuredGetOperation('Get Booking Transactions', 'Success', AgentBookingsResponseDto)
  async getTransactions(@CurrentUser() user: UserEntity, @Query() query: PaginationDTO) {
    return this.agentService.getAgentTransactions(user, query);
  }

  // Agent Profile Management Endpoints
  @Get('profile')
  @AllowedUserTypes(UserType.SELLER)
  @SecuredGetOperation('Get Agent Profile', 'Success', AgentProfileResponseDTO)
  async getProfile(@CurrentUser() user: UserEntity) {
    return this.agentService.getAgentProfile(user.id);
  }

  @Post('profile')
  @AllowedUserTypes(UserType.SELLER)
  @AuditLog({ action: AuditActionEnum.SUBMIT_KYC })
  @SecuredPostOperation('Create Agent Profile', 'Success', AgentProfileResponseDTO)
  async createOrUpdateProfile(
    @CurrentUser() user: UserEntity,
    @Body() body: SubmitSellerProfileDTO,
  ) {
    return this.agentService.createOrUpdateAgentProfile(user, body);
  }

  @Get('stats')
  @AllowedUserTypes(UserType.SELLER)
  @SecuredGetOperation('Get Seller Dashboard Stats', 'Success', SellerDashboardStatsDTO)
  async getSellerStats(@CurrentUser() user: UserEntity) {
    return this.agentService.getSellerDashboardStats(user.id);
  }

  @Post('company-data')
  @AllowedUserTypes(UserType.SELLER)
  @SecuredPostOperation('Submit Company Data', 'Success', CompanyDataResponseDTO)
  async submitCompanyData(
    @CurrentUser() user: UserEntity,
    @Body() companyDataDto: CreateCompanyDataDTO,
  ) {
    return this.agentService.submitCompanyData(user.id, companyDataDto);
  }

  // @Put('company-data')
  // @SecuredPutOperation('Update Company Data', 'Success', CompanyDataResponseDTO)
  // async updateCompanyData(
  //   @CurrentUser() user: UserEntity,
  //   @Body() companyDataDto: CreateCompanyDataDTO,
  // ) {
  //   return this.agentService.updateCompanyData(user.id, companyDataDto);
  // }

  @Post('withdrawal-requests')
  @SecuredPostOperation('Submit Withdrawal Request', 'Success', WithdrawalRequestEntity)
  @AllowedUserTypes(UserType.SELLER)
  async submitWithdrawalRequest(
    @CurrentUser() user: UserEntity,
    @Body() body: SubmitWithdrawalRequestDTO,
  ) {
    return this.agentService.submitWithdrawalRequest(user, body.amount);
  }

  @Get('withdrawal-requests')
  @SecuredGetOperation('Get Withdrawal Requests', 'Success', [WithdrawalRequestEntity])
  @AllowedUserTypes(UserType.SELLER)
  async getWithdrawalRequests(@CurrentUser() user: UserEntity, @Query() query: PaginationDTO) {
    return this.agentService.getWithdrawalRequests(user.id, query);
  }

  @Get('listings')
  @AllowedUserTypes(UserType.SELLER)
  @SecuredGetOperation('Get listings', 'Success', Array<ListingResDTO>)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  @SwaggerListingFilterDecorator()
  async findAllListings(
    @Query() query: ListingsQueryDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<ListingResDTO[]>> {
    console.log(query);
    return await this.listingService.browseListings(query, user);
  }

  @Get('listings/popular')
  @AllowedUserTypes(UserType.SELLER)
  @SecuredGetOperation('Get popular listings', 'Success', Array<ListingResDTO>)
  @ApiQuery({
    name: 'stayDurationType',
    required: false,
    enum: StayDurationTypeEnum,
    description: 'Filter by stay duration type',
  })
  async getPopularListings(
    @Query() query: StayDurationQueryDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<ListingResDTO[]>> {
    return await this.listingService.findPopularListings(query, user);
  }

  @Get('events')
  @AllowedUserTypes(UserType.SELLER)
  @SecuredGetOperation('Get events', 'Success', Array<EventResDTO>)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAllEvents(
    @Query() query: EventQueryDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<EventResDTO[]>> {
    return await this.eventService.browseEvents(query, user);
  }

  @Get('events/popular')
  @AllowedUserTypes(UserType.SELLER)
  @SecuredGetOperation('Get popular events', 'Success', Array<EventResDTO>)
  async getPopularEvents(
    @Query() query: StayDurationQueryDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<EventResDTO[]>> {
    return await this.eventService.findPopularEvents(user);
  }
}
