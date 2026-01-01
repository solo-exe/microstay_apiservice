import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class VehicleTypeResDTO {
  constructor(partial: VehicleTypeResDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty({ description: 'The unique identifier of the vehicle type.', example: 1 })
  @Expose()
  id: number;

  @ApiProperty({ description: 'Name of the vehicle type.', example: 'SUV' })
  @Expose()
  name: string;

  @ApiProperty({ description: 'Slug of the vehicle type.', example: 'suv' })
  @Expose()
  slug: string;
}
