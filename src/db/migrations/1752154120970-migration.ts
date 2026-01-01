import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1752154120970 implements MigrationInterface {
  name = 'Migration1752154120970';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "checkInCode" character varying
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "securityDeposit" numeric(19, 2) NOT NULL DEFAULT '0'
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "basePrice" numeric(19, 2) NOT NULL DEFAULT '0'
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "basePrice"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "securityDeposit"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "checkInCode"
        `);
  }
}
