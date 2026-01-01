import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApprovalStatus } from 'src/shared/types';

export class ApproveRejectProfileDTO {
  @ApiProperty({
    enum: ApprovalStatus,
    description: 'Approval status - approved or rejected',
    example: ApprovalStatus.APPROVED,
  })
  @IsNotEmpty()
  @IsEnum(ApprovalStatus)
  status: ApprovalStatus.APPROVED | ApprovalStatus.REJECTED;

  @ApiPropertyOptional({
    description: 'Optional comment for the approval/rejection',
    example: 'Profile approved after verification',
  })
  @IsOptional()
  @IsString()
  comment?: string;
}

export class ApproveRejectVehicleDTO {
  @ApiProperty({
    enum: ApprovalStatus,
    description: 'Approval status - approved or rejected',
    example: ApprovalStatus.APPROVED,
  })
  @IsNotEmpty()
  @IsEnum(ApprovalStatus)
  status: ApprovalStatus.APPROVED | ApprovalStatus.REJECTED;

  @ApiPropertyOptional({
    description: 'Optional comment for the approval/rejection',
    example: 'Vehicle approved after inspection',
  })
  @IsOptional()
  @IsString()
  reviewComment?: string;
}

export class ApproveRejectListingDTO {
  @ApiProperty({
    enum: ApprovalStatus,
    description: 'Approval status - approved or rejected',
    example: ApprovalStatus.APPROVED,
  })
  @IsNotEmpty()
  @IsEnum(ApprovalStatus)
  status: ApprovalStatus;

  @ApiProperty({
    description: 'Listing ID',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  listingId: number;

  @ApiPropertyOptional({
    description: 'Optional comment for the approval/rejection',
    example: 'Listing approved after review',
  })
  @IsOptional()
  @IsString()
  reviewComment?: string;
}

export class ApproveRejectEventDTO {
  @ApiProperty({
    enum: ApprovalStatus,
    description: 'Approval status - approved or rejected',
    example: ApprovalStatus.APPROVED,
  })
  @IsNotEmpty()
  @IsEnum(ApprovalStatus)
  status: ApprovalStatus;

  @ApiProperty({
    description: 'Event ID',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  eventId: number;

  @ApiPropertyOptional({
    description: 'Optional comment for the approval/rejection',
    example: 'Event approved after review',
  })
  @IsOptional()
  @IsString()
  reviewComment?: string;
}

export class BulkApprovalDTO {
  @ApiProperty({
    description: 'Array of profile or vehicle IDs to approve/reject',
    example: [1, 2, 3, 4, 5],
    type: [Number],
  })
  @IsNotEmpty()
  @IsNumber({}, { each: true })
  ids: number[];

  @ApiProperty({
    enum: ApprovalStatus,
    description: 'Approval status to apply to all items',
    example: ApprovalStatus.APPROVED,
  })
  @IsNotEmpty()
  @IsEnum(ApprovalStatus)
  status: ApprovalStatus.APPROVED | ApprovalStatus.REJECTED;

  @ApiPropertyOptional({
    description: 'Optional comment to apply to all items',
    example: 'Bulk approval after batch review',
  })
  @IsOptional()
  @IsString()
  comment?: string;
}

export class AdminApprovalStatsDTO {
  constructor(partial: AdminApprovalStatsDTO) {
    Object.assign(this, partial);
  }

  @ApiProperty()
  totalProfiles: number;

  @ApiProperty()
  pendingProfiles: number;

  @ApiProperty()
  approvedProfiles: number;

  @ApiProperty()
  rejectedProfiles: number;

  @ApiProperty()
  totalVehicles: number;

  @ApiProperty()
  pendingVehicles: number;

  @ApiProperty()
  approvedVehicles: number;

  @ApiProperty()
  rejectedVehicles: number;

  @ApiProperty()
  totalCompanies: number;

  @ApiProperty()
  pendingCompanies: number;

  @ApiProperty()
  approvedCompanies: number;

  @ApiProperty()
  rejectedCompanies: number;
}

export enum ProcessWithdrawalRequestAction {
  RESOLVE = 'resolve',
  REJECT = 'reject',
}

export class ProcessWithdrawalRequestDTO {
  @ApiProperty({
    description: 'Withdrawal request IDs',
    example: [1, 2, 3],
    type: [Number],
  })
  @IsNotEmpty()
  @IsNumber({}, { each: true })
  withdrawalRequestIds: number[];

  @ApiProperty({
    enum: ProcessWithdrawalRequestAction,
    description: 'Withdrawal request status',
    example: ProcessWithdrawalRequestAction.RESOLVE,
  })
  @IsNotEmpty()
  @IsEnum(ProcessWithdrawalRequestAction)
  action: ProcessWithdrawalRequestAction;

  @ApiPropertyOptional({
    description: 'Optional comment for the withdrawal request',
    example: 'Transaction dispute, requires investigation.',
  })
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiPropertyOptional({
    description: 'Optional receiver ID for the withdrawal request',
    example: 'www.transaction-receipt.com',
  })
  @IsOptional()
  @IsString()
  receiptUrl?: string;
}
