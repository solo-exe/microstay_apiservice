// Define interfaces for strongly-typed config structure
export interface InternalAccountConfig {
  email: string;
}

export interface InternalAccountSettings {
  production: InternalAccountConfig;
  development: InternalAccountConfig;
  local: InternalAccountConfig;
}

export interface ListingPurchaseSettings {
  systemShare: number;
  sellerShare: number;
  systemDepositShare: number;
}

export interface PurchaseSettings {
  listing: {
    SHORT_STAY: ListingPurchaseSettings;
    LONG_STAY: ListingPurchaseSettings;
  };
  vehicle: ListingPurchaseSettings;
  event: ListingPurchaseSettings;
}

export interface AppConfig {
  otpValidity: number;
  resourceUrlLimit: number;
  internalAccount: InternalAccountSettings;
  purchaseSettings: PurchaseSettings;
}

export const config = (): AppConfig => ({
  // AUTH
  otpValidity: 30,

  // UPLOAD
  resourceUrlLimit: 604800,

  internalAccount: {
    production: {
      email: 'admin@stayassist.com.ng',
    },
    development: {
      email: 'admin@gmail.com',
    },
    local: {
      email: 'johndoe@gmail.com',
    },
  },
  purchaseSettings: {
    listing: {
      SHORT_STAY: {
        systemShare: 0.11,
        sellerShare: 0.89,
        systemDepositShare: 0,
      },
      LONG_STAY: {
        systemShare: 0.11,
        sellerShare: 0.89,
        systemDepositShare: 0,
      },
    },
    vehicle: {
      systemShare: 0.1,
      sellerShare: 0.9,
      systemDepositShare: 0,
    },
    event: {
      systemShare: 0.08,
      sellerShare: 0.92,
      systemDepositShare: 0,
    },
  },
});
