import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class AgentDashboardResponseDto {
  constructor(partial: Partial<AgentDashboardResponseDto>) {
    Object.assign(this, partial);
  }

  @Expose()
  @ApiProperty({
    description: 'Number of active listings',
    example: 1,
  })
  activeListings: number;

  @Expose()
  @ApiProperty({
    description: 'Number of upcoming bookings',
    example: 1,
  })
  upcomingBookings: number;

  @Expose()
  @ApiProperty({
    description: 'Month earnings',
    example: 1000,
  })
  monthEarnings: number;

  @Expose()
  @ApiProperty({
    description: 'Pending Payout Amount',
    example: 1000,
  })
  pendingPayoutAmount: number;

  @Expose()
  @ApiProperty({
    description: 'Unread Messages',
    example: 1000,
  })
  unreadMessages: number;

  @Expose()
  @ApiProperty({
    description: 'Last Payout Date',
    example: 1000,
  })
  lastPayoutDate: string | null;
}
