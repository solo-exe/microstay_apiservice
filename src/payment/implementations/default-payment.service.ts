import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as moment_timezone from 'moment-timezone';
import { AxiosError } from 'axios';

import {
  PaymentService,
  InitiatePaymentPayload,
  InitiatePaymentResponse,
  VerifiedPaymentResponse,
  ChargeTokenizedCardPayload,
  TokenizedCard,
  DeactivateTokenResponse,
} from '../payment.service';
import { TransactionRepository } from 'src/db/repositories/transaction.repository';
import {
  TransactionChannel,
  TransactionDesignation,
  TransactionEntity,
  TransactionStatus,
} from 'src/db/entities/transaction.entity';
import { EmailService } from 'src/email/email.service';
import { ResponseDTO, ResponseFormatter, sha512 } from 'src/helpers';
import { AddBankAccountDTO } from '../dtos/add-bank.dto';
import { UserRepository } from 'src/db/repositories/user.repository';
import { UserEntity } from 'src/db/entities/user.entity';
import { BankAccountRepository } from 'src/db/repositories/bank-account.repository';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { BankAccountResponseDTO } from '../dtos/bank-account-response.dto';

export interface DefaultPaymentDependencies {
  configService: ConfigService;
  transactionRepo: TransactionRepository;
  eventEmitter: EventEmitter2;
  emailService: EmailService;
  userRepo: UserRepository;
  bankAccountRepo: BankAccountRepository;
  definitionRepo: DefinitionRepository;
}

/**
 * Abstract base payment service providing shared helpers and lifecycle utilities
 * for concrete payment provider implementations (e.g., Paystack, Stripe, etc.).
 */
export abstract class DefaultPaymentService implements PaymentService {
  public abstract readonly channel: TransactionChannel;

  protected readonly configService: ConfigService;
  protected readonly transactionRepo: TransactionRepository;
  protected readonly userRepo: UserRepository;
  protected readonly bankAccountRepo: BankAccountRepository;
  protected readonly definitionRepo: DefinitionRepository;
  protected readonly eventEmitter: EventEmitter2;
  protected readonly emailService: EmailService;
  protected readonly logger: Logger;

  constructor(deps: DefaultPaymentDependencies) {
    this.configService = deps.configService;
    this.transactionRepo = deps.transactionRepo;
    this.eventEmitter = deps.eventEmitter;
    this.emailService = deps.emailService;
    this.userRepo = deps.userRepo;
    this.bankAccountRepo = deps.bankAccountRepo;
    this.definitionRepo = deps.definitionRepo;
  }

  // Abstract API that concrete providers must implement
  abstract initiatePayment(payload: InitiatePaymentPayload): Promise<InitiatePaymentResponse>;
  abstract verifyPayment(reference: string): Promise<VerifiedPaymentResponse>;
  abstract reversePayment(input: { reference: string }): Promise<VerifiedPaymentResponse>;
  abstract chargeTokenizedCard(
    payload: ChargeTokenizedCardPayload,
  ): Promise<VerifiedPaymentResponse>;

  abstract listTokenizedCards(customerEmail: string): Promise<TokenizedCard[]>;
  abstract deactivateToken(authorizationCode: string): Promise<DeactivateTokenResponse>;
  abstract validateBankAccountDetails(
    user: UserEntity,
    accountNumber: string,
    bankCode: string,
  ): Promise<void>;
  abstract transfer(input: { reference: string; amount: number }): Promise<void>;

  // Shared utilities
  protected handleError(error: unknown, context: string): never {
    if (error instanceof AxiosError) {
      console.error(
        `Payment Provider API Error in ${context} (${error.response?.status}):`,
        error.response?.data,
      );
      // throw new Error(
      //   `Payment provider API error during ${context}: ${JSON.stringify(
      //     error.response?.data || error.message,
      //   )}`,
      // );
    }
    console.error(`Unexpected error in ${context}:`, error);
    throw error as Error;
  }

  protected toMinorUnit(amountMajor: number, factor = 100): number {
    return Math.ceil(amountMajor * factor);
  }

  protected fromMinorUnit(amountMinor: number, factor = 100): number {
    return Math.floor(amountMinor) / factor;
  }

  /**
   * Generic webhook signature verification using SHA512
   */
  protected verifyWebhookSignature(signature: string, rawBody: string, secretKey: string): boolean {
    if (this.configService?.get<string>('NODE_ENV') === 'local') return true;
    if (!signature || !secretKey) return false;
    const hash = sha512(rawBody, secretKey);
    return hash === signature;
  }

  /**
   * Marks a transaction as successful, persists it, sends email and emits domain events when available.
   */
  protected async markTransactionSuccess(reference: string): Promise<void> {
    if (!this.transactionRepo) return;

    let transaction = await this.transactionRepo.findOne({
      where: { reference },
      relations: ['user'],
    });

    if (!transaction) return;

    transaction.status = TransactionStatus.SUCCESS;
    transaction = await this.transactionRepo.save(transaction);

    await this.sendPaymentConfirmationEmail(transaction);

    if (this.eventEmitter && transaction.designation === TransactionDesignation.BOOKING_PAYMENT) {
      this.eventEmitter.emit('booking.payment.success', {
        userId: transaction.userId,
        reference: transaction.reference,
        amount: transaction.amount,
      });
    }
  }

