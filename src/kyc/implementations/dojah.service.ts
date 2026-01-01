import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import * as moment from 'moment';

import { EventEmitter2 } from '@nestjs/event-emitter';
import { EmailService } from '../../email/email.service';
import { UserRepository } from 'src/db/repositories/user.repository';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';
import { DefaultKYCService } from './default-kyc.service';
import { KYCProvider, KYCService } from '../kyc.service';

export interface DojahBVNVerificationResponseEntity {
  bvn: string;
  date_of_birth: string;
  first_name: string;
  gender: string;
  image: string;
  last_name: string;
  middle_name: string;
  phone_number1: string;
  phone_number2: string;
  customer: string;
}

export interface DojahBVNVerificationResponse {
  success: boolean;
  entity?: DojahBVNVerificationResponseEntity;
  error?: any;
}

export interface DojahNINVerificationResponseEntity {
  first_name: string;
  middle_name: string;
  last_name: string;
  date_of_birth: string;
  phone_number: string;
  photo: string;
  gender: string;
  customer: string;
}

export interface DojahNINVerificationResponse {
  success: boolean;
  entity?: DojahNINVerificationResponseEntity;
  error?: any;
}

export interface DojahCACVerificationResponseEntity {
  company_name: string;
  type_of_company: string;
  address: string;
  status: string;
  date_of_registration: string;
  rc_number: string;
  business_number: string;
  email: string;
  state: string;
  city: string;
  lga: string;
  business: string;
}

export interface DojahCACVerificationResponse {
  success: boolean;
  entity?: DojahCACVerificationResponseEntity;
  error?: any;
}

@Injectable()
export class DojahService extends DefaultKYCService implements KYCService {
  private readonly secretKey: string;
  private readonly baseUrl: string;
  private readonly appId: string;
  public readonly provider: KYCProvider;

  constructor(
    private readonly httpService: HttpService,
    configService: ConfigService,
    eventEmitter: EventEmitter2,
    emailService: EmailService,
    userRepo: UserRepository,
    definitionRepo: DefinitionRepository,
  ) {
    super({
      configService,
      eventEmitter,
      emailService,
      userRepo,
      definitionRepo,
    });
    this.provider = KYCProvider.DOJAH;

    this.secretKey = configService.get<string>('DOJAH_SECRET_KEY') as string;
    this.baseUrl = configService.get<string>('DOJAH_BASE_URL') as string;
    this.appId = configService.get<string>('DOJAH_APP_ID') as string;
  }

  async verifyCAC<T>(rc_number: string): Promise<T> {
    try {
      const response =
        //   : AxiosResponse<DojahKycVerificationResponseEntity>
        await lastValueFrom(
          this.httpService.get<any>(`${this.baseUrl}/api/v1/kyc/cac/basic`, {
            headers: {
              Authorization: this.secretKey,
              AppId: this.appId,
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            params: {
              rc_number,
              company_type: 'COMPANY',
            },
          }),
        );

      console.log(response, '<<<<< CAC RESPONSE');
      return { success: true, entity: response.data.entity } as T;
    } catch (error) {
      console.log(error, '<<<<< CAC ERROR');
      if (error instanceof AxiosError) {
        return { success: false, error: error.response?.data.error } as T;
      } else this.handleError(error, 'dojah verifyCAC');
    }
  }

  async verifyBVN<T>(bvn: string): Promise<T> {
    try {
      const response =
        //   : AxiosResponse<DojahKycVerificationResponseEntity>
        await lastValueFrom(
          this.httpService.get<any>(`${this.baseUrl}/api/v1/kyc/bvn/full`, {
            headers: {
              Authorization: this.secretKey,
              AppId: this.appId,
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            params: { bvn },
          }),
        );

      return {
        success: true,
        entity: {
          ...response.data.entity,
          date_of_birth: moment(response.data.entity.date_of_birth, 'DD-MMM-YYYY').format(
            'YYYY-MM-DD',
          ),
        },
      } as T;
    } catch (error) {
      console.log(error, '<<<<< BVN ERROR');
      if (error instanceof AxiosError) {
        return { success: false, error: error.response?.data.error } as T;
      } else this.handleError(error, 'dojah verifyBVN');
    }
  }

  async verifyNIN<T>(nin: string): Promise<T> {
    try {
      const response =
        //   : AxiosResponse<DojahKycVerificationResponseEntity>
        await lastValueFrom(
          this.httpService.get<any>(`${this.baseUrl}/api/v1/kyc/nin`, {
            headers: {
              Authorization: this.secretKey,
              AppId: this.appId,
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            params: { nin },
          }),
        );

      console.log(response, '<<<<< NIN RESPONSE');
      return { success: true, entity: response.data.entity } as T;
    } catch (error) {
      console.log(error, '<<<<< NIN ERROR');
      if (error instanceof AxiosError) {
        return { success: false, error: error.response?.data.error } as T;
      } else this.handleError(error, 'dojah verifyNIN');
    }
  }
}
