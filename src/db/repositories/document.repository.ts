import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { BaseRepository } from './base.repository';
import { DocumentEntity } from '../entities/document.entity';

@Injectable()
export class DocumentRepository extends BaseRepository<DocumentEntity> {
  constructor(dataSource: DataSource) {
    super(DocumentEntity, dataSource);
  }

  /**
   * Find documents by user ID
   */
  async findByUserId(userId: number, relations: string[] = []): Promise<DocumentEntity[]> {
    return this.fetchAll({ userId }, relations);
  }

  /**
   * Find documents by vehicle ID
   */
  async findByVehicleId(vehicleId: number, relations: string[] = []): Promise<DocumentEntity[]> {
    return this.fetchAll({ vehicleId }, relations);
  }

  /**
   * Find documents by listing ID
   */
  async findByListingId(listingId: number, relations: string[] = []): Promise<DocumentEntity[]> {
    return this.fetchAll({ listingId }, relations);
  }

  /**
   * Find documents by type ID
   */
  async findByTypeId(typeId: number, relations: string[] = []): Promise<DocumentEntity[]> {
    return this.fetchAll({ typeId }, relations);
  }

  /**
   * Find user documents by type
   */
  async findUserDocumentsByType(
    userId: number,
    typeId: number,
    relations: string[] = [],
  ): Promise<DocumentEntity[]> {
    return this.fetchAll({ userId, typeId }, relations);
  }

  /**
   * Find vehicle documents by type
   */
  async findVehicleDocumentsByType(
    vehicleId: number,
    typeId: number,
    relations: string[] = [],
  ): Promise<DocumentEntity[]> {
    return this.fetchAll({ vehicleId, typeId }, relations);
  }

  /**
   * Find single document by docId
   */
  async findByDocId(docId: string, relations: string[] = []): Promise<DocumentEntity | null> {
    return this.fetchOne({ docId }, relations);
  }

  /**
   * Find expired documents
   */
  async findExpiredDocuments(relations: string[] = []): Promise<DocumentEntity[]> {
    const qb = this.createQueryBuilder('document')
      .where('document.deleted = false')
      .andWhere('document.expiryDate IS NOT NULL')
      .andWhere('document.expiryDate < :currentDate', { currentDate: new Date() });

    if (relations.length > 0) {
      relations.forEach((relation) => {
        qb.leftJoinAndSelect(`document.${relation}`, relation);
      });
    }

    return qb.getMany();
  }

  /**
   * Find documents expiring soon
   */
  async findExpiringDocuments(
    daysFromNow: number,
    relations: string[] = [],
  ): Promise<DocumentEntity[]> {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysFromNow);

    const qb = this.createQueryBuilder('document')
      .where('document.deleted = false')
      .andWhere('document.expiryDate IS NOT NULL')
      .andWhere('document.expiryDate BETWEEN :currentDate AND :expiryDate', {
        currentDate: new Date(),
        expiryDate,
      });

    if (relations.length > 0) {
      relations.forEach((relation) => {
        qb.leftJoinAndSelect(`document.${relation}`, relation);
      });
    }

    return qb.getMany();
  }

  /**
   * Delete all documents for a user
   */
  async deleteUserDocuments(userId: number): Promise<number> {
    const documents = await this.findByUserId(userId);
    let deletedCount = 0;

    for (const document of documents) {
      const success = await this.deleteById(document.id);
      if (success) deletedCount++;
    }

    return deletedCount;
  }

  /**
   * Delete all documents for a vehicle
   */
  async deleteVehicleDocuments(vehicleId: number): Promise<number> {
    const documents = await this.findByVehicleId(vehicleId);
    let deletedCount = 0;

    for (const document of documents) {
      const success = await this.deleteById(document.id);
      if (success) deletedCount++;
    }

    return deletedCount;
  }

  /**
   * Update document expiry date
   */
  async updateExpiryDate(id: number, expiryDate: string): Promise<DocumentEntity | null> {
    return this.updateOne(id, { expiryDate });
  }
}
