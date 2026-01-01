import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { BaseRepository } from './base.repository';
import { AgentProfileEntity, SellerProfileType } from '../entities/agent-profile.entity';
import { ApprovalStatus } from 'src/shared/types';

@Injectable()
export class AgentProfileRepository extends BaseRepository<AgentProfileEntity> {
  constructor(dataSource: DataSource) {
    super(AgentProfileEntity, dataSource);
  }

  /**
   * Find agent profile by user ID
   */
  async findByUserId(userId: number, relations: string[] = []): Promise<AgentProfileEntity | null> {
    return this.fetchOne({ userId, deleted: false }, relations);
  }

  /**
   * Find all agent profiles with specific approval status
   */
  async findByApprovalStatus(
    approvalStatus: ApprovalStatus,
    relations: string[] = [],
  ): Promise<AgentProfileEntity[]> {
    return this.fetchAll({ approvalStatus }, relations);
  }

  /**
   * Find all company type agent profiles
   */
  async findCompanyProfiles(relations: string[] = []): Promise<AgentProfileEntity[]> {
    return this.fetchAll({ type: SellerProfileType.COMPANY }, relations);
  }

  /**
   * Find all individual type agent profiles
   */
  async findIndividualProfiles(relations: string[] = []): Promise<AgentProfileEntity[]> {
    return this.fetchAll({ type: SellerProfileType.INDIVIDUAL }, relations);
  }

  /**
   * Approve an agent profile
   */
  async approveProfile(id: number): Promise<AgentProfileEntity | null> {
    return this.updateOne(id, {
      approvalStatus: ApprovalStatus.APPROVED,
      approvalDate: new Date(),
    });
  }

  /**
   * Reject an agent profile
   */
  async rejectProfile(id: number): Promise<AgentProfileEntity | null> {
    return this.updateOne(id, {
      approvalStatus: ApprovalStatus.REJECTED,
      approvalDate: new Date(),
    });
  }

  /**
   * Create or update agent profile for a user
   */
  async createOrUpdateByUserId(
    userId: number,
    data: Partial<AgentProfileEntity>,
  ): Promise<AgentProfileEntity> {
    const existingProfile = await this.findByUserId(userId);

    if (existingProfile) {
      return this.updateOne(existingProfile.id, data) as Promise<AgentProfileEntity>;
    } else {
      return this.createOne({ ...data, userId });
    }
  }

  /**
   * Check if user can list vehicles (individual OR approved company)
   */
  async canListVehicles(userId: number): Promise<boolean> {
    const profile = await this.findByUserId(userId);

    if (!profile) return false;

    // Individual profiles can always list (after their vehicles are approved)
    if (profile.type === SellerProfileType.INDIVIDUAL) return true;

    // Company profiles must be approved first
    return (
      profile.type === SellerProfileType.COMPANY &&
      profile.approvalStatus === ApprovalStatus.APPROVED
    );
  }

  async findOrCreate(userId: number) {
    const approvedProfile = await this.findByUserId(userId, ['user']);
    if (approvedProfile) return approvedProfile;

    const profile = await this.createOne({ userId });
    return profile;
  }
}
