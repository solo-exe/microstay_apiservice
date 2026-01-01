export enum AuditActionEnum {
  // AUTH
  REGISTER_BUYER = 'REGISTER_BUYER',
  REGISTER_SELLER = 'REGISTER_SELLER',
  REGISTER_ADMIN = 'REGISTER_ADMIN',
  LOGIN_USER = 'LOGIN_USER',
  CONFIRM_OTP = 'CONFIRM_OTP',
  INIT_RESET_PASSWORD = 'INIT_RESET_PASSWORD',
  RESET_PASSWORD = 'RESET_PASSWORD',
  CHANGE_PASSWORD = 'CHANGE_PASSWORD',
  GET_PROFILE = 'GET_PROFILE',
  LOGOUT = 'LOGOUT',
  DELETE_ACCOUNT = 'DELETE_ACCOUNT',
  RESEND_REGISTER_OTP = 'RESEND_REGISTER_OTP',

  // META
  UPLOAD_IMAGE = 'UPLOAD_IMAGE',
  UPLOAD_FILE = 'UPLOAD_FILE',
  UPLOAD_PDF = 'UPLOAD_PDF',
  JOIN_WAITLIST = 'JOIN_WAITLIST',
  SEARCH_ADDRESS = 'SEARCH_ADDRESS',
  VALIDATE_BANK = 'VALIDATE_BANK',

  // LISTING
  CREATE_LISTING = 'CREATE_LISTING',
  UPDATE_LISTING = 'UPDATE_LISTING',

  //WEBHOOKS
  PAYSTACK_WEBHOOK = 'PAYSTACK_WEBHOOK',

  SUBMIT_KYC = 'SUBMIT_KYC',

  //BOOKING
  CREATE_BOOKING_DRAFT = 'CREATE_BOOKING_DRAFT',
  GET_BOOKINGS = 'GET_BOOKINGS',
  GET_BOOKING = 'GET_BOOKING',
  UPDATE_BOOKING = 'UPDATE_BOOKING',
  DELETE_BOOKING = 'DELETE_BOOKING',
  ACCEPT_BOOKING = 'ACCEPT_BOOKING',
  REJECT_BOOKING = 'REJECT_BOOKING',
  INITIATE_BOOKING_PAYMENT = 'INITIATE_BOOKING_PAYMENT',
}

export const AuditActionMap: Record<AuditActionEnum, { action: string; description: string }> = {
  // Auth actions
  [AuditActionEnum.REGISTER_BUYER]: {
    action: 'init-buyer-registration',
    description: 'Buyer inititiated registration',
  },
  [AuditActionEnum.RESEND_REGISTER_OTP]: {
    action: 'resend-registration otp',
    description: 'Registration Otp Reinitiated',
  },

  [AuditActionEnum.REGISTER_SELLER]: {
    action: 'init-seller-registration',
    description: 'Seller inititiated registration',
  },
  [AuditActionEnum.REGISTER_ADMIN]: {
    action: 'init-admin-registration',
    description: 'Admin inititiated registration',
  },
  [AuditActionEnum.CONFIRM_OTP]: {
    action: 'otp-confirmation',
    description: 'User confirmed OTP',
  },
  [AuditActionEnum.LOGIN_USER]: {
    action: 'login-user',
    description: 'User logged in',
  },
  [AuditActionEnum.INIT_RESET_PASSWORD]: {
    action: 'initialize-password-reset',
    description: 'User initiated password reset',
  },
  [AuditActionEnum.RESET_PASSWORD]: {
    action: 'reset-password',
    description: 'User reset password',
  },
  [AuditActionEnum.CHANGE_PASSWORD]: {
    action: 'change-password',
    description: 'User changed password',
  },
  [AuditActionEnum.GET_PROFILE]: {
    action: 'get-profile',
    description: 'User fetched profile',
  },
  [AuditActionEnum.LOGOUT]: {
    action: 'logout',
    description: 'User logged out',
  },
  [AuditActionEnum.DELETE_ACCOUNT]: {
    action: 'delete-account',
    description: 'User deleted account',
  },

  // Meta actions
  [AuditActionEnum.UPLOAD_IMAGE]: {
    action: 'upload-image',
    description: 'User uploaded an image',
  },
  [AuditActionEnum.UPLOAD_FILE]: {
    action: 'upload-file',
    description: 'User uploaded a file',
  },
  [AuditActionEnum.UPLOAD_PDF]: {
    action: 'upload-pdf',
    description: 'User uploaded a PDF file',
  },
  [AuditActionEnum.JOIN_WAITLIST]: {
    action: 'join-waitlist',
    description: 'User joined the waitlist',
  },

  // Listing actions
  [AuditActionEnum.SEARCH_ADDRESS]: {
    action: 'search-address',
    description: 'User searched for an address',
  },
  [AuditActionEnum.VALIDATE_BANK]: {
    action: 'validate-bank',
    description: 'User validated bank account',
  },
  [AuditActionEnum.CREATE_LISTING]: {
    action: 'create-listing',
    description: 'User created a new listing',
  },
  [AuditActionEnum.UPDATE_LISTING]: {
    action: 'update-listing',
    description: 'User updated a new listing',
  },

  //KYC
  [AuditActionEnum.SUBMIT_KYC]: {
    action: 'submit-kyc',
    description: 'User Submitted KYC',
  },

  // Webhooks
  [AuditActionEnum.PAYSTACK_WEBHOOK]: {
    action: 'paystack-webhook',
    description: 'Paystack webhook received',
  },

  // Bookings
  [AuditActionEnum.CREATE_BOOKING_DRAFT]: {
    action: 'create-booking-draft',
    description: 'User created a new booking draft',
  },
  [AuditActionEnum.GET_BOOKINGS]: {
    action: 'get-bookings',
    description: 'User fetched bookings',
  },
  [AuditActionEnum.GET_BOOKING]: {
    action: 'get-booking',
    description: 'User fetched a booking',
  },
  [AuditActionEnum.UPDATE_BOOKING]: {
    action: 'update-booking',
    description: 'User updated a booking',
  },
  [AuditActionEnum.DELETE_BOOKING]: {
    action: 'delete-booking',
    description: 'User deleted a booking',
  },
  [AuditActionEnum.ACCEPT_BOOKING]: {
    action: 'accept-booking',
    description: 'User accepted a booking',
  },
  [AuditActionEnum.REJECT_BOOKING]: {
    action: 'reject-booking',
    description: 'User rejected a booking',
  },
  [AuditActionEnum.INITIATE_BOOKING_PAYMENT]: {
    action: 'initiate-booking-payment',
    description: 'User initiated a booking payment',
  },
};
