import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from 'class-validator';
import { PricePeriodEnum } from 'src/db/entities/listing.entity';
import { TransmissionEnum, FuelTypeEnum } from 'src/db/entities/vehicle.entity';
import { Type } from 'class-transformer';

export class UpdateVehicleDTO {
  @ApiPropertyOptional({ description: 'Vehicle plate number', example: '1234567890' })
  @IsString()
  @IsOptional()
  plateNumber: string;

  @ApiPropertyOptional({ description: 'Vehicle colour name', example: 'Red' })
  @IsString()
  @IsOptional()
  colourName: string;

  @ApiPropertyOptional({ description: 'Vehicle colour hex', example: '#FF0000' })
  @IsString()
  @IsOptional()
  colourHex: string;

  @ApiPropertyOptional({ description: 'Vehicle brand', example: 'Toyota' })
  @IsString()
  @IsOptional()
  brand: string;

  @ApiPropertyOptional({ description: 'Vehicle model', example: 'Camry L CVT (SE)' })
  @IsString()
  @IsOptional()
  model: string;

  @ApiPropertyOptional({ description: 'Vehicle year', example: 2023 })
  @IsInt()
  @IsOptional()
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

  @ApiPropertyOptional({ description: 'City where the vehicle is located', example: 'Los Angeles' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({ description: 'State where the vehicle is located', example: 'CA' })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiPropertyOptional({ description: 'Price of the vehicle rental', example: 75.0, type: Number })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  price?: number;

  @ApiPropertyOptional({
    description: 'Period for the price (e.g., NIGHT, MONTH, YEAR)',
    enum: PricePeriodEnum,
    example: PricePeriodEnum.NIGHT,
  })
  @IsEnum(PricePeriodEnum)
  @IsOptional()
  pricePeriod?: PricePeriodEnum;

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

  @ApiPropertyOptional({ description: 'Vehicle Type ID', type: Number })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  typeId?: number;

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

  @ApiPropertyOptional({
    description: 'Transmission type of the vehicle',
    enum: TransmissionEnum,
    example: TransmissionEnum.AUTOMATIC,
  })
  @IsEnum(TransmissionEnum)
  @IsOptional()
  transmission?: TransmissionEnum;

  @ApiPropertyOptional({
    description: 'Fuel type of the vehicle',
    enum: FuelTypeEnum,
    example: FuelTypeEnum.PETROL,
  })
  @IsEnum(FuelTypeEnum)
  @IsOptional()
  fuelType?: FuelTypeEnum;
}
