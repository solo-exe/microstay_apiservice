import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  HttpCode,
  HttpStatus,
  Delete,
} from '@nestjs/common';
import { ApiBody, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { UserType } from 'src/user/types';
import { LocalAuthGuard } from 'src/shared/guards/local.guard';
import { JwtAuthGuard } from 'src/shared/guards/jwt.auth.guard';
import { JwtRefreshGuard } from 'src/shared/guards/jwt-refresh.guard';
import { GoogleOAuthGuard } from 'src/shared/guards/google-oauth.guard';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { UserEntity } from 'src/db/entities/user.entity';
import {
  AuthTokenResultDTO,
  ChangePasswordDTO,
  ConfirmOTPDTO,
  ConfirmOTPResDTO,
  InitResendOtpDTO,
  InitResetPasswordEmailDTO,
  LoginDTO,
  RegisterDTO,
  ResetPasswordDTO,
  UserProfileDTO,
} from './auth.dto';
import { SellerRegistrationDTO, SellerRegistrationResponseDTO } from './seller-registration.dto';
import { ResponseDTO, ResponseFormatter } from 'src/helpers';
import { AuditLog } from 'src/audit/audit-log.decorator';
import { AuditActionEnum } from 'src/audit/audit.map';
import { instanceToPlain } from 'class-transformer';
import { SecuredPostOperation } from 'src/shared/decorators/generic-controller.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @AuditLog({ action: AuditActionEnum.REGISTER_BUYER })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'A One-Time Password has been sent to your email.',
  })
  @ApiBody({ type: RegisterDTO, description: 'Buyer registration details' })
  @Post('register/buyer')
  @HttpCode(HttpStatus.CREATED)
  async registerBuyer(@Body() registerInput: RegisterDTO): Promise<ResponseDTO<null>> {
    await this.authService.register(registerInput, UserType.BUYER);
    return ResponseFormatter.success('A One-Time Password has been sent to your email.', null);
  }

  @AuditLog({ action: AuditActionEnum.REGISTER_SELLER })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Seller registration successful. Profile and company data created.',
    type: SellerRegistrationResponseDTO,
  })
  @ApiBody({
    type: SellerRegistrationDTO,
    description: 'Seller registration details with profile type and optional company data',
  })
  @Post('register/seller')
  @HttpCode(HttpStatus.CREATED)
  async registerSeller(
    @Body() registerInput: SellerRegistrationDTO,
  ): Promise<ResponseDTO<SellerRegistrationResponseDTO>> {
    const data = await this.authService.registerSeller(registerInput);
    return ResponseFormatter.success('Seller registration successful.', data);
  }

  @AuditLog({ action: AuditActionEnum.INIT_RESET_PASSWORD })
  @Post('initiate-password-reset')
  @ApiBody({
    type: InitResetPasswordEmailDTO,
    description: 'Email and user type to initiate password reset',
  })
  @HttpCode(HttpStatus.CREATED)
  async initiatePasswordReset(@Body() body: InitResetPasswordEmailDTO): Promise<ResponseDTO<null>> {
    await this.authService.initResetPasswordEmail(body.email);
    return ResponseFormatter.success('Password reset OTP has been sent to your email.', null);
  }

  @AuditLog({ action: AuditActionEnum.RESEND_REGISTER_OTP })
  @Post('resend-register-otp')
  @ApiBody({
    type: InitResendOtpDTO,
    description: 'Email initiate otp',
  })
  @HttpCode(HttpStatus.CREATED)
  async resendRegOTP(@Body() body: InitResendOtpDTO): Promise<ResponseDTO<null>> {
    await this.authService.initResendOtp(body.email);
    return ResponseFormatter.success('OTP has been sent to your email.', null);
  }

  @AuditLog({ action: AuditActionEnum.CONFIRM_OTP })
  @Post('confirm-otp')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiBody({
    type: ConfirmOTPDTO,
    description: 'OTP and identifier (email or phone number) for confirmation',
  })
  @ApiResponse({
    status: HttpStatus.ACCEPTED,
    description: 'OTP confirmed successfully',
  })
  @HttpCode(HttpStatus.ACCEPTED)
  async confirmOTP(@Body() body: ConfirmOTPDTO): Promise<ResponseDTO<ConfirmOTPResDTO>> {
    const data = await this.authService.confirmOTP(body);
    return ResponseFormatter.success('OTP confirmed.', new ConfirmOTPResDTO(data));
  }

  @AuditLog({ action: AuditActionEnum.RESET_PASSWORD })
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiBody({
    type: ResetPasswordDTO,
    description: 'Confirmation ID and new password for resetting password',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Password reset successfully' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDTO): Promise<ResponseDTO<null>> {
    const data = await this.authService.resetPassword(
      resetPasswordDto.confirmation_id,
      resetPasswordDto.password,
    );
    return ResponseFormatter.success(data.message, null);
  }

  @AuditLog({ action: AuditActionEnum.CHANGE_PASSWORD })
  @Post('change-password')
  @SecuredPostOperation('Change user password', undefined, ChangePasswordDTO)
  @HttpCode(HttpStatus.CREATED)
  async changePassword(@Body() body: ChangePasswordDTO, @CurrentUser() user: UserEntity) {
    const { newPassword, oldPassword } = body;
    return await this.authService.changePassword(user, oldPassword, newPassword);
  }

  @AuditLog({ action: AuditActionEnum.LOGIN_USER })
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.ACCEPTED)
  async login(
    @Body() body: LoginDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<AuthTokenResultDTO>> {
    const data = await this.authService.login(user);
    return ResponseFormatter.success('User logged in', data);
  }

  @AuditLog({ action: AuditActionEnum.LOGOUT })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@CurrentUser() user: UserEntity): Promise<{ message: string }> {
    await this.authService.logout(user.id);
    return ResponseFormatter.success('Successfully logged out');
  }

  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refreshTokens(@CurrentUser() user: UserEntity): Promise<AuthTokenResultDTO> {
    return this.authService.refreshTokens(user.id);
  }

  @Get('google')
  @UseGuards(GoogleOAuthGuard)
  async googleAuth() {}

  @Get('google/redirect')
  @UseGuards(GoogleOAuthGuard)
  async googleAuthRedirect(@CurrentUser() user: UserEntity): Promise<AuthTokenResultDTO> {
    const tokens = await this.authService.login(user);
    return tokens;
  }

  @AuditLog({ action: AuditActionEnum.RESET_PASSWORD })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@CurrentUser() user: UserEntity) {
    return ResponseFormatter.success(
      'User logged in',
      new UserProfileDTO(instanceToPlain(user) as UserEntity),
    );
  }

  @AuditLog({ action: AuditActionEnum.DELETE_ACCOUNT })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('/account')
  async deleteAccount(@CurrentUser() user: UserEntity) {
    return this.authService.deleteAccount(user);
  }
}
