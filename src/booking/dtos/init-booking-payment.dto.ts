import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class InitBookingPaymentDTO {
  constructor(partial: Partial<InitBookingPaymentDTO>) {
    Object.assign(this, partial);
  }

  @ApiProperty({ description: 'Booking ID' })
  @Expose()
  bookingId: number;

  @ApiProperty({
    description: 'Authorization URL',
    example: 'https://checkout.paystack.com/ybrzih6j50a2pum',
  })
  @Expose()
  authorizationUrl: string;

  @ApiProperty({ description: 'Access code', example: 'ybrzih6j50a2pum' })
  @Expose()
  accessCode: string;

  @ApiProperty({ description: 'Reference', example: 'STA_W19CQwhf2Fh9K' })
  @Expose()
  reference: string;
}
