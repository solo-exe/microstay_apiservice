import { Expose } from 'class-transformer';
import { IsArray, IsObject, ValidateIf, ValidateNested } from 'class-validator';
import { Readable } from 'stream';
import * as crypto from 'crypto';
import * as path from 'path';
import * as fs from 'fs';

export const formatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
});

export const toNearest = (number: number | string, n: number = 2) => {
  if (isNaN(Number(number))) throw new Error('Invalid number at toNearest call');
  return Math.round((+number + Number.EPSILON) * 10 ** n) / 10 ** n;
};

export function cleanPhoneNumber(phone: string, prefix: string = '0'): string | null {
  try {
    const ext = '234';
    if (phone.indexOf('+') === 0) phone = phone.substr(1);
    if (phone.indexOf(ext) === 0 && phone.length > 11) {
      phone = phone.substr(ext.length);
    }
    if (phone.indexOf('0') === 0) phone = phone.substr(1);
    if (isNaN(Number(phone)) || phone.length !== 10) {
      return null;
    }
    return prefix + phone;
  } catch {
    return null;
  }
}

export const capitalizeFirstLetter = (str: string): string => {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const generateOTP = (length: number = 6): string => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * digits.length)];
  }
  return otp;
};

export class ResponseMetaDTO<
  T = {
    total: number;
    limit: number;
    page: number;
    pageCount: number;
  },
> {
  constructor(partial: Partial<T>) {
    Object.assign(this, partial);
  }

  @Expose()
  total: number;

  @Expose()
  limit: number;

  @Expose()
  page: number;

  @Expose()
  pageCount: number;
}

export class ResponseDTO<T = any> {
  constructor(partial: ResponseDTO<T>) {
    Object.assign(this, partial);
  }

  @Expose()
  success: boolean;

  @Expose()
  status: string;

  @Expose()
  message: string;

  @Expose()
  @ValidateIf((obj) => Array.isArray(obj.field) || typeof obj.field === 'object')
  @IsArray()
  @IsObject()
  @ValidateNested({ each: true })
  data?: T;

  @Expose()
  @IsObject()
  meta?: ResponseMetaDTO;
}

export class ResponseFormatter {
  public static success<T>(
    message: string = 'Success',
    data?: T,
    meta?: any,
    success: boolean = true,
  ): ResponseDTO<T> {
    return new ResponseDTO<T>({
      success,
      status: 'success',
      message,
      data,
      meta,
    });
  }

  static error(message: string): ResponseDTO<null> {
    return {
      success: false,
      status: 'error',
      message,
      data: null,
    };
  }
}

export const isValidPassword = (password: string): boolean =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(password);

export function bufferToStream(buffer: Buffer): Readable {
  const stream = new Readable();
  stream.push(buffer);
  stream.push(null);
  return stream;
}

export const sha512 = (text: string, hashKey: string) => {
  const hash = crypto.createHmac('sha512', hashKey);
  const data = hash.update(text, 'utf-8');
  return data.digest('hex');
};

export function writeObjectToFile(filename: string, data: object): void {
  // Construct the full path
  if (!filename.endsWith('.json')) {
    filename = filename + '.json';
  }
  const filePath = path.join(__dirname, filename);

  // Serialize the object to JSON
  const jsonContent = JSON.stringify(data, null, 2);

  // Write the JSON content to the file
  fs.writeFile(filePath, jsonContent, 'utf8', (err) => {
    if (err) {
      console.error('An error occurred while writing JSON to file:', err);
    } else {
      console.log('JSON file has been saved.');
    }
  });
}

export const generateReference = (pre: string = 'STA_', length = 13) => {
  const randomChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < length; i++) {
    pre += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
  }
  return pre;
};

// export const getCurrentTimestamp = async (): Promise<string> => {
//   // You might need to inject the DataSource if you are using the new TypeOrm approach
//   // Or get the connection instance in a different way depending on your TypeOrm setup
//   // For simplicity, assuming you have access to a connection or DataSource instance
//   // Replace 'connection' with your actual TypeOrm connection or DataSource instance name
//   // For example, if you inject DataSource: private dataSource: DataSource,
//   // const connection = this.dataSource;
//   // If using getConnection:
//   const connection = await getConnection();

//   const result = await connection.query('SELECT CURRENT_TIMESTAMP');
//   return result[0].CURRENT_TIMESTAMP;
// };

function safeDeepClone<T>(value: T): T {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

export function sanitizePayload(payload: any): any {
  if (!payload) return payload;

  const clonedPayload = safeDeepClone(payload);
  recursiveSanitize(clonedPayload);
  return clonedPayload;
}

const SENSITIVE_KEYS_REGEX = /password|pin|token|otp|secret|key|creditCard|cvv/i;

function recursiveSanitize(data: any): void {
  if (Array.isArray(data)) {
    data.forEach((item) => recursiveSanitize(item));
  } else if (data && typeof data === 'object') {
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        if (SENSITIVE_KEYS_REGEX.test(key)) {
          data[key] = '**********';
        } else {
          recursiveSanitize(data[key]);
        }
      }
    }
  }
}
