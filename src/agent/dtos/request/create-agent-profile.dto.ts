import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { SellerProfileType } from 'src/db/entities/agent-profile.entity';

export class CreateAgentProfileDTO {
  @ApiProperty({
    enum: SellerProfileType,
    description: 'Type of seller profile - individual or company',
    example: SellerProfileType.INDIVIDUAL,
  })
  @IsNotEmpty()
  @IsEnum(SellerProfileType)
  type: SellerProfileType;
}

export class CreateCompanyDataDTO {
  @ApiProperty({
    description: 'Company name',
    example: 'MicroStay Car Rentals Ltd',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Company address',
    example: '123 Business District, Lagos, Nigeria',
  })
  @IsNotEmpty()
  @IsString()
  address: string;

  @ApiProperty({
    description: 'Company phone number',
    example: '+234801234567',
  })
  @IsNotEmpty()
  @IsString()
  phone: string;

  @ApiProperty({
    description: 'Company contact email',
    example: 'contact@lodgehub.com',
  })
  @IsNotEmpty()
  @IsString()
  email: string;

  @ApiProperty({
    description: 'Company registration number (CAC)',
    example: 'RC1234567',
  })
  @IsOptional()
  @IsString()
  registrationNumber: string;
}

export class SubmitDocumentDTO {
  @ApiProperty({
    description: 'Document ID URL',
    example: 'https://example.com/document.pdf',
  })
  @IsNotEmpty()
  @IsString()
  url: string;

  @ApiProperty({
    description: "Document type ID, from definitions e.g 'Driver's License'",
    example: '23',
  })
  @IsNotEmpty()
  @IsNumber()
  typeId: number;
}

export class SubmitSellerProfileDTO {
  @ApiProperty({
    enum: SellerProfileType,
    description: 'Type of seller profile - individual or company',
    example: SellerProfileType.INDIVIDUAL,
  })
  @IsNotEmpty()
  @IsEnum(SellerProfileType)
  type: SellerProfileType;

  @ApiProperty({
    description: 'Date of birth',
    example: '2000-01-01',
  })
  @IsOptional()
  @IsDateString()
  dob: string;

  @ApiProperty({
    description: 'NIN number',
    example: '70123456789',
  })
  @IsOptional()
  @IsString()
  nin: string;

  @ApiProperty({
    description: 'BVN number',
    example: '22222222222',
  })
  @IsOptional()
  @IsString()
  bvn: string;

  @ApiProperty({
    description: 'ID document',
    type: SubmitDocumentDTO,
  })
  @IsOptional()
  @IsObject()
  documentInfo: SubmitDocumentDTO;

  @ApiPropertyOptional({
    description: 'Company data (required if type is company)',
    type: CreateCompanyDataDTO,
  })
  @IsOptional()
  companyData?: CreateCompanyDataDTO;
}
