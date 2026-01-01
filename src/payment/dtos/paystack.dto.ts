import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsString } from 'class-validator';

export class PaystackWebhookPayloadDTO {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'event name', example: 'charge.success', type: String })
  event: string;

  @IsObject()
  @ApiProperty({
    description: 'data',
    type: Object,
    example: {
      status: 'success',
      reference: 'T887606184945302',
      amount: 12000,
      gateway_response: 'Successful',
      paid_at: '2025-04-13T11:25:17.000Z',
      created_at: '2025-04-13T11:24:51.000Z',
      channel: 'card',
      currency: 'NGN',
      authorization: {
        authorization_code: 'AUTH_7u86ye3shm',
        bin: '408408',
        last4: '4081',
        exp_month: '12',
        exp_year: '2030',
        channel: 'card',
        card_type: 'visa',
        bank: 'TEST BANK',
        country_code: 'NG',
        brand: 'visa',
        reusable: true,
        signature: 'SIG_…',
      },
      customer: {
        id: 183186583,
        email: 'johndoe@gmail.com',
        customer_code: 'CUS_htsluzfy3xfxk9n',
        risk_action: 'default',
      },
      source: {
        type: 'web',
        source: 'checkout',
        entry_point: 'request_inline',
      },
    },
  })
  data: {
    reference: string;
    amount: number;
  };
}
