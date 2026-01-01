import { Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosError } from 'axios';
import { catchError, firstValueFrom, lastValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

import {
  PaymentService,
  InitiatePaymentPayload,
  InitiatePaymentResponse,
  VerifiedPaymentResponse,
  ChargeTokenizedCardPayload,
  TokenizedCard,
  DeactivateTokenResponse,
  ReversedPaymentResponse,
} from '../payment.service';
import { DefaultPaymentService } from './default-payment.service';
import { TransactionChannel } from '../../db/entities/transaction.entity';
import { TransactionRepository } from 'src/db/repositories/transaction.repository';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EmailService } from '../../email/email.service';
import { UserEntity } from 'src/db/entities/user.entity';
import { UserRepository } from 'src/db/repositories/user.repository';
import { BankAccountRepository } from 'src/db/repositories/bank-account.repository';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';

@Injectable()
export class PaystackService extends DefaultPaymentService implements PaymentService {
  private readonly secretKey: string;
  private readonly baseUrl: string;
  public readonly channel: TransactionChannel;

  constructor(
    private readonly httpService: HttpService,
    configService: ConfigService,
    transactionRepo: TransactionRepository,
    eventEmitter: EventEmitter2,
    emailService: EmailService,
    userRepo: UserRepository,
    bankAccountRepo: BankAccountRepository,
    definitionRepo: DefinitionRepository,
  ) {
    super({
      configService,
      transactionRepo,
      eventEmitter,
      emailService,
      userRepo,
      bankAccountRepo,
      definitionRepo,
    });
    this.channel = TransactionChannel.PAYSTACK;
    this.secretKey = configService.get<string>('PAYSTACK_SECRET_KEY') as string;
    this.baseUrl = configService.get<string>('PAYSTACK_BASE_URL') || 'https://api.paystack.co';

    if (!this.secretKey) {
      throw new Error('PAYSTACK_SECRET_KEY is not set in environment variables.');
    }
  }

  /**
   * Initiates a payment transaction with Paystack.
   * Paystack API: POST /transaction/initialize
   */
  async initiatePayment(payload: InitiatePaymentPayload): Promise<InitiatePaymentResponse> {
    try {
      const response = await lastValueFrom(
        this.httpService.post<any>(
          `${this.baseUrl}/transaction/initialize`,
          {
            amount: Math.ceil(payload.amount * 100),
            email: payload.email,
            currency: payload.currency,
            reference: payload.reference,
            metadata: payload.metadata,
            callback_url: payload.callbackUrl, // Paystack uses callback_url
          },
          {
            headers: {
              Authorization: `Bearer ${this.secretKey}`,
              Accept: 'application/json',
            },
            responseType: 'json',
          },
        ),
      );

      const data = response.data.data;
      return {
        authorizationUrl: data.authorization_url,
        accessCode: data.access_code,
        reference: payload.reference,
      };
    } catch (error) {
      this.handleError(error, 'initiatePayment');
    }
  }

  /**
   * Verifies the status of a payment transaction with Paystack.
   * Paystack API: GET /transaction/verify/{reference}
   */
  async verifyPayment(reference: string): Promise<VerifiedPaymentResponse> {
    try {
      const response = await lastValueFrom(
        this.httpService.get<any>(`${this.baseUrl}/transaction/verify/${reference}`),
      );
      const data = response.data.data;

      return {
        status: data.status,
        reference: data.reference,
        amount: data.amount,
        currency: data.currency,
        paidAt: data.paid_at ? new Date(data.paid_at as string) : undefined,
        channel: data.channel,
        cardDetails: data.authorization
          ? {
              last4: data.authorization.last4,
              expMonth: data.authorization.exp_month,
              expYear: data.authorization.exp_year,
              cardType: data.authorization.card_type,
              bank: data.authorization.bank,
              reusable: data.authorization.reusable,
              authorizationCode: data.authorization.authorization_code,
            }
          : undefined,
        customerEmail: data.customer?.email,
        provider: this.channel,
        providerResponse: response.data,
      };
    } catch (error) {
      this.handleError(error, 'verifyPayment');
    }
  }

  async reversePayment(input: { reference: string }): Promise<ReversedPaymentResponse> {
    try {
      const { reference } = input;
      const response = await lastValueFrom(
        this.httpService.post<any>(
          `${this.baseUrl}/refund`,
          {
            transaction: reference,
          },
          {
            headers: {
              Authorization: `Bearer ${this.secretKey}`,
              Accept: 'application/json',
            },
            responseType: 'json',
          },
        ),
      );
      return response.data;
    } catch (error) {
      console.log(error);
      this.handleError(error, 'refundPayment');
    }
  }

  /**
   * Charges a previously tokenized card using Paystack.
   * Paystack API: POST /transaction/charge_authorization
   */
  async chargeTokenizedCard(payload: ChargeTokenizedCardPayload): Promise<VerifiedPaymentResponse> {
    console.log(payload);
    throw new Error('Method not implemented');
  }

  /**
   * Lists all tokenized cards for a given customer.
   * Paystack API: First GET /customer to get customer_code, then GET /authorization?customer={customer_code}
   */
  async listTokenizedCards(customerEmail: string): Promise<TokenizedCard[]> {
    console.log(customerEmail);
    throw new Error('Method not implemented');
  }

