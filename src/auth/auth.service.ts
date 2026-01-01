import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  InternalServerErrorException,
  Logger,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as moment_timezone from 'moment-timezone';
import * as moment from 'moment';
import { In, IsNull, Not } from 'typeorm';

import { ConfirmOTPDTO, AuthTokenResultDTO, RegisterDTO } from './auth.dto';
import { SellerRegistrationDTO, SellerRegistrationResponseDTO } from './seller-registration.dto';
import { UserEntity } from 'src/db/entities/user.entity';
import { ITokenPayload } from './auth.dto';
import { ProviderType, UserType } from 'src/user/types';
import { UserService } from 'src/user/user.service';
import {
  capitalizeFirstLetter,
  cleanPhoneNumber,
  generateOTP,
  isValidPassword,
  ResponseFormatter,
} from 'src/helpers';
import { config as appConfig } from 'src/config/app.config';
import { EmailService } from 'src/email/email.service';
import { DeviceService } from 'src/device/device.service';
import { UserRepository } from 'src/db/repositories/user.repository';
import { OTPRepository } from 'src/db/repositories/otp.repository';
import { SellerProfileType } from 'src/db/entities/agent-profile.entity';
import { BookingService } from 'src/booking/booking.service';
import { BookingRepository } from 'src/db/repositories/booking.repository';
import { BookingStatus } from 'src/db/entities/booking.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly config = appConfig();

  constructor(
    private readonly deviceService: DeviceService,
    private readonly usersService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,

    private readonly otpRepo: OTPRepository,
    private readonly userRepo: UserRepository,
    private readonly bookingService: BookingService,
    private readonly bookingRepo: BookingRepository,
  ) {}

  async validateUserByPassword(email: string, pass: string): Promise<UserEntity | null> {
    const user = await this.usersService.findByEmail(email);
    if (user && user.password && (await bcrypt.compare(pass, user.password))) {
      if (!user.active) {
        throw new UnauthorizedException('User account is inactive.');
      }
      return user;
    }
    return null;
  }

  async validateUserByProvider(
    providerType: ProviderType,
    providerId: string,
    email: string,
    firstName?: string,
    lastName?: string,
    photo?: string,
  ): Promise<UserEntity> {
    let user = await this.usersService.findByProvider(providerType, providerId);
    if (!user) {
      // User not found by providerId, try to find by email to link accounts
      const existingUserByEmail = await this.usersService.findByEmail(email);
      if (existingUserByEmail) {
        // Found user by email, link this new provider
        user = await this.usersService.createOrUpdateFromProvider(
          providerType,
          providerId,
          email,
          firstName,
          lastName,
          photo,
        );
      } else {
        // New user entirely
        user = await this.usersService.createOrUpdateFromProvider(
          providerType,
          providerId,
          email,
          firstName,
          lastName,
        );
      }
    }
    if (!user.active) throw new UnauthorizedException('User account is inactive.');
    return user;
  }

  async register(
    registerInput: RegisterDTO,
    type: UserType = UserType.BUYER,
  ): Promise<{ otp: string; expiresAt: string }> {
    const { password, firstName, lastName, device_os, device_token, notification_token } =
      registerInput;

    let { phoneNumber, email } = registerInput;

    email = email.trim().toLowerCase();
    if (phoneNumber) {
      phoneNumber = cleanPhoneNumber(phoneNumber) ?? undefined;
      if (!phoneNumber) {
        throw new BadRequestException('Invalid phone number');
      }
    }

    let user = await this.userRepo.findToOnboard(email, type);

    if (user && user?.emailVerified)
      throw new ConflictException('Account exists. Please login or reset your password.');

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      const data = {
        email,
        password: hashedPassword,
        firstName: capitalizeFirstLetter(firstName),
        lastName: capitalizeFirstLetter(lastName),
        phoneNumber,
        type,
      };

      if (user) {
        user = (await this.userRepo.updateOne(user.id, data)) as UserEntity;
      } else {
        user = await this.userRepo.createOne(data);
      }

      if (device_os && device_token && notification_token) {
        await this.deviceService.saveOrCreate(user, device_token, notification_token, device_os);
      }

      const { expiresAt, otp } = await this.saveOTP('onboard-email', email, undefined, user);

      this.emailService.sendOTP({ otp, email, firstName, expiresAt }).catch(console.error);

      return { otp, expiresAt };
    } catch (error) {
      this.logger.error(`Failed to register user: ${email}`, error.stack);
      throw new InternalServerErrorException('Could not register user.');
    }
  }

  async registerSeller(
    registerInput: SellerRegistrationDTO,
  ): Promise<SellerRegistrationResponseDTO> {
    const {
      password,
      firstName,
      lastName,
      device_os,
      device_token,
      notification_token,
      sellerType,
      companyData,
    } = registerInput;

    let { phoneNumber, email } = registerInput;

    email = email.trim().toLowerCase();
    if (phoneNumber) {
      phoneNumber = cleanPhoneNumber(phoneNumber) ?? undefined;
      if (!phoneNumber) {
        throw new BadRequestException('Invalid phone number');
      }
    }

    // Validate company data is provided for company type
    if (sellerType === SellerProfileType.COMPANY && !companyData) {
      throw new BadRequestException('Company data is required for company seller type');
    }

    // Check if user already exists
    let user = await this.userRepo.findToOnboard(email, UserType.SELLER);

    if (user && user?.emailVerified)
      throw new ConflictException('Seller account exists. Please login or reset your password.');

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      const userData = {
        email,
        password: hashedPassword,
        firstName: capitalizeFirstLetter(firstName),
        lastName: capitalizeFirstLetter(lastName),
        phoneNumber,
        type: UserType.SELLER,
      };

      // Create or update user
      if (user) {
        user = (await this.userRepo.updateOne(user.id, userData)) as UserEntity;
      } else {
        user = await this.userRepo.createOne(userData);
      }

      // Save device information
      if (device_os && device_token && notification_token) {
        await this.deviceService.saveOrCreate(user, device_token, notification_token, device_os);
      }

      // Note: Agent profile & company data are created in the Agent module when the seller opts in.

      // Generate OTP for email verification
      const { expiresAt, otp } = await this.saveOTP('onboard-email', email, undefined, user);

      // Send welcome email based on seller type
      const emailMessage =
        sellerType === SellerProfileType.COMPANY
          ? 'Your company registration has been submitted for review. An admin will contact you shortly.'
          : 'Welcome to MicroStay! Please verify your email to start listing your vehicles.';

      this.emailService.sendOTP({ otp, email, firstName, expiresAt }).catch(console.error);

      return new SellerRegistrationResponseDTO({
        otp,
        expiresAt,
        message: emailMessage,
        profileCreated: false,
        companyDataSubmitted: false,
      });
    } catch (error) {
      this.logger.error(`Failed to register seller: ${email}`, error.stack);
      throw new InternalServerErrorException('Could not register seller.');
    }
  }

  async login(user: UserEntity): Promise<AuthTokenResultDTO> {
    const tokens = await this.generateTokens(user);
    await this.usersService.setCurrentRefreshToken(tokens.refreshToken, user.id);
    return tokens;
  }

  async logout(userId: number): Promise<void> {
    await this.usersService.removeRefreshToken(userId);
  }

  async refreshTokens(userId: number): Promise<AuthTokenResultDTO> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException('User not found');

    const tokens = await this.generateTokens(user);
    await this.usersService.setCurrentRefreshToken(tokens.refreshToken, user.id);
    return tokens;
  }

  private async generateTokens(user: UserEntity): Promise<AuthTokenResultDTO> {
    const payload: ITokenPayload = {
      id: user.id,
      email: user.email,
      type: user.type,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.configService.get<string>('JWT_ACCESS_EXPIRATION'),
      }),
      this.jwtService.signAsync(payload, {
        // Keep payload minimal for refresh if preferred
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRATION'),
      }),
    ]);

    const { firstName, lastName, type, email, phoneNumber, id, photo } = user;
    return new AuthTokenResultDTO({
      id,
      type,
      firstName,
      lastName,
      email,
      photo,
      phoneNumber,
      accessToken,
      refreshToken,
    });
  }

  async confirmOTP(input: ConfirmOTPDTO): Promise<{ confirmationId: number }> {
    const { otp } = input;
    let { email, phoneNumber } = input;

    if (email) {
      email = email?.toLowerCase();
    } else if (phoneNumber) {
      phoneNumber = cleanPhoneNumber(phoneNumber);
      if (!phoneNumber) throw new BadRequestException('Invalid phone number');
    }

    if (!(email || phoneNumber)) throw new BadRequestException('Invalid OTP.');

    // DEV OVERRIDE: Accept 123456 OTP in non-production for local testing
    if (process.env.NODE_ENV !== 'production' && otp === '123456') {
      let user: UserEntity | null = null;
      if (email) {
        user = await this.userRepo.findOne({ where: { email, deleted: false } });
      } else if (phoneNumber) {
        user = await this.userRepo.findOne({ where: { phoneNumber, deleted: false } });
      }
      if (user) {
        const update: Partial<UserEntity> = {};
        if (email) update.emailVerified = true;
        if (phoneNumber) update.phoneVerified = true;
        update.active = true;
        await this.userRepo.update(user.id, update);
      }
      return { confirmationId: 0 };
    }

    const otpReceiver = phoneNumber ? { phoneNumber } : { email };

    const confirmOtp = await this.otpRepo.getConfirmOTP(otp, otpReceiver);

    if (!confirmOtp) throw new BadRequestException('Invalid Otp');

    if (
      moment(moment().utc().format('YYYY-MM-DD HH:mm:ss')).isAfter(moment(confirmOtp.expiresAt))
    ) {
      throw new BadRequestException('Invalid Otp');
    }

    const user = confirmOtp?.user;

    if (user) {
      const update: Partial<UserEntity> = {};
      if (!user.emailVerified && email) update.emailVerified = true;
      if (!user.phoneVerified && phoneNumber) update.phoneVerified = true;

      if (Object.keys(update).length) {
        await this.userRepo.update(user.id, { ...update, active: true });
      }
    }

    confirmOtp.usedAt = new Date();
    await this.otpRepo.save(confirmOtp);
    return { confirmationId: confirmOtp.id };
  }

  async saveOTP(
    type: 'onboard-email' | 'onboard-phone' | 'reset-password',
    email?: string,
    phone_number?: string | null,
    user?: UserEntity,
  ): Promise<any> {
    const otp = generateOTP();

    const now = moment(); //.utc();
    const expiresAt = now.add(this.config.otpValidity, 'm');

    await this.otpRepo.createOne({
      otp,
      ...(phone_number ? { phone_number } : { email }),
      user,
      type,
      expiresAt,
    });

    return {
      expiresAt: moment_timezone(expiresAt)
        .tz(user?.timezone ?? 'Africa/Lagos')
        .format('DD-MMM-YYYY h:mm A'),
      otp,
    };
  }

  async resetPassword(confirmation_id: number, password: string) {
    if (!isValidPassword(password))
      throw new BadRequestException(
        'Password must contain a mix of uppercase, lowercase, numbers, and special characters.',
      );

    const confirmOtp = await this.otpRepo.fetchOne(
      {
        id: confirmation_id,
        deleted: false,
        type: 'reset-password',
        usedAt: Not(IsNull()),
      },
      ['user'],
    );
    if (!confirmOtp) {
      throw new BadRequestException('Invalid confirmation ID.');
    }
    const user = confirmOtp.user;

    await this.userRepo.updateOne(user.id, {
      password: bcrypt.hashSync(password, 10),
    });

    confirmOtp.deleted = true;
    await this.otpRepo.save(confirmOtp);

    return ResponseFormatter.success();
  }

  async initResetPasswordEmail(email: string) {
    email = email.toLowerCase();
    const user = await this.userRepo.findOne({
      where: {
        email,
        // emailVerified: true,
        deleted: false,
        // type,
      },
    });

    if (!user) throw new NotFoundException('User not found');
    if (!user.emailVerified) throw new BadRequestException('This account has not been verified');

    const { expiresAt, otp } = await this.saveOTP('reset-password', email, undefined, user);

    await this.emailService
      .sendOTP({ otp, email, firstName: user.firstName, expiresAt })
      .catch(console.error);

    return { otp, expiresAt };
  }

  async initResendOtp(email: string) {
    email = email.toLowerCase();
    const user = await this.userRepo.findOne({
      where: {
        email,
        // emailVerified: true,
        deleted: false,
        // type,
      },
    });

    if (!user) throw new NotFoundException('User not found');
    // if (!user.emailVerified) throw new BadRequestException('This account has not been verified');

    const { expiresAt, otp } = await this.saveOTP('onboard-email', email, undefined, user);

    await this.emailService
      .sendOTP({ otp, email, firstName: user.firstName, expiresAt })
      .catch(console.error);

    return { otp, expiresAt };
  }

  async changePassword(user: UserEntity, oldPassword: string, newPassword: string) {
    user = (await this.userRepo.fetchById(user.id)) as UserEntity;
    if (!user) throw new NotFoundException('User Not Found');

    if (!user.password || !user.emailVerified)
      throw new BadRequestException('Please verify your email and reset your passowrd');

    const matches = await bcrypt.compare(oldPassword, user.password);

    if (!matches) throw new UnauthorizedException('Invalid Password');

    await this.userRepo.updateOne(user.id, {
      password: bcrypt.hashSync(newPassword, 10), // redeploy
    });

    return ResponseFormatter.success();
  }

  async deleteAccount(user: UserEntity) {
    user = (await this.userRepo.fetchById(user.id)) as UserEntity;
    if (!user) throw new NotFoundException('User Not Found');

    if (user.type === UserType.ADMIN)
      throw new ForbiddenException('You are not authorized to delete access this resource.');

    if (user.type === UserType.SELLER) {
      const confirmedBookings = await this.bookingRepo.find({
        where: {
          hostId: user.id,
          status: In([BookingStatus.CONFIRMED, BookingStatus.ACTIVE, BookingStatus.ACCEPTED]),
          deleted: false,
        },
      });
      if (confirmedBookings.length > 0)
        throw new BadRequestException(
          'You have confirmed bookings. Please cancel them before deleting your account.',
        );
    } else {
      const activeBookings = await this.bookingRepo.find({
        where: {
          buyerId: user.id,
          status: In([BookingStatus.CONFIRMED, BookingStatus.ACTIVE, BookingStatus.ACCEPTED]),
          deleted: false,
        },
      });
      if (activeBookings.length > 0)
        throw new BadRequestException(
          'Your account cannot be deleted because you have active/upcoming bookings.',
        );
    }

    await this.userRepo.updateOne(user.id, { deleted: true });
    return ResponseFormatter.success();
  }
}
