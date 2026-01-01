import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { UserProfileDTO } from 'src/auth/auth.dto';
import { SellerProfileType } from 'src/db/entities/agent-profile.entity';
import { ApprovalStatus } from 'src/shared/types';

export class CompanyDataResponseDTO {
  constructor(partial: CompanyDataResponseDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty()
  @Expose()
  id: number;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  address: string;

  @ApiProperty()
  @Expose()
  phone: string;

  @ApiProperty()
  @Expose()
  email: string;

  @ApiPropertyOptional()
  @Expose()
  companyVerified: boolean;
}

export class DefinitionResponseDTO {
  constructor(partial: DefinitionResponseDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty()
  @Expose()
  id: number;

  @ApiProperty()
  @Expose()
  codeDescription: string;
}

export class KycDocResponseDTO {
  constructor(partial: KycDocResponseDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty()
  @Expose()
  id: number;

  @ApiProperty()
  @Expose()
  url: string;

  @ApiProperty({ type: DefinitionResponseDTO })
  @Expose()
  @Type(() => DefinitionResponseDTO)
  type: DefinitionResponseDTO;
}

export class AgentProfileResponseDTO {
  constructor(partial: AgentProfileResponseDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty()
  @Expose()
  id: number;

  @ApiProperty()
  @Expose()
  userId: number;

  @ApiPropertyOptional({ type: UserProfileDTO })
  @Expose()
  @Type(() => UserProfileDTO)
  user?: UserProfileDTO;

  @ApiProperty({ enum: SellerProfileType })
  @Expose()
  type: SellerProfileType;

  @ApiPropertyOptional()
  @Expose()
  ninVerified: boolean;

  @ApiPropertyOptional()
  @Expose()
  bvnVerified: boolean;

  @ApiPropertyOptional({ type: KycDocResponseDTO })
  @Expose()
  @Type(() => KycDocResponseDTO)
  kycDoc: KycDocResponseDTO;

  @ApiProperty({ enum: ApprovalStatus })
  @Expose()
  approvalStatus: ApprovalStatus;

  @ApiPropertyOptional()
  @Expose()
  approvalDate?: Date | null;

  @ApiPropertyOptional({ type: CompanyDataResponseDTO })
  @Expose()
  @Type(() => CompanyDataResponseDTO)
  companyData?: CompanyDataResponseDTO;
}

export class AgentProfileListResponseDTO {
  constructor(partial: AgentProfileListResponseDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty({ type: [AgentProfileResponseDTO] })
  @Expose()
  @Type(() => AgentProfileResponseDTO)
  profiles: AgentProfileResponseDTO[];
}

export class SellerDashboardStatsDTO {
  constructor(partial: SellerDashboardStatsDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty()
  @Expose()
  totalVehicles: number;

  @ApiProperty()
  @Expose()
  pendingVehicles: number;

  @ApiProperty()
  @Expose()
  approvedVehicles: number;

  @ApiProperty()
  @Expose()
  rejectedVehicles: number;

  @ApiProperty()
  @Expose()
  totalBookings: number;

  @ApiProperty()
  @Expose()
  activeBookings: number;

  @ApiProperty()
  @Expose()
  completedBookings: number;

  @ApiProperty()
  @Expose()
  monthRevenue: number;

  @ApiProperty()
  @Expose()
  monthlyRevenue: number;

  @ApiProperty()
  @Expose()
  profileStatus: ApprovalStatus;

  @ApiProperty()
  @Expose()
  canListVehicles: boolean;
}
