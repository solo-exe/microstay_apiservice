import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Inject,
  NotFoundException,
} from '@nestjs/common';

import { UserEntity } from 'src/db/entities/user.entity';
import {
  DefinitionQueryDTO,
  DefinitionResponseDTO,
  UploadResponseDTO,
  ValidateBankDTO,
} from './dto/meta.dto';
import { ResponseDTO, ResponseFormatter } from 'src/helpers';
import { UPLOAD_SERVICE, UploadServiceInterface } from 'src/shared/upload/upload.interface';
import { PreUserRepository } from 'src/db/repositories/pre-user.repository';
import { GEOCODING_SERVICE, GeocodingService } from 'src/shared/geocoding/geocoding.service';
import { EmailService } from 'src/email/email.service';
import { DefinitionRepository } from 'src/db/repositories/definition.repository';
import { DefinitionEntity } from 'src/db/entities/definition.entity';
import { PaystackService } from 'src/payment/implementations/paystack.service';

@Injectable()
export class MetaService {
  constructor(
    @Inject(UPLOAD_SERVICE)
    private readonly uploadService: UploadServiceInterface,
    @Inject(GEOCODING_SERVICE)
    private readonly geocodingService: GeocodingService,
    private readonly preUserRepo: PreUserRepository,
    private readonly emailService: EmailService,
    private readonly definitionRepo: DefinitionRepository,
    private readonly paystackService: PaystackService,
  ) {}

  async uploadImage(file: Express.Multer.File, user?: UserEntity) {
    if (!file) throw new BadRequestException('No image provided');
    const { buffer, mimetype } = file;
    const url = await this.uploadService.uploadToStorage(mimetype, buffer, user);
    if (!url) throw new InternalServerErrorException('Could not upload image.');
    return ResponseFormatter.success('Success', new UploadResponseDTO({ url }));
  }

  async uploadPdf(file: Express.Multer.File, user?: UserEntity) {
    if (!file) throw new BadRequestException('No file provided');
    const { buffer, mimetype } = file;
    const url = await this.uploadService.uploadToStorage(mimetype, buffer, user);
    if (!url) throw new InternalServerErrorException('Could not upload file.');
    return ResponseFormatter.success('Success', new UploadResponseDTO({ url }));
  }

  async logPreUserEmail(email: string) {
    email = email.toLowerCase();
    const exists = await this.preUserRepo.findOneBy({ email });
    if (exists) return ResponseFormatter.success('Success', null);
    await this.preUserRepo.save({ email });
    return ResponseFormatter.success('Success', null);
  }

  async testEmail(email: string) {
    await this.emailService.testEmail({ email });
    return ResponseFormatter.success('Success', null);
  }

  async getAddressGeoCode(address: string) {
    return this.geocodingService.geocode(address);
  }

  async validateBank(user: UserEntity, body: ValidateBankDTO): Promise<any> {
    const banks = (
      await this.getDefinitions({
        codeDescription: 'banks',
      })
    ).data;

    const bank = banks!.find((e) => +e.id === +body.bankId);
    if (!(bank && bank.additionalCode)) throw new NotFoundException('Bank Not Found');

    const response = await this.paystackService.createTransferReciepient(
      user,
      body.accountNumber,
      bank.additionalCode,
    );

    const data = response.data.details;
    data.paystackRecipientCode = response.data.recipient_code;
    delete data.authorization_code;
    delete data.bank_code;
    return { success: true, message: 'success', data };
  }

  async getDefinitions(query: DefinitionQueryDTO): Promise<ResponseDTO<DefinitionResponseDTO[]>> {
    let { codeDescription, baseCode = '00' } = query;
    const { page, limit, search, sortBy, sortOrder } = query;

    let meta: DefinitionEntity | null = null;
    if (codeDescription) {
      meta = await this.definitionRepo.findOne({
        where: { codeDescription, deleted: false },
      });
    }
    if (meta) {
      codeDescription = undefined;
      baseCode = meta.refCode;
    }

    const paginationQuery = {
      page,
      limit,
      search,
      sortBy,
      sortOrder,
      filters: {
        ...(codeDescription ? { codeDescription } : {}),
        baseCode,
        deleted: false,
      },
    };

    const paginatedResult = await this.definitionRepo.fetchWithPagination(
      paginationQuery,
      ['codeDescription', 'baseCode', 'additionalCode', 'refCode'], // or any searchable fields you want
      baseCode !== 'A1',
    );

    const definitions: DefinitionEntity[] = paginatedResult.data;
    return ResponseFormatter.success(
      'Success',
      definitions.map((definition) => {
        return new DefinitionResponseDTO(definition);
      }),
      paginatedResult.meta,
    );
  }
}
