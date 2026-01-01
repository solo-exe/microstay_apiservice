import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1756279896571 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "vehicles" SET "approvalStatus" = 'approved' WHERE "approvalStatus" IS DISTINCT FROM 'approved'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "vehicles" SET "approvalStatus" = 'pending' WHERE "approvalStatus" = 'approved'`,
    );
  }
}
