import {
  Body,
  BadRequestException,
  Controller,
  FileTypeValidator,
  Get,
  Inject,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { isEmail } from 'class-validator';

import { JwtAuthGuard } from 'src/shared/guards/jwt.auth.guard';
import { MetaService } from './meta.service';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { UserEntity } from 'src/db/entities/user.entity';
import {
  DefinitionQueryDTO,
  FileUploadDTO,
  ImageUploadDTO,
  NotifyMeDTO,
  ValidateBankDTO,
  ValidateBankResponseDTO,
} from './dto/meta.dto';
import { ResponseFormatter } from 'src/helpers';
import {
  SecuredGetOperation,
  SecuredPostOperation,
} from 'src/shared/decorators/generic-controller.decorator';
import { ApiBody, ApiConsumes, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { GEOCODING_SERVICE, GeocodingService } from 'src/shared/geocoding/geocoding.service';
import {
  SearchAddressReqDTO,
  SearchAddressResDTO,
  TestEmailServiceReqDTO,
} from './dto/search-address.dto';
import { AuditLog } from 'src/audit/audit-log.decorator';
import { AuditActionEnum } from 'src/audit/audit.map';

@Controller('meta')
export class MetaController {
  constructor(
    private readonly metaService: MetaService,
    @Inject(GEOCODING_SERVICE)
    private readonly geocodingService: GeocodingService,
  ) {}

  @AuditLog({ action: AuditActionEnum.UPLOAD_IMAGE })
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('image'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Upload an image',
    type: ImageUploadDTO,
  })
  @ApiOperation({ summary: 'Upload a single image' })
  @Post('upload/image')
  async uploadImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5e6 }),
          new FileTypeValidator({ fileType: /image\/(jpeg|png|jpg)/ }),
        ],
      }),
    )
    file: Express.Multer.File,
    @CurrentUser() user: UserEntity,
  ) {
    return this.metaService.uploadImage(file, user);
  }

  @AuditLog({ action: AuditActionEnum.UPLOAD_FILE })
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Upload a file',
    type: FileUploadDTO,
  })
  @ApiOperation({ summary: 'Upload a single file' })
  @Post('upload/file')
  async uploadPdfFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5 MB limit
          new FileTypeValidator({ fileType: 'application/pdf' }), // Accepts only PDF files
        ],
      }),
    )
    file: Express.Multer.File,
    @CurrentUser() user: UserEntity,
  ) {
    return this.metaService.uploadPdf(file, user);
  }

  @SecuredPostOperation(
    'Join the waitlist',
    'Success.',
    NotifyMeDTO,
    false, // No security enforced
  )
  @ApiBody({
    description: 'Upload a file',
    type: NotifyMeDTO,
  })
  @Post('notify-me')
  async logPreUsers(@Body() body: NotifyMeDTO) {
    await this.metaService.logPreUserEmail(body.email);
    return ResponseFormatter.success('Success');
  }

  @Throttle({ createListing: { limit: 1, ttl: 1.2 } })
  @SecuredGetOperation('Search Address', 'Success', SearchAddressResDTO)
  @AuditLog({ action: AuditActionEnum.SEARCH_ADDRESS })
  @ApiQuery({
    description: 'search address',
    type: SearchAddressReqDTO,
  })
  @Get('search/address')
  async searchAddress(@Query() query: { address: string }) {
    const data = await this.geocodingService.geocode(query.address);
    return ResponseFormatter.success(
      'Success',
      data ? data.map((e) => new SearchAddressResDTO(e)) : [],
    );
  }

  @SecuredGetOperation('Test Email Service', 'Success')
  @ApiQuery({
    description: 'Test email service',
    type: TestEmailServiceReqDTO,
  })
  @Get('/test-email')
  async testEmail(@Query() query: { email: string }) {
    const { email } = query;
    if (!email || !isEmail(email)) {
      throw new BadRequestException('A valid email address is required.');
    }
    await this.metaService.testEmail(email);
    return ResponseFormatter.success('Success', null);
  }

  @Get('definitions')
  @SecuredGetOperation('Get Definition Records', 'Success')
  async fetchDefinition(@Query() query: DefinitionQueryDTO) {
    return this.metaService.getDefinitions(query);
  }

  @SecuredPostOperation(
    'Validate Bank Account',
    'Bank account validated successfully.',
    null,
    true, // Requires authentication
  )
  @AuditLog({ action: AuditActionEnum.VALIDATE_BANK })
  @Post('validate-bank')
  async validateBank(@Body() body: ValidateBankDTO, @CurrentUser() user: UserEntity) {
    const result = await this.metaService.validateBank(user, body);
    const data = {
      accountNumber: result.data.account_number as string,
      accountName: result.data.account_name as string,
      bankName: result.data.bank_name as string,
    };
    return ResponseFormatter.success(
      'Bank account validated successfully',
      new ValidateBankResponseDTO(data),
    );
  }
}
