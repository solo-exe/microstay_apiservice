import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AdminDashboardOverviewDTO {
  constructor(partial: Partial<AdminDashboardOverviewDTO>) {
    Object.assign(this, partial);
  }

  @ApiProperty()
  totalUsers: number;

  @ApiProperty()
  totalAdmins: number;

  @ApiProperty()
  totalSellers: number;

  @ApiProperty()
  totalBuyers: number;

  @ApiProperty()
  totalVehicles: number;

  @ApiProperty()
  approvedVehicles: number;

  @ApiProperty()
  pendingVehicles: number;

  @ApiProperty()
  rejectedVehicles: number;

  @ApiProperty()
  totalBookings: number;

  @ApiProperty()
  pendingBookings: number;

  @ApiProperty()
  acceptedBookings: number;

  @ApiProperty()
  confirmedBookings: number;

  @ApiProperty()
  activeBookings: number;

  @ApiProperty()
  completedBookings: number;

  @ApiProperty()
  cancelledBookings: number;

  @ApiProperty()
  rejectedBookings: number;

  @ApiProperty()
  totalRevenue: number;

  @ApiProperty()
  totalSellerPayout: number;
}

export class AdminTrendPointDTO {
  constructor(partial: Partial<AdminTrendPointDTO>) {
    Object.assign(this, partial);
  }

  @ApiProperty({ description: 'ISO date (YYYY-MM-DD)' })
  date: string;

  @ApiProperty({ description: 'Numeric value for the day' })
  value: number;
}

export class AdminMultiSeriesTrendDTO {
  constructor(partial: Partial<AdminMultiSeriesTrendDTO>) {
    Object.assign(this, partial);
  }

  @ApiProperty({ type: [AdminTrendPointDTO] })
  bookingsPerDay: AdminTrendPointDTO[];

  @ApiProperty({ type: [AdminTrendPointDTO] })
  revenuePerDay: AdminTrendPointDTO[];

  @ApiProperty({ type: [AdminTrendPointDTO] })
  newUsersPerDay: AdminTrendPointDTO[];

  @ApiPropertyOptional({ type: [AdminTrendPointDTO] })
  newSellersPerDay?: AdminTrendPointDTO[];

  @ApiPropertyOptional({ type: [AdminTrendPointDTO] })
  newBuyersPerDay?: AdminTrendPointDTO[];
}

export class AdminTopVehicleDTO {
  constructor(partial: Partial<AdminTopVehicleDTO>) {
    Object.assign(this, partial);
  }

  @ApiProperty()
  vehicleId: number;

  @ApiProperty()
  title: string;

  @ApiProperty()
  brand: string;

  @ApiProperty()
  model: string;

  @ApiProperty()
  city: string;

  @ApiProperty()
  state: string;

  @ApiProperty()
  bookingsCount: number;

  @ApiProperty()
  totalRevenue: number;

  @ApiProperty()
  averageRating: number;
}

export class AdminTopVehiclesDTO {
  constructor(partial: Partial<AdminTopVehiclesDTO>) {
    Object.assign(this, partial);
  }

  @ApiProperty({ type: [AdminTopVehicleDTO] })
  items: AdminTopVehicleDTO[];
}

export class AdminGeoPointDTO {
  constructor(partial: Partial<AdminGeoPointDTO>) {
    Object.assign(this, partial);
  }

  @ApiProperty()
  state: string;

  @ApiProperty()
  count: number;
}

export class AdminVehiclesGeoDTO {
  constructor(partial: Partial<AdminVehiclesGeoDTO>) {
    Object.assign(this, partial);
  }

  @ApiProperty({ type: [AdminGeoPointDTO] })
  byState: AdminGeoPointDTO[];
}
