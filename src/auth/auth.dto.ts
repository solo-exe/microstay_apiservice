import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  ValidateIf,
  IsString,
  IsNumber,
} from 'class-validator';
import { UserType } from 'src/user/types';

export class ConfirmOTPResDTO {
  constructor(partial: ConfirmOTPResDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  confirmationId: number;
}

export class AuthTokenResultDTO {
  constructor(partial: AuthTokenResultDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  id: number;

  @Expose()
  type: UserType;

  @Expose()
  firstName: string;

  @Expose()
  lastName: string;

  @Expose()
  photo: string;

  @Expose()
  email?: string;

  @Expose()
  phoneNumber?: string | null;

  @Expose()
  accessToken: string;

  @Expose()
  refreshToken: string;
}

export interface ITokenPayload {
  id: number;
  email: string;
  type: UserType;
}

export interface CreateUserDTO {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string | null;
}

export class DeviceDTO {
  @IsOptional()
  @IsString()
  device_token?: string;

  @IsOptional()
  @IsString()
  notification_token?: string;

  @IsOptional()
  @IsIn(['android', 'ios', 'browser'])
  device_os?: 'android' | 'ios' | 'browser';
}

export class RegisterAdminDTO extends DeviceDTO {
  @ApiProperty({ example: 'johnDoe@gmail.com', nullable: false })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({ example: '09077766565' })
  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @ApiProperty({ example: 'John', nullable: false })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe', nullable: false })
  @IsString()
  @IsNotEmpty()
  lastName: string;
}

export class RegisterDTO extends DeviceDTO {
  @ApiProperty({ example: 'johnDoe@gmail.com', nullable: false })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({ example: '09077766565' })
  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @ApiProperty({ example: 'John', nullable: false })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe', nullable: false })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'SecurePassword@123', nullable: false })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class ConfirmOTPDTO {
  @ApiPropertyOptional({
    example: 'johnDoe@gmail.com',
    description: 'Must be provided if phoneNumber is empty',
  })
  @ValidateIf((o) => !o.phoneNumber) // Validate email if phoneNumber is not provided
  @IsEmail()
  @IsNotEmpty({ message: 'Email is required if phone number is not provided' }) // Email is required if phoneNumber is not provided
  email?: string;

  @ApiPropertyOptional({
    example: '09077766565',
    description: 'Must be provided if email is empty',
  })
  @ValidateIf((o) => !o.email) // Validate phoneNumber if email is not provided
  @IsString()
  @IsNotEmpty({ message: 'Phone number is required if email is not provided' }) // PhoneNumber is required if email is not provided
  phoneNumber?: string | null;

  @ApiProperty({ example: '123456', nullable: false })
  @IsNotEmpty()
  @IsString()
  otp: string;
}

export class LoginDTO {
  @ApiProperty({
    example: 'johnDoe@gmail.com',
    description: 'Must be provided.',
  })
  @IsEmail()
  @IsNotEmpty({ message: 'Email is required if phone number is not provided' }) // Email is required if phoneNumber is not provided
  email: string;

  @ApiProperty({ example: 'SecurePassword@123', nullable: false })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class ResetPasswordDTO {
  @ApiProperty({
    example: '34',
    description: 'An integer that is required.',
  })
  @IsNotEmpty({ message: 'Confirmation ID is required' })
  @IsNumber({}, { message: 'Confirmation ID must be a number' })
  confirmation_id: number;

  @ApiProperty({ example: 'SecurePassword@123', nullable: false })
  @IsNotEmpty({ message: 'Password is required' })
  @IsString()
  password: string;
}

export class ChangePasswordDTO {
  @ApiProperty({ example: 'SecurePassword@123', nullable: false })
  @IsNotEmpty({ message: 'Old password is required' })
  @IsString()
  oldPassword: string;

  @ApiProperty({ example: 'SecurePassword@125', nullable: false })
  @IsNotEmpty({ message: 'New password is required' })
  @IsString()
  newPassword: string;
}

export class InitResetPasswordEmailDTO {
  @ApiProperty({
    example: 'johnDoe@gmail.com',
    description: 'Must be provided.',
  })
  @IsEmail({}, { message: 'Valid email is required' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  // @ApiProperty({
  //   example: UserType.BUYER,
  //   enum: UserType,
  //   description: 'User type (buyer, seller, or admin)',
  // })
  // @IsNotEmpty({ message: 'User type is required' })
  // @IsIn(Object.values(UserType), {
  //   message: `User type must be one of the following: ${Object.values(UserType).join(', ')}`,
  // })
  // type: UserType;
}

export class InitResendOtpDTO {
  @ApiProperty({
    example: 'johnDoe@gmail.com',
    description: 'Must be provided.',
  })
  @IsEmail({}, { message: 'Valid email is required' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  // @ApiProperty({
  //   example: UserType.BUYER,
  //   enum: UserType,
  //   description: 'User type (buyer, seller, or admin)',
  // })
  // @IsNotEmpty({ message: 'User type is required' })
  // @IsIn(Object.values(UserType), {
  //   message: `User type must be one of the following: ${Object.values(UserType).join(', ')}`,
  // })
  // type: UserType;
}

export class UserProfileDTO {
  constructor(partial: UserProfileDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  id: number;

  @Expose()
  type: UserType;

  @Expose()
  firstName: string;

  @Expose()
  lastName: string;

  @Expose()
  photo: string;

  @Expose()
  email: string;

  @Expose()
  gender: string;

  @Expose()
  dob: string;

  @Expose()
  phoneNumber: string | null;
}
