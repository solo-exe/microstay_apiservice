import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsEnum,
  IsArray,
  Min,
  IsInt,
  IsUrl,
} from 'class-validator';
import { Expose, Type } from 'class-transformer';

import { PricePeriodEnum } from 'src/db/entities/listing.entity';
import { TransmissionEnum, FuelTypeEnum } from 'src/db/entities/vehicle.entity';
import { VehicleTypeResDTO } from './get-vehicle-type.dto';
import { AmenityResDTO } from 'src/listing/dto/get-amenities.dto';
import { UserProfileDTO } from 'src/auth/auth.dto';
import { ApprovalStatus } from 'src/shared/types';

export class CreateVehicleDTO {
  @ApiProperty({ description: 'Vehicle plate number', example: '1234567890' })
  @IsString()
  @IsNotEmpty()
  plateNumber: string;

  @ApiProperty({ description: 'Vehicle colour name', example: 'Red' })
  @IsString()
  @IsNotEmpty()
  colourName: string;

  @ApiProperty({ description: 'Vehicle colour hex', example: '#FF0000' })
  @IsString()
  @IsNotEmpty()
  colourHex: string;

  @ApiProperty({ description: 'Vehicle brand', example: 'Toyota' })
  @IsString()
  @IsNotEmpty()
  brand: string;

  @ApiProperty({ description: 'Vehicle model', example: 'Camry L CVT (SE)' })
  @IsString()
  @IsNotEmpty()
  model: string;

  @ApiProperty({ description: 'Vehicle year', example: 2023 })
  @IsInt()
  @IsNotEmpty()
  year: number;

