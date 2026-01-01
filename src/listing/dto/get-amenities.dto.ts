import { Expose } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AmenityType } from 'src/db/entities/amenity.entity';

export class AmenityResDTO {
  constructor(partial: AmenityResDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty({ description: 'Amenity ID', example: 1 })
  @Expose()
  id: number;

  @ApiProperty({ description: 'Amenity name', example: 'WiFi' })
  @Expose()
  name: string;

  @ApiPropertyOptional({ description: 'Amenity type', example: 'listing' })
  @Expose()
  type?: AmenityType;

  @ApiProperty({ description: 'Amenity slug', example: 'wifi' })
  @Expose()
  slug: string;
}
