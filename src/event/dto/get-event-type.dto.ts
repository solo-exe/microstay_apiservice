import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class EventTypeResDTO {
  constructor(partial: EventTypeResDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty({ description: 'The unique identifier of the event type.', example: 1 })
  @Expose()
  id: number;

  @ApiProperty({ description: 'Name of the event type.', example: 'Concert' })
  @Expose()
  name: string;

  @ApiProperty({ description: 'Slug of the event type.', example: 'concert' })
  @Expose()
  slug: string;
}
