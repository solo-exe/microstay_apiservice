import { TransactionChannel, TransactionStatus } from 'src/db/entities/transaction.entity';
import { BankAccountResponseDTO } from './dtos/bank-account-response.dto';
import { AddBankAccountDTO } from './dtos/add-bank.dto';
import { ResponseDTO } from 'src/helpers';
import { UserEntity } from 'src/db/entities/user.entity';

// This is our abstract "token" for dependency injection
export const PAYMENT_SERVICE = 'PaymentService';

export interface InitiatePaymentPayload {
  amount: number;
  email: string;
  currency: string; // e.g., 'NGN'
  reference: string;
  metadata?: Record<string, any>;
  callbackUrl?: string;
}

export interface InitiatePaymentResponse {
  /** The URL to redirect the user to for payment authorization. */
  authorizationUrl: string;
  /** A short-lived code for the transaction, can be used on the frontend. */
  accessCode: string;
  /** The unique reference for this transaction. */
  reference: string;
}

export interface ReversedPaymentResponse {
  status: TransactionStatus;
  reference: string;
  amount: number;
  currency: string;
  paidAt?: Date;
  channel?: string; // e.g., 'card', 'bank'
  cardDetails?: {
    last4: string;
    expMonth: string;
    expYear: string;
    cardType: string;
    bank: string;
    reusable: boolean;
    /** The token for charging the card in the future. */
    authorizationCode?: string;
  };
  customerEmail?: string;
  provider: TransactionChannel;
  /** The raw response from the payment provider for debugging or additional details. */
  providerResponse: any;
}

export interface VerifiedPaymentResponse {
  status: TransactionStatus;
  reference: string;
  amount: number;
  currency: string;
  paidAt?: Date;
  channel?: string; // e.g., 'card', 'bank'
  cardDetails?: {
    last4: string;
    expMonth: string;
    expYear: string;
    cardType: string;
    bank: string;
    reusable: boolean;
    /** The token for charging the card in the future. */
    authorizationCode?: string;
  };
  customerEmail?: string;
  provider: TransactionChannel;
  /** The raw response from the payment provider for debugging or additional details. */
  providerResponse: any;
}

export interface ChargeTokenizedCardPayload {
  /** Amount in the lowest currency unit (e.g., kobo) */
  amount: number;
  email: string;
  /** The token representing the card to be charged. */
  authorizationCode: string;
  currency?: string;
  reference?: string;
  metadata?: Record<string, any>;
}

export interface TokenizedCard {
  authorizationCode: string;
  bin: string;
  last4: string;
  expMonth: string;
  expYear: string;
  cardType: string;
  bank: string;
  countryCode: string;
  reusable: boolean;
  isDefault?: boolean;
}

export interface DeactivateTokenResponse {
  success: boolean;
  message: string;
}

export interface PaymentService {
  channel: TransactionChannel;

  /**
   * Initiates a payment transaction.
   * @param payload - The details for the payment.
   * @returns A promise that resolves with the authorization details.
   */
  initiatePayment(payload: InitiatePaymentPayload): Promise<InitiatePaymentResponse>;

  reversePayment(payload: { reference: string }): Promise<ReversedPaymentResponse>;

  /**
   * Verifies the status of a payment transaction.
   * @param reference - The unique reference of the transaction to verify.
   * @returns A promise that resolves with the detailed status of the transaction.
   */
  verifyPayment(reference: string): Promise<VerifiedPaymentResponse>;

  /**
   * Charges a previously tokenized card.
   * @param payload - The details for charging the card.
   * @returns A promise that resolves with the transaction verification details.
   */
  chargeTokenizedCard(payload: ChargeTokenizedCardPayload): Promise<VerifiedPaymentResponse>;

  /**
   * Lists all tokenized cards for a given customer.
   * @param customerEmail - The email of the customer whose cards to fetch.
   * @returns A promise that resolves with an array of tokenized cards.
   */
  listTokenizedCards(customerEmail: string): Promise<TokenizedCard[]>;

  /**
   * Deactivates/disables a tokenized card so it can no longer be charged.
   * @param authorizationCode - The authorization code of the card to deactivate.
   * @returns A promise that resolves with the result of the deactivation.
   */
  deactivateToken(authorizationCode: string): Promise<DeactivateTokenResponse>;

  /**
   * Adds a bank account.
   * @param payload - The details for adding the bank account.
   * @returns A promise that resolves with the bank account.
   */
  addBankAccount(
    user: UserEntity,
    payload: AddBankAccountDTO,
  ): Promise<ResponseDTO<BankAccountResponseDTO>>;

  updateBankAccount(
    user: UserEntity,
    payload: AddBankAccountDTO,
  ): Promise<ResponseDTO<BankAccountResponseDTO>>;

  deleteBankAccount(user: UserEntity): Promise<ResponseDTO<null>>;

  getBankAccount(user: UserEntity): Promise<ResponseDTO<BankAccountResponseDTO>>;

  validateBankAccountDetails(
    user: UserEntity,
    accountNumber: string,
    bankCode: string,
  ): Promise<any>;

  transfer(input: { reference: string; amount: number }): Promise<void>;
}
