import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BookingService } from './booking.service';

@Injectable()
// export class BookingSchedulerService implements OnApplicationBootstrap {
export class BookingSchedulerService {
  private readonly logger = new Logger(BookingSchedulerService.name);

  constructor(private readonly bookingService: BookingService) {}

  // onApplicationBootstrap() {
  //   // Dev-only: trigger the job shortly after startup so you don't wait for cron
  //   if (process.env.NODE_ENV === 'production') return;
  //   setTimeout(() => {
  //     this.logger.log('DEV: Triggering booking status update and auto-accept immediately');
  //     this.bookingService
  //       .updateBookingsStatus()
  //       .then(() => this.bookingService.updateBookingsStatus())
  //       .then(() => this.bookingService.autoAcceptBookings())
  //       .then(() => {
  //         this.logger.log('DEV: One-off immediate run completed');
  //       })
  //       .catch((error) => {
  //         this.logger.error('DEV: Immediate run failed', error?.stack);
  //       });
  //   }, 2000);
  // }

  /**
   * Cron job that runs daily at 12:00 AM to update bookings status
   * This will check for all accepted bookings where check-in date is today (to activate)
   * and all active bookings where check-out date has passed (to complete)
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT, {
    name: 'update-bookings-status',
    timeZone: 'Africa/Lagos', // Nigerian timezone
  })
  async handleUpdateBookingsStatus() {
    this.logger.log('Starting scheduled task: Update bookings status; Auto accept bookings');

    try {
      await this.bookingService.updateBookingsStatus();
      await this.bookingService.autoAcceptBookings();

      this.logger.log('Scheduled task completed: Update bookings status');
    } catch (error) {
      this.logger.error('Scheduled task failed: Update bookings status', error.stack);
    }
  }

  // /**
  //  * Cron job that runs every hour to check for bookings that need status updates
  //  * This is a backup in case the daily job fails or for more frequent updates
  //  */
  // @Cron(CronExpression.EVERY_HOUR, {
  //   name: 'hourly-booking-status-check',
  //   timeZone: 'Africa/Lagos',
  // })
  // async handleHourlyBookingStatusCheck() {
  //   this.logger.log('Starting hourly booking status check');

  //   try {
  //     await this.bookingService.updateBookingsStatus();
  //     this.logger.log('Hourly booking status check completed');
  //   } catch (error) {
  //     this.logger.error('Hourly booking status check failed', error.stack);
  //   }
  // }

  /**
   * Cron job that runs every hour to check for bookings that need status updates
   * This is a backup in case the daily job fails or for more frequent updates
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM, {
    name: 'hourly-booking-status-check',
    timeZone: 'Africa/Lagos',
  })
  async handleDailyDepositTransfer() {
    this.logger.log('Starting hourly booking status check');

    try {
      await this.bookingService.handleSecurityDeposits();
      this.logger.log('Hourly booking status check completed');
    } catch (error) {
      this.logger.error('Hourly booking status check failed', error.stack);
    }
  }
}
