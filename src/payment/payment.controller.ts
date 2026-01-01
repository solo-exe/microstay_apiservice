import {
  Body,
  Controller,
  Post,
  Get,
  Param,
  Inject,
  Headers,
  UseFilters,
  Put,
  Delete,
} from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

import { PaymentService, PAYMENT_SERVICE } from './payment.service';
import { PaystackService } from './implementations/paystack.service';
import { AuditLog } from 'src/audit/audit-log.decorator';
import { AuditActionEnum } from 'src/audit/audit.map';
import { PaystackWebhookPayloadDTO } from './dtos/paystack.dto';
import { ResponseDTO, ResponseFormatter } from 'src/helpers';
import { PaystackWebhookExceptionFilter } from './filters/paystack-webhook-exception.filter';
import { AddBankAccountDTO } from './dtos/add-bank.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { UserEntity } from 'src/db/entities/user.entity';
import { AllowedUserTypes } from 'src/shared/decorators/roles.decorator';
import { UserType } from 'src/user/types';

@Controller('payment')
export class PaymentController {
  constructor(
    @Inject(PAYMENT_SERVICE)
    private readonly paymentService: PaymentService,
    private readonly paystackService: PaystackService,
  ) {}

  @AuditLog({ action: AuditActionEnum.PAYSTACK_WEBHOOK })
  @Post('webhook/paystack')
  @UseFilters(PaystackWebhookExceptionFilter)
  @ApiOperation({ summary: 'Paystack webhook endpoint' })
  @ApiResponse({ status: 200, description: 'Success' })
  async handlePaystackWebhook(
    @Body() payload: PaystackWebhookPayloadDTO,
    @Headers('x-paystack-signature') signature: string,
  ): Promise<ResponseDTO<null>> {
    await this.paystackService.handleWebhook(payload, signature, JSON.stringify(payload));
    return ResponseFormatter.success('Success', null);
  }

  @Get('verify/:reference')
  @ApiOperation({ summary: 'Verify payment status' })
  @ApiResponse({ status: 200, description: 'Payment verification successful' })
  async verifyPayment(@Param('reference') reference: string) {
    const result = await this.paymentService.verifyPayment(reference);
    return result;
  }

  @Post('bank-account')
  @ApiOperation({ summary: 'Add bank account' })
  @ApiResponse({ status: 200, description: 'Bank account added successfully' })
  @AllowedUserTypes(UserType.SELLER, UserType.BUYER)
  async addBankAccount(@CurrentUser() user: UserEntity, @Body() payload: AddBankAccountDTO) {
    const result = await this.paymentService.addBankAccount(user, payload);
    return result;
  }

  @Put('bank-account')
  @ApiOperation({ summary: 'Update bank account' })
  @ApiResponse({ status: 200, description: 'Bank account updated successfully' })
  @AllowedUserTypes(UserType.SELLER)
  async updateBankAccount(@CurrentUser() user: UserEntity, @Body() payload: AddBankAccountDTO) {
    const result = await this.paymentService.updateBankAccount(user, payload);
    return result;
  }

  @Delete('bank-account')
  @ApiOperation({ summary: 'Delete bank account' })
  @ApiResponse({ status: 200, description: 'Bank account deleted successfully' })
  @AllowedUserTypes(UserType.SELLER)
  async deleteBankAccount(@CurrentUser() user: UserEntity) {
    const result = await this.paymentService.deleteBankAccount(user);
    return result;
  }

  @Get('bank-account')
  @ApiOperation({ summary: 'Get submitted Bank Account' })
  @ApiResponse({ status: 200, description: 'Bank accounts fetched successfully' })
  @AllowedUserTypes(UserType.SELLER)
  async getBankAccounts(@CurrentUser() user: UserEntity) {
    const result = await this.paymentService.getBankAccount(user);
    return result;
  }
}
