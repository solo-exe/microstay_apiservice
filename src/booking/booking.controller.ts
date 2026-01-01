import {
  Body,
  Controller,
  Post,
  Get,
  Param,
  Query,
  ParseIntPipe,
  Put,
  Delete,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';

import { BookingService } from './booking.service';
import {
  SecuredPostOperation,
  SecuredGetOperation,
  SecuredPutOperation,
  SecuredDeleteOperation,
} from 'src/shared/decorators/generic-controller.decorator';
import { AllowedUserTypes } from 'src/shared/decorators/roles.decorator';
import { UserType } from 'src/user/types';
import { UserEntity } from 'src/db/entities/user.entity';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { BaseBookingDTO, CreateBookingDTO } from './dtos/create-booking.dto';
import { BookingsQueryDTO } from './dtos/booking-query.dto';
import { BookingResponseDTO } from './dtos/booking-response.dto';
import { UpdateBookingDTO } from './dtos/update-booking.dto';
import { SwaggerPaginationDecorator } from 'src/shared/decorators/generic-controller.decorator';
import { InitBookingPaymentDTO } from './dtos/init-booking-payment.dto';
import { ResponseDTO } from 'src/helpers';
import { AuditLog } from 'src/audit/audit-log.decorator';
import { AuditActionEnum } from 'src/audit/audit.map';

@Controller('booking')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Throttle({ createBooking: { limit: 1, ttl: 1.2 } })
  @Post()
  @AuditLog({ action: AuditActionEnum.CREATE_BOOKING_DRAFT })
  @SecuredPostOperation('Create a new booking draft', 'Booking draft saved.', BaseBookingDTO)
  @AllowedUserTypes(UserType.BUYER)
  async createBooking(@Body() body: CreateBookingDTO, @CurrentUser() user: UserEntity) {
    const data = await this.bookingService.createBooking(user, body);
    return data;
  }

  @Get()
  @AuditLog({ action: AuditActionEnum.GET_BOOKINGS })
  @SecuredGetOperation('Get bookings', 'Success', Array<BookingResponseDTO>)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAll(@Query() query: BookingsQueryDTO, @CurrentUser() user: UserEntity) {
    return this.bookingService.browseBookings(user, query);
  }

  @Get(':id')
  @AuditLog({ action: AuditActionEnum.GET_BOOKING })
  @SecuredGetOperation('Get booking', 'Success', BookingResponseDTO, true, [
    { name: 'id', description: 'ID of the booking to fetch' },
  ])
  async getBooking(@Param('id', ParseIntPipe) id: number) {
    return this.bookingService.getSingleBooking(id);
  }

  @Put(':id')
  @AuditLog({ action: AuditActionEnum.UPDATE_BOOKING })
  @SecuredPutOperation('Update booking', 'Booking updated successfully.', CreateBookingDTO, true, [
    { name: 'id', description: 'ID of the booking to update' },
  ])
  @AllowedUserTypes(UserType.BUYER)
  async updateBooking(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateBookingDTO,
    @CurrentUser() user: UserEntity,
  ) {
    return this.bookingService.updateBooking(user, id, body);
  }

  @Delete(':id')
  @AuditLog({ action: AuditActionEnum.DELETE_BOOKING })
  @SecuredDeleteOperation(
    'Cancel booking',
    'Booking cancelled successfully.',
    CreateBookingDTO,
    true,
    [{ name: 'id', description: 'ID of the booking to cancel' }],
  )
  @AllowedUserTypes(UserType.BUYER)
  async cancelBooking(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: UserEntity) {
    return this.bookingService.cancelBooking(user, id);
  }

  @Post(':id/accept')
  @AuditLog({ action: AuditActionEnum.ACCEPT_BOOKING })
  @SecuredPostOperation('Accept booking', 'Booking accepted successfully.', CreateBookingDTO)
  @AllowedUserTypes(UserType.SELLER)
  async acceptBooking(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: UserEntity) {
    return this.bookingService.acceptBooking(user, id);
  }

  @Post(':id/reject')
  @AuditLog({ action: AuditActionEnum.REJECT_BOOKING })
  @SecuredPostOperation('Reject booking', 'Booking rejected successfully.', CreateBookingDTO)
  @AllowedUserTypes(UserType.SELLER)
  async rejectBooking(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { reason?: string },
    @CurrentUser() user: UserEntity,
  ) {
    return this.bookingService.rejectBooking(user, id, body?.reason);
  }

  @Post(':id/initiate-payment')
  @AuditLog({ action: AuditActionEnum.INITIATE_BOOKING_PAYMENT })
  @SecuredPostOperation('Initiate payment for booking', 'Payment initiated successfully.')
  @AllowedUserTypes(UserType.BUYER)
  async initiateBookingPayment(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<InitBookingPaymentDTO>> {
    return this.bookingService.initiateBookingPayment(user, id);
  }

  // @Get('cron/update-status')
  // @SecuredPostOperation(
  //   'Update bookings status',
  //   'Bookings status updated successfully.',
  //   undefined,
  //   false,
  // )
  // async updateBookingsStatus() {
  //   this.bookingService.updateBookingsStatus().catch((error) => {
  //     console.log(error);
  //   });
  //   return { message: 'Bookings status updated successfully' };
  // }
}
