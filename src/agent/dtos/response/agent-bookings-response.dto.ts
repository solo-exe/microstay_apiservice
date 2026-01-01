import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { BookingStatus } from 'src/db/entities/booking.entity';

export class AgentBookingsResponseDto {
  constructor(partial: Partial<AgentBookingsResponseDto>) {
    Object.assign(this, partial);
  }

  @ApiProperty({
    type: Object,
    description: 'Bookings',
  })
  @Expose()
  bookings: {
    [key: string]: AgentBookingsObjectResponseDto;
  };
}

export class AgentBookingsObjectResponseDto {
  constructor(partial: Partial<AgentBookingsObjectResponseDto>) {
    Object.assign(this, partial);
  }

  @ApiProperty({
    type: Number,
    description: 'id',
  })
  @Expose()
  id: number;

  @ApiProperty({
    type: Number,
    description: 'User ID',
  })
  @Expose()
  buyerId: number;

  @ApiProperty({
    type: String,
    description: 'Guest',
  })
  @Expose()
  guest: string;

  @ApiProperty({
    type: String,
    description: 'Status',
  })
  @Expose()
  status: BookingStatus;

  @ApiProperty({
    type: String,
    description: 'Date',
  })
  @Expose()
  date: string;
}
