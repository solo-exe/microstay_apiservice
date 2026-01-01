import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDTO } from 'src/shared/pagination.dto';

export class UploadResponseDTO {
  constructor(partial: UploadResponseDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  url: string;

  @Expose()
  docId?: number;
}

export class NotifyMeDTO {
  @ApiProperty({ example: 'johnDoe@gmail.com', nullable: false })
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class FileUploadDTO {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: any;
}

export class ImageUploadDTO {
  @ApiProperty({ type: 'string', format: 'binary' })
  image: any;
}

export class DefinitionQueryDTO extends PaginationDTO {
  @ApiPropertyOptional({
    description: 'The code description to filter definitions by',
    example: 'banks',
    type: String,
  })
  @IsOptional()
  @IsString()
  codeDescription?: string;

  @ApiPropertyOptional({
    description: 'The base code to filter definitions by',
    example: '00',
    type: String,
  })
  @IsOptional()
  @IsString()
  baseCode?: string;
}

export class ValidateBankDTO {
  @ApiProperty({
    description: 'The bank ID to validate the bank account against',
    example: 1,
    type: Number,
  })
  @IsNotEmpty()
  @IsNumber()
  bankId: number;

  @ApiProperty({
    description: 'The account number to validate',
    example: '2221112121',
    type: String,
  })
  @IsNotEmpty()
  @IsString()
  accountNumber: string;
}

export class DefinitionResponseDTO {
  constructor(partial: DefinitionResponseDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  id: number;

  @Expose()
  codeDescription: string;

  @Expose()
  additionalCode?: string;

  @Expose()
  baseCode: string;

  @Expose()
  linkId?: string;

  @Expose()
  refCode?: string;
}

export class ValidateBankResponseDTO {
  constructor(partial: ValidateBankResponseDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  accountNumber: string;

  @Expose()
  accountName: string;

  @Expose()
  bankName: string;
}
