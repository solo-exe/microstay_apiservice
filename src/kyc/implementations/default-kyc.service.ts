import { AxiosError } from 'axios';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { EmailService } from 'src/email/email.service';
import { UserRepository } from 'src/db/repositories/user.repository';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';
import { KYCProvider, KYCService } from '../kyc.service';

export interface DefaultKYCDependencies {
  configService: ConfigService;
  eventEmitter: EventEmitter2;
  emailService: EmailService;
  userRepo: UserRepository;
  definitionRepo: DefinitionRepository;
}

/**
 * Abstract base kyc service providing shared helpers and lifecycle utilities
 * for concrete kyc provider implementations (e.g., Dojah, VerifyMe, etc.).
 */
export abstract class DefaultKYCService implements KYCService {
  public abstract readonly provider: KYCProvider;

  protected readonly configService: ConfigService;
  protected readonly userRepo: UserRepository;
  protected readonly definitionRepo: DefinitionRepository;
  protected readonly eventEmitter: EventEmitter2;
  protected readonly emailService: EmailService;

  constructor(deps: DefaultKYCDependencies) {
    this.configService = deps.configService;
    this.eventEmitter = deps.eventEmitter;
    this.emailService = deps.emailService;
    this.userRepo = deps.userRepo;
    this.definitionRepo = deps.definitionRepo;
  }

  abstract verifyCAC<T>(rc_number: string): Promise<T>;

  abstract verifyBVN<T>(bvn: string): Promise<T>;

  abstract verifyNIN<T>(nin: string): Promise<T>;

  // Shared utilities
  protected handleError(error: unknown, context: string): never {
    if (error instanceof AxiosError) {
      console.error(
        `KYC Provider API Error in ${context} (${error.response?.status}):`,
        error.response?.data,
      );
      throw new Error(
        `KYC provider API error during ${context}: ${JSON.stringify(
          error.response?.data || error.message,
        )}`,
      );
    }
    console.error(`Unexpected error in ${context}:`, error);
    throw error as Error;
  }
}