  @ApiPropertyOptional({
    description: 'Detailed description of the vehicle',
    example: 'A comfortable sedan perfect for city driving.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Cancellation fee for the vehicle',
    example: 25.0,
    type: Number,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  cancellationFee?: number;

  @ApiPropertyOptional({
    description: 'Security deposit for the vehicle',
    example: 500.0,
    type: Number,
    default: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  securityDeposit?: number;

  @ApiProperty({ description: 'City where the vehicle is located', example: 'Los Angeles' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ description: 'State where the vehicle is located', example: 'CA' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ description: 'Price of the vehicle rental', example: 75.0, type: Number })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsNotEmpty()
  price: number;

  @ApiProperty({
    description: 'Period for the price (e.g., NIGHT, MONTH, YEAR)',
    enum: PricePeriodEnum,
    example: PricePeriodEnum.NIGHT,
  })
  @IsEnum(PricePeriodEnum)
  @IsNotEmpty()
  pricePeriod: PricePeriodEnum;

  @ApiPropertyOptional({
    description: 'IDs of amenities associated with the vehicle',
    type: [Number],
    example: [1, 2, 3],
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  amenityIds?: number[];

  @ApiPropertyOptional({
    description: 'An array of fully-qualified URLs for the vehicle images.',
    type: [String],
    example: ['https://example.com/images/vehicle1.jpg', 'https://example.com/images/vehicle2.png'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsUrl({}, { each: true })
  vehicleImages?: string[];

  @ApiProperty({ description: 'Vehicle Type ID', type: Number })
  @IsNotEmpty()
  @IsInt()
  @Type(() => Number)
  typeId: number;

  // @ApiPropertyOptional({
  //   description: 'Maximum number of vehicles available for rental',
  //   example: 3,
  //   type: Number,
  //   default: 1,
  // })
  // @IsOptional()
  // @IsInt()
  // @Min(1)
  // @Type(() => Number)
  // maxAvailableUnits?: number;

  // @ApiPropertyOptional({
  //   description: 'Current number of vehicles available for rental',
  //   example: 2,
  //   type: Number,
  //   default: 1,
  // })
  // @IsOptional()
  // @IsInt()
  // @Min(0)
  // @Type(() => Number)
  // currentAvailableUnits?: number;

  @ApiProperty({
    description: 'Transmission type of the vehicle',
    enum: TransmissionEnum,
    example: TransmissionEnum.AUTOMATIC,
  })
  @IsEnum(TransmissionEnum)
  @IsNotEmpty()
  transmission: TransmissionEnum;

  @ApiProperty({
    description: 'Fuel type of the vehicle',
    enum: FuelTypeEnum,
    example: FuelTypeEnum.PETROL,
  })
  @IsEnum(FuelTypeEnum)
  @IsNotEmpty()
  fuelType: FuelTypeEnum;
}

export class ImageResDTO {
  constructor(partial: ImageResDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  id: number;

  @Expose()
  imageUrl: string;

  @Expose()
  isVisible: boolean;

  @Expose()
  type: string;
}

export class VehicleResDTO {
  constructor(partial: VehicleResDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty({ description: 'The unique identifier of the vehicle.', example: 1 })
  @Expose()
  id: number;

  @ApiProperty({ description: 'Vehicle plate number', example: 'ABC-1234' })
  @Expose()
  plateNumber: string;

  @ApiProperty({ description: 'Vehicle availability status', example: false })
  @Expose()
  available: boolean;

  @ApiProperty({ description: 'Vehicle color name', example: 'Red' })
  @Expose()
  colourName: string;

  @ApiPropertyOptional({ description: 'Vehicle color hex code', example: '#FF0000' })
  @Expose()
  colourHex: string;

  @ApiProperty({ description: 'Vehicle brand', example: 'Toyota' })
  @Expose()
  brand: string;

  @ApiProperty({ description: 'Vehicle model', example: 'Camry' })
  @Expose()
  model: string;

  @ApiPropertyOptional({ description: 'Vehicle year', example: 2023 })
  @Expose()
  year: number;

  @ApiProperty({
    description: 'Vehicle approval status',
    enum: ApprovalStatus,
    example: ApprovalStatus.PENDING,
  })
  @Expose()
  approvalStatus: ApprovalStatus;

  @ApiPropertyOptional({
    description: 'Review comment from admin',
    example: 'Vehicle approved after inspection',
  })
  @Expose()
  reviewComment: string;

  @ApiPropertyOptional({ description: 'ID of the reviewer (admin)', example: 1 })
  @Expose()
  reviewerId: number;

  @ApiPropertyOptional({
    description: 'Description of the vehicle.',
    example: 'A comfortable sedan.',
  })
  @Expose()
  description: string;

  @ApiPropertyOptional({ description: 'Cancellation fee for the vehicle.', example: 25.0 })
  @Expose()
  cancellationFee: number;

  @ApiPropertyOptional({ description: 'Security deposit for the vehicle.', example: 500.0 })
  @Expose()
  securityDeposit: number;

  @ApiPropertyOptional({ description: 'City of the vehicle.', example: 'Los Angeles' })
  @Expose()
  city: string;

  @ApiPropertyOptional({ description: 'State of the vehicle.', example: 'CA' })
  @Expose()
  state: string;

  @ApiProperty({ description: 'Price of the vehicle rental.', example: 75.0 })
  @Expose()
  price: number;

  @Expose()
  rating?: number;

  @Expose()
  averageRating?: number;

  @ApiProperty({
    description: 'Period for the price.',
    enum: PricePeriodEnum,
    example: PricePeriodEnum.NIGHT,
  })
  @Expose()
  pricePeriod: PricePeriodEnum;

  @ApiPropertyOptional({
    description: 'IDs of amenities associated with the vehicle.',
    type: [Number],
    example: [1, 2, 3],
  })
  @Expose()
  amenityIds?: number[];

  @ApiPropertyOptional({
    description: 'An array of URLs for the vehicle images.',
    type: [String],
    example: ['https://example.com/images/vehicle1.jpg'],
  })
  @Expose()
  images: ImageResDTO[];

  @ApiProperty({ description: 'The type of the vehicle.', type: () => VehicleTypeResDTO })
  @Expose()
  type: VehicleTypeResDTO;

  @ApiProperty({
    description: 'List of amenities for the vehicle.',
    isArray: true,
    type: () => AmenityResDTO,
  })
  @Expose()
  amenities: AmenityResDTO[];

  @ApiPropertyOptional({
    description: 'Maximum number of vehicles available for rental.',
    example: 3,
  })
  @Expose()
  maxAvailableUnits: number;

  @ApiPropertyOptional({
    description: 'Current number of vehicles available for rental.',
    example: 2,
  })
  @Expose()
  currentAvailableUnits: number;

  @ApiProperty({
    description: 'Transmission type of the vehicle.',
    enum: TransmissionEnum,
    example: TransmissionEnum.AUTOMATIC,
  })
  @Expose()
  transmission: TransmissionEnum;

  @ApiProperty({
    description: 'Fuel type of the vehicle.',
    enum: FuelTypeEnum,
    example: FuelTypeEnum.PETROL,
  })
  @Expose()
  fuelType: FuelTypeEnum;

  @ApiPropertyOptional({
    description: 'Host of the vehicle.',
    type: () => UserProfileDTO,
  })
  @Expose()
  host?: UserProfileDTO;

  @Expose()
  createdAt: Date;
}
