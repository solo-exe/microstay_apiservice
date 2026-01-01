import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Get,
  Put,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { AllowedUserTypes } from 'src/shared/decorators/roles.decorator';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { UserEntity } from 'src/db/entities/user.entity';
import { UserType } from 'src/user/types';
import { AuditActionEnum } from 'src/audit/audit.map';
import { AuditLog } from 'src/audit/audit-log.decorator';
import { ApiBody, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { RegisterAdminDTO } from 'src/auth/auth.dto';
import {
  ApproveRejectProfileDTO,
  ApproveRejectVehicleDTO,
  AdminApprovalStatsDTO,
  BulkApprovalDTO,
  ProcessWithdrawalRequestDTO,
  ApproveRejectListingDTO,
  ApproveRejectEventDTO,
} from './dtos/approval.dto';
import { AgentProfileResponseDTO } from 'src/agent/dtos/response/agent-profile-response.dto';
import { VehicleResDTO } from 'src/vehicle/dto/create-vehicle.dto';
import { PaginationDTO } from 'src/shared/pagination.dto';
import {
  SecuredGetOperation,
  SecuredPutOperation,
  SwaggerPaginationDecorator,
} from 'src/shared/decorators/generic-controller.decorator';
import { ResponseDTO, ResponseFormatter } from 'src/helpers';
import {
  AdminDashboardOverviewDTO,
  AdminMultiSeriesTrendDTO,
  AdminTopVehiclesDTO,
  AdminVehiclesGeoDTO,
} from './dtos/dashboard.dto';
import { UserQueryDTO } from './dtos/user-query.dto';
import { WithdrawalRequestEntity } from 'src/db/entities/withdrawal-request.entity';
import { BookingResponseDTO } from 'src/booking/dtos/booking-response.dto';
import { BookingsQueryDTO } from 'src/booking/dtos/booking-query.dto';
import { SwaggerListingFilterDecorator } from 'src/listing/dto/llisting.decorators';
import {
  EventQueryDTO,
  ListingsQueryDTO,
  StayDurationQueryDTO,
} from 'src/listing/dto/listing.query.dto';
import { ListingService } from 'src/listing/listing.service';
import { StayDurationTypeEnum } from 'src/db/entities/listing.entity';
import { ListingResDTO } from 'src/listing/dto/create-listing.dto';
import { EventResDTO } from 'src/event/dto/create-event.dto';
import { EventService } from 'src/event/event.service';

@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly listingService: ListingService,
    private readonly eventService: EventService,
  ) {}

  @AllowedUserTypes(UserType.ADMIN)
  @AuditLog({ action: AuditActionEnum.REGISTER_SELLER })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'A One-Time Password has been sent to the provided email.',
  })
  @ApiBody({ type: RegisterAdminDTO, description: 'Admin registration details' })
  @Post('register/admin')
  @HttpCode(HttpStatus.CREATED)
  async registerAdmin(@Body() registerInput: RegisterAdminDTO): Promise<ResponseDTO<null>> {
    await this.adminService.registerAdmin(registerInput);
    return ResponseFormatter.success(
      'A One-Time Password has been sent to the provided email.',
      null,
    );
  }

  // Agent Profile Management Endpoints
  @AllowedUserTypes(UserType.ADMIN)
  @Get('profiles/pending')
  @SecuredGetOperation('Get Pending Profiles', 'Success', AgentProfileResponseDTO)
  async getPendingProfiles(
    @Query() query: PaginationDTO,
  ): Promise<ResponseDTO<AgentProfileResponseDTO[]>> {
    return this.adminService.getPendingProfiles(query);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Get('profiles')
  @SecuredGetOperation('Get All Profiles', 'Success', AgentProfileResponseDTO)
  async getAllProfiles(
    @Query() query: PaginationDTO,
  ): Promise<ResponseDTO<AgentProfileResponseDTO[]>> {
    return this.adminService.getAllProfiles(query);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Put('profiles/:id/approval')
  @SecuredPutOperation('Approve or Reject Profile', 'Success', AgentProfileResponseDTO)
  @ApiParam({ name: 'id', description: 'Profile ID', type: Number })
  async approveRejectProfile(
    @Param('id', ParseIntPipe) profileId: number,
    @Body() approvalData: ApproveRejectProfileDTO,
  ): Promise<ResponseDTO<AgentProfileResponseDTO>> {
    return this.adminService.approveRejectProfile(profileId, approvalData);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Put('profiles/bulk-approval')
  @SecuredPutOperation('Bulk Approve or Reject Profiles', 'Success', Object)
  async bulkApproveRejectProfiles(
    @Body() bulkData: BulkApprovalDTO,
  ): Promise<ResponseDTO<{ successCount: number; failureCount: number }>> {
    return this.adminService.bulkApproveRejectProfiles(bulkData);
  }

  // Vehicle Management Endpoints

  @AllowedUserTypes(UserType.ADMIN)
  @Get('vehicles/pending')
  @SecuredGetOperation('Get Pending Vehicles', 'Success', VehicleResDTO)
  async getPendingVehicles(@Query() query: PaginationDTO): Promise<ResponseDTO<VehicleResDTO[]>> {
    return this.adminService.getPendingVehicles(query);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Get('vehicles')
  @SecuredGetOperation('Get All Vehicles', 'Success', VehicleResDTO)
  async getAllVehicles(@Query() query: PaginationDTO): Promise<ResponseDTO<VehicleResDTO[]>> {
    return this.adminService.getAllVehicles(query);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Put('vehicles/:id/approval')
  @SecuredPutOperation('Approve or Reject Vehicle', 'Success', VehicleResDTO)
  @ApiParam({ name: 'id', description: 'Vehicle ID', type: Number })
  async approveRejectVehicle(
    @Param('id', ParseIntPipe) vehicleId: number,
    @Body() approvalData: ApproveRejectVehicleDTO,
    @CurrentUser() admin: UserEntity,
  ): Promise<ResponseDTO<VehicleResDTO>> {
    return this.adminService.approveRejectVehicle(vehicleId, approvalData, admin.id);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Put('vehicles/bulk-approval')
  @SecuredPutOperation('Bulk Approve or Reject Vehicles', 'Success', Object)
  async bulkApproveRejectVehicles(
    @Body() bulkData: BulkApprovalDTO,
    @CurrentUser() admin: UserEntity,
  ): Promise<ResponseDTO<{ successCount: number; failureCount: number }>> {
    return this.adminService.bulkApproveRejectVehicles(bulkData, admin.id);
  }

  // Statistics

  @AllowedUserTypes(UserType.ADMIN)
  @Get('stats')
  @SecuredGetOperation('Get Approval Statistics', 'Success', AdminApprovalStatsDTO)
  async getApprovalStats(): Promise<ResponseDTO<AdminApprovalStatsDTO>> {
    return this.adminService.getApprovalStats();
  }

  // Dashboard endpoints
  @AllowedUserTypes(UserType.ADMIN)
  @Get('dashboard/overview')
  @SecuredGetOperation('Get Admin Dashboard Overview', 'Success', AdminDashboardOverviewDTO)
  async getDashboardOverview(): Promise<ResponseDTO<AdminDashboardOverviewDTO>> {
    return this.adminService.getDashboardOverview();
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Get('dashboard/trends')
  @SecuredGetOperation('Get Admin Dashboard Trends', 'Success', AdminMultiSeriesTrendDTO)
  @ApiQuery({ name: 'from', required: false, description: 'Start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'to', required: false, description: 'End date (YYYY-MM-DD)', type: String })
  async getDashboardTrends(
    @Query('from') from?: string,
    @Query('to') to?: string,
  ): Promise<ResponseDTO<AdminMultiSeriesTrendDTO>> {
    return this.adminService.getDashboardTrends(from, to);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Get('dashboard/top-vehicles')
  @SecuredGetOperation('Get Top Vehicles', 'Success', AdminTopVehiclesDTO)
  @ApiQuery({ name: 'limit', required: false, description: 'Max items to return', type: Number })
  async getTopVehicles(@Query('limit') limit?: number): Promise<ResponseDTO<AdminTopVehiclesDTO>> {
    return this.adminService.getTopVehicles(limit ? Number(limit) : undefined);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Get('dashboard/vehicles-geo')
  @SecuredGetOperation('Get Vehicles Geo Distribution', 'Success', AdminVehiclesGeoDTO)
  async getVehiclesGeo(): Promise<ResponseDTO<AdminVehiclesGeoDTO>> {
    return this.adminService.getVehiclesGeo();
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Get('customers')
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  @SecuredGetOperation('Get Users', 'Success', UserEntity)
  async getCustomers(@Query() query: UserQueryDTO): Promise<ResponseDTO<UserEntity[]>> {
    return this.adminService.getCustomers(query);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Get('customers/:id')
  @SecuredGetOperation('Get User', 'Success', UserEntity)
  async getCustomer(@Param('id', ParseIntPipe) userId: number): Promise<ResponseDTO<UserEntity>> {
    return this.adminService.getCustomer(userId);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Put('withdrawal-requests/process')
  @SecuredPutOperation('Process Withdrawal Requests', 'Success', [WithdrawalRequestEntity])
  async processWithdrawalRequest(
    @Body() processData: ProcessWithdrawalRequestDTO,
    @CurrentUser() admin: UserEntity,
  ): Promise<ResponseDTO<WithdrawalRequestEntity[]>> {
    return this.adminService.processWithdrawalRequest(admin, processData);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Get('withdrawal-requests')
  @SecuredGetOperation('Get Withdrawal Requests', 'Success', [WithdrawalRequestEntity])
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async getWithdrawalRequests(
    @Query() query: PaginationDTO,
  ): Promise<ResponseDTO<WithdrawalRequestEntity[]>> {
    return this.adminService.getWithdrawalRequests(query);
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Get('withdrawal-requests/:id')
  @SecuredGetOperation('Get Withdrawal Request', 'Success', WithdrawalRequestEntity)
  async getWithdrawalRequest(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ResponseDTO<WithdrawalRequestEntity>> {
    return this.adminService.getWithdrawalRequest(id);
  }

  @Get('bookings')
  @AllowedUserTypes(UserType.ADMIN)
  @SecuredGetOperation('Get bookings', 'Success', Array<BookingResponseDTO>)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAll(@Query() query: BookingsQueryDTO, @CurrentUser() user: UserEntity) {
    return this.adminService.fetchBookings(user, query);
  }

  @Get('listings')
  @AllowedUserTypes(UserType.ADMIN)
  @SecuredGetOperation('Get listings', 'Success', Array<ListingResDTO>)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  @SwaggerListingFilterDecorator()
  async findAllListings(
    @Query() query: ListingsQueryDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<ListingResDTO[]>> {
    console.log(query);
    const result = await this.listingService.browseListings(query, user);
    return result;
  }

  @Get('listings/popular')
  @AllowedUserTypes(UserType.ADMIN)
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
    const result = await this.listingService.findPopularListings(query, user);
    return result;
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Put('listings/process')
  @SecuredPutOperation('Process Listing', 'Success', ListingResDTO)
  async approveRejectListing(
    @Body() approvalData: ApproveRejectListingDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<ListingResDTO>> {
    return this.adminService.approveRejectListing(approvalData, user);
  }

  @Get('events')
  @AllowedUserTypes(UserType.ADMIN)
  @SecuredGetOperation('Get events', 'Success', Array<EventResDTO>)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  @SwaggerListingFilterDecorator()
  async findAllEvents(
    @Query() query: EventQueryDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<EventResDTO[]>> {
    console.log(query);
    const result = await this.eventService.browseEvents(query, user);
    return result;
  }

  @Get('events/popular')
  @AllowedUserTypes(UserType.ADMIN)
  @SecuredGetOperation('Get popular events', 'Success', Array<EventResDTO>)
  async getPopularEvents(@CurrentUser() user: UserEntity): Promise<ResponseDTO<EventResDTO[]>> {
    const result = await this.eventService.findPopularEvents(user);
    return result;
  }

  @AllowedUserTypes(UserType.ADMIN)
  @Put('events/process')
  @SecuredPutOperation('Process Event', 'Success', EventResDTO)
  async approveRejectEvent(
    @Body() approvalData: ApproveRejectEventDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<EventResDTO>> {
    return this.adminService.approveRejectEvent(approvalData, user);
  }
}
