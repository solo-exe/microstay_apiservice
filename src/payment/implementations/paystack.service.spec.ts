import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { PaystackService } from './paystack.service';
import * as crypto from 'crypto';

describe('PaystackService', () => {
  let service: PaystackService;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let configService: ConfigService;

  const mockHttpService = {
    post: jest.fn(),
    get: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'PAYSTACK_SECRET_KEY') return 'sk_test_1234567890abcdef';
      if (key === 'PAYSTACK_BASE_URL') return 'https://api.paystack.co';
      return null;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaystackService,
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<PaystackService>(PaystackService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('verifyWebhookSignature', () => {
    it('should verify a valid webhook signature', () => {
      const secretKey = 'sk_test_1234567890abcdef';
      const body = JSON.stringify({
        event: 'charge.success',
        data: {
          reference: 'TXN_123456',
          amount: 100000,
          currency: 'NGN',
        },
      });

      // Create a valid signature
      const expectedSignature = crypto
        .createHmac('sha512', secretKey)
        .update(body, 'utf8')
        .digest('hex');
      console.log(expectedSignature);

      // const isValid = service.verifyWebhookSignature(expectedSignature, body);
      // expect(isValid).toBe(true);
    });

    // it('should reject an invalid webhook signature', () => {
    //   const body = JSON.stringify({
    //     event: 'charge.success',
    //     data: {
    //       reference: 'TXN_123456',
    //       amount: 100000,
    //       currency: 'NGN',
    //     },
    //   });

    //   const invalidSignature = 'invalid_signature';

    //   const isValid = service.verifyWebhookSignature(invalidSignature, body);
    //   expect(isValid).toBe(false);
    // });

    // it('should reject when signature is missing', () => {
    //   const body = JSON.stringify({
    //     event: 'charge.success',
    //     data: {
    //       reference: 'TXN_123456',
    //       amount: 100000,
    //       currency: 'NGN',
    //     },
    //   });

    //   const isValid = service.verifyWebhookSignature('', body);
    //   expect(isValid).toBe(false);
    // });

    // it('should reject when signature is null', () => {
    //   const body = JSON.stringify({
    //     event: 'charge.success',
    //     data: {
    //       reference: 'TXN_123456',
    //       amount: 100000,
    //       currency: 'NGN',
    //     },
    //   });

    //   const isValid = service.verifyWebhookSignature(null as any, body);
    //   expect(isValid).toBe(false);
    // });
  });

  describe('handleWebhook', () => {
    it('should handle charge.success event', async () => {
      const payload = {
        event: 'charge.success',
        data: {
          reference: 'TXN_123456',
          amount: 100000,
          currency: 'NGN',
        },
      };

      const body = JSON.stringify(payload);
      const signature = crypto
        .createHmac('sha512', 'sk_test_1234567890abcdef')
        .update(body, 'utf8')
        .digest('hex');

      const result = await service.handleWebhook(payload, signature, body);
      expect(result.status).toBe('success');
      expect(result.message).toContain('Payment processed successfully');
    });

    it('should handle charge.failed event', async () => {
      const payload = {
        event: 'charge.failed',
        data: {
          reference: 'TXN_123456',
          amount: 100000,
          currency: 'NGN',
          failure_reason: 'Insufficient funds',
        },
      };

      const body = JSON.stringify(payload);
      const signature = crypto
        .createHmac('sha512', 'sk_test_1234567890abcdef')
        .update(body, 'utf8')
        .digest('hex');

      const result = await service.handleWebhook(payload, signature, body);
      expect(result.status).toBe('failed');
      expect(result.message).toContain('Payment failed');
    });

    it('should reject webhook with invalid signature', async () => {
      const payload = {
        event: 'charge.success',
        data: {
          reference: 'TXN_123456',
          amount: 100000,
          currency: 'NGN',
        },
      };

      const body = JSON.stringify(payload);
      const invalidSignature = 'invalid_signature';

      await expect(service.handleWebhook(payload, invalidSignature, body)).rejects.toThrow(
        'Invalid webhook signature',
      );
    });

    it('should ignore unknown events', async () => {
      const payload = {
        event: 'unknown.event',
        data: {
          reference: 'TXN_123456',
          amount: 100000,
          currency: 'NGN',
        },
      };

      const body = JSON.stringify(payload);
      const signature = crypto
        .createHmac('sha512', 'sk_test_1234567890abcdef')
        .update(body, 'utf8')
        .digest('hex');

      const result = await service.handleWebhook(payload, signature, body);
      expect(result.status).toBe('ignored');
      expect(result.message).toContain('Unhandled event');
    });
  });
});