  /**
   * Deactivates/disables a tokenized card so it can no longer be charged.
   * Paystack API: POST /authorization/deactivate
   */
  async deactivateToken(authorizationCode: string): Promise<DeactivateTokenResponse> {
    console.log(authorizationCode);
    throw new Error('Method not implemented');
  }

  /**
   * Processes Paystack webhook events
   * @param payload - The webhook payload from Paystack
   * @param signature - The signature from the X-Paystack-Signature header
   * @param rawBody - The raw request body as string for signature verification
   * @returns Promise<{ status: string; message?: string }>
   */
  async handleWebhook(
    payload: any,
    signature: string,
    rawBody: string,
  ): Promise<{ status: string; message?: string }> {
    try {
      // Verify webhook signature for security
      if (!this.verifyWebhookSignature(signature, rawBody, this.secretKey)) {
        throw new UnauthorizedException('Invalid webhook signature');
      }

      const { event, data } = payload;

      // Handle different webhook events
      switch (event) {
        case 'charge.success':
          return await this.handleChargeSuccess(data);
        case 'charge.failed':
          return await this.handleChargeFailed(data);
        case 'transfer.success':
          return await this.handleTransferSuccess(data);
        case 'transfer.failed':
          return await this.handleTransferFailed(data);
        case 'refund.processed':
          return await this.handleRefundProcessed(data);
        case 'refund.failed':
          return await this.handleRefundFailed(data);
        default:
          return { status: 'ignored', message: `Unhandled event: ${event}` };
      }
    } catch (error) {
      console.error('Paystack webhook processing error:', error);
      throw error;
    }
  }

  /**
   * Handles successful charge events
   */
  private async handleChargeSuccess(data: any): Promise<{ status: string; message?: string }> {
    const { reference, amount, currency } = data;

    console.log(`Payment successful for reference: ${reference}, amount: ${amount} ${currency}`);

    await this.markTransactionSuccess(reference);

    return {
      status: 'success',
      message: `Payment processed successfully for reference: ${reference}`,
    };
  }

  /**
   * Handles failed charge events
   */
  private async handleChargeFailed(data: any): Promise<{ status: string; message?: string }> {
    const { reference, amount, currency, failure_reason } = data;

    console.log(
      `Payment failed for reference: ${reference}, amount: ${amount} ${currency}, reason: ${failure_reason}`,
    );

    return {
      status: 'failed',
      message: `Payment failed for reference: ${reference}`,
    };
  }

  /**
   * Handles successful transfer events
   */
  private async handleTransferSuccess(data: any): Promise<{ status: string; message?: string }> {
    const { reference, amount, currency } = data;

    console.log(`Transfer successful for reference: ${reference}, amount: ${amount} ${currency}`);

    return {
      status: 'success',
      message: `Transfer processed successfully for reference: ${reference}`,
    };
  }

  /**
   * Handles failed transfer events
   */
  private async handleTransferFailed(data: any): Promise<{ status: string; message?: string }> {
    const { reference, amount, currency } = data;

    console.log(`Transfer failed for reference: ${reference}, amount: ${amount} ${currency}`);

    return {
      status: 'failed',
      message: `Transfer failed for reference: ${reference}`,
    };
  }

  /**
   * Handles processed refund events
   */
  private async handleRefundProcessed(data: any): Promise<{ status: string; message?: string }> {
    const { reference, amount, currency } = data;

    console.log(`Refund processed for reference: ${reference}, amount: ${amount} ${currency}`);

    return {
      status: 'success',
      message: `Refund processed successfully for reference: ${reference}`,
    };
  }

  /**
   * Handles failed refund events
   */
  private async handleRefundFailed(data: any): Promise<{ status: string; message?: string }> {
    const { reference, amount, currency } = data;

    console.log(`Refund failed for reference: ${reference}, amount: ${amount} ${currency}`);

    return {
      status: 'failed',
      message: `Refund failed for reference: ${reference}`,
    };
  }

  async createTransferReciepient(user: UserEntity, account_number: string, bank_code: string) {
    const payload = {
      type: 'nuban',
      name: `${user.firstName} ${user.lastName}`,
      account_number,
      bank_code: String(bank_code),
      currency: 'NGN',
    };
    try {
      const response = await firstValueFrom(
        this.httpService
          .post(`${this.baseUrl}/transferrecipient`, payload, {
            headers: {
              Authorization: `Bearer ${this.secretKey}`,
              Accept: 'application/json',
            },
            responseType: 'json',
          })
          .pipe(
            catchError((error: AxiosError) => {
              throw error;
            }),
          ),
      );
      return response.data;
    } catch (error) {
      const errorData: { message: string } = error.response.data;
      throw new ServiceUnavailableException(errorData.message, errorData as Error);
    }
  }

  async transfer(input: { reference: string; amount: number }) {
    try {
      const { reference } = input;
      const response = await lastValueFrom(
        this.httpService.post<any>(
          `${this.baseUrl}/transfer`,
          {
            transaction: reference,
          },
          {
            headers: {
              Authorization: `Bearer ${this.secretKey}`,
              Accept: 'application/json',
            },
            responseType: 'json',
          },
        ),
      );
      return response.data;
    } catch (error) {
      console.log(error);
      this.handleError(error, 'refundPayment');
    }
  }

  async validateBankAccountDetails(
    user: UserEntity,
    accountNumber: string,
    bankCode: string,
  ): Promise<any> {
    // Will throw if validation fails
    const data = await this.createTransferReciepient(user, accountNumber, bankCode);
    return data;
  }
}
