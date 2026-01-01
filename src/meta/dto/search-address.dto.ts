import { ApiProperty, ApiResponseProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SearchAddressReqDTO {
  @ApiProperty({ description: 'Add address' })
  @IsNotEmpty()
  @IsString()
  address: string;
}

export class TestEmailServiceReqDTO {
  @ApiProperty({ description: 'Add receiving email' })
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  email: string;
}

export class SearchAddressResDTO {
  constructor(partial: SearchAddressResDTO) {
    Object.assign(this, partial);
  }

  @ApiResponseProperty({ type: Number, example: 40.7128 })
  @Expose()
  @Type(() => Number)
  latitude?: number;

  @ApiResponseProperty({ type: Number, example: -74.006 })
  @Expose()
  @Type(() => Number)
  longitude?: number;

  @ApiResponseProperty({ type: String, example: '1600 Amphitheatre Parkway, Mountain View, CA' })
  @Expose()
  formattedAddress?: string;

  @ApiResponseProperty({ type: String, example: 'United States' })
  @Expose()
  country?: string;

  @ApiResponseProperty({ type: String, example: 'US' })
  @Expose()
  countryCode?: string;

  @ApiResponseProperty({ type: String, example: 'California' })
  @Expose()
  state?: string;

  @ApiResponseProperty({ type: String, example: 'Santa Clara County' })
  @Expose()
  county?: string;

  @ApiResponseProperty({ type: String, example: 'Ikoyi' })
  @Expose()
  city?: string;

  @ApiResponseProperty({ type: String, example: '94043' })
  @Expose()
  postalCode?: string;

  @ApiResponseProperty({ type: String, example: 'Amphitheatre Parkway' })
  @Expose()
  streetName?: string;

  @ApiResponseProperty({ type: String, example: '1600' })
  @Expose()
  houseNumber?: string;

  @ApiResponseProperty({ type: String, example: 'OPEN_STREET_MAP' })
  @Expose()
  provider?: string;
}
