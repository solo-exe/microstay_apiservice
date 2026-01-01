// Abstract "token" for dependency injection
export const KYC_SERVICE = 'KYCService';

export enum KYCProvider {
  DOJAH = 'DOJAH',
}

export enum KYCItemType {
  BVN = 'BVN',
  NIN = 'NIN',
  CAC = 'CAC',
}

export interface KYCService {
  provider: KYCProvider;

  verifyCAC<T>(rc_number: string): Promise<T>;

  verifyBVN<T>(bvn: string): Promise<T>;

  verifyNIN<T>(nin: string): Promise<T>;
}
