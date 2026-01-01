import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, ValidateNested } from 'class-validator';
import { CreateCompanyDataDTO } from 'src/agent/dtos/request/create-agent-profile.dto';
import { DeviceDTO } from './auth.dto';
import { SellerProfileType } from 'src/db/entities/agent-profile.entity';

export class SellerRegistrationDTO extends DeviceDTO {
  @ApiProperty({ example: 'johnDoe@gmail.com', nullable: false })
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({ example: '09077766565' })
  @IsOptional()
  phoneNumber?: string;

  @ApiProperty({ example: 'John', nullable: false })
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe', nullable: false })
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'SecurePassword@123', nullable: false })
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    enum: SellerProfileType,
    description: 'Type of seller - individual or company',
    example: SellerProfileType.INDIVIDUAL,
  })
  @IsNotEmpty()
  @IsEnum(SellerProfileType)
  sellerType: SellerProfileType;

  @ApiPropertyOptional({
    description: 'Company information (required if sellerType is company)',
    type: CreateCompanyDataDTO,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateCompanyDataDTO)
  companyData?: CreateCompanyDataDTO;
}

export class SellerRegistrationResponseDTO {
  constructor(partial: SellerRegistrationResponseDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty()
  otp: string;

  @ApiProperty()
  expiresAt: string;

  @ApiProperty()
  message: string;

  @ApiProperty()
  profileCreated: boolean;

  @ApiPropertyOptional()
  companyDataSubmitted?: boolean;
}