  /**
   * Sends a payment confirmation email when the email service is available.
   */
  protected async sendPaymentConfirmationEmail(transaction: TransactionEntity): Promise<void> {
    if (!this.emailService) return;

    const { reference, amount, channel, updatedAt, user, type } = transaction;
    if (!user?.email) return;

    const paymentDate = updatedAt
      ? moment_timezone(updatedAt)
          .tz(user?.timezone ?? 'Africa/Lagos')
          .format('DD-MMM-YYYY h:mm A')
      : moment_timezone()
          .tz(user?.timezone ?? 'Africa/Lagos')
          .format('DD-MMM-YYYY h:mm A');

    this.emailService
      .sendPaymentConfirmation({
        email: user.email,
        firstName: user.firstName || 'User',
        amount: amount,
        currency: 'NGN',
        reference: reference,
        paymentDate: paymentDate,
        channel,
        paymentMethod: type,
      })
      .catch(console.error);
  }

  async addBankAccount(
    user: UserEntity,
    payload: AddBankAccountDTO,
  ): Promise<ResponseDTO<BankAccountResponseDTO>> {
    const { accountNumber, accountName, bankCode, bankId } = payload;

    const bank = await this.definitionRepo.findOne({
      where: { baseCode: 'A1', id: Number(bankId) },
    });
    if (!bank) throw new NotFoundException('Bank not found');

    if (bank.additionalCode !== bankCode) throw new BadRequestException('Invalid bank code');

    // External provider validation hook
    await this.validateBankAccountDetails(user, accountNumber, bankCode);

    const existing = await this.bankAccountRepo.findOne({ where: { userId: user.id } });
    if (existing && !existing.deleted) throw new BadRequestException('Bank account already exists');

    if (existing) {
      const updated = await this.bankAccountRepo.save({
        id: existing.id,
        accountNumber,
        accountName,
        bankCode,
        deleted: false,
        deletedAt: null,
      } as any);

      return ResponseFormatter.success(
        'Bank account added successfully',
        new BankAccountResponseDTO(updated as any),
      );
    } else {
      const created = await this.bankAccountRepo.createOne({
        accountNumber,
        accountName,
        bankCode,
        userId: user.id,
      });
      return ResponseFormatter.success(
        'Bank account added successfully',
        new BankAccountResponseDTO(created),
      );
    }
  }

  async updateBankAccount(
    user: UserEntity,
    payload: AddBankAccountDTO,
  ): Promise<ResponseDTO<BankAccountResponseDTO>> {
    const existing = await this.bankAccountRepo.fetchOne({
      userId: user.id,
    } as any);
    if (!existing) return await this.addBankAccount(user, payload);

    let bankCodeToUse: string = payload.bankCode ?? existing.bankCode;
    if (payload.bankId) {
      const bank = await this.definitionRepo.findOne({
        where: { baseCode: 'A1', id: Number(payload.bankId) },
      });
      if (!bank) throw new NotFoundException('Bank not found');
      if (payload.bankCode && bank.additionalCode !== payload.bankCode)
        throw new BadRequestException('Invalid bank code');
      if (!bank.additionalCode) throw new BadRequestException('Invalid bank code');
      bankCodeToUse = bank.additionalCode;
    }

    try {
      // External provider validation hook for updated values
      await this.validateBankAccountDetails(
        user,
        payload.accountNumber ?? existing.accountNumber,
        bankCodeToUse,
      );
    } catch (error) {
      if (error instanceof AxiosError) {
        throw new BadRequestException(error.response?.data.message);
      }
      throw new BadRequestException('Invalid bank account details');
    }

    const updated = await this.bankAccountRepo.updateOne(existing.id, {
      accountNumber: payload.accountNumber ?? existing.accountNumber,
      accountName: payload.accountName ?? existing.accountName,
      bankCode: bankCodeToUse,
    });

    if (!updated) throw new NotFoundException('Bank account not found');

    return ResponseFormatter.success(
      'Bank account updated successfully',
      new BankAccountResponseDTO(updated),
    );
  }

  async deleteBankAccount(user: UserEntity): Promise<ResponseDTO<null>> {
    const existing = await this.bankAccountRepo.fetchOne({
      userId: user.id,
    });
    if (!existing) throw new NotFoundException('Bank account not found');

    const deleted = await this.bankAccountRepo.deleteById(existing.id);
    if (!deleted) throw new BadRequestException('Unable to delete bank account');

    return ResponseFormatter.success('Bank account deleted successfully', null);
  }

  async getBankAccount(user: UserEntity): Promise<ResponseDTO<BankAccountResponseDTO>> {
    const bankAccount = await this.bankAccountRepo.fetchOne({
      userId: user.id,
    });
    if (!bankAccount)
      throw new NotFoundException('No bank account has been submitted on this account');
    return ResponseFormatter.success('Success', new BankAccountResponseDTO(bankAccount));
  }
}
