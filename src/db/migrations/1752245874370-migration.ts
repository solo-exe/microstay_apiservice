import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1752245874370 implements MigrationInterface {
  name = 'Migration1752245874370';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "listings"
            ADD "maxAvailableUnits" integer NOT NULL DEFAULT '1'
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ADD "currentAvailableUnits" integer NOT NULL DEFAULT '1'
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "listingUnits" integer NOT NULL DEFAULT '1'
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "listingUnits"
        `);
    await queryRunner.query(`
            ALTER TABLE "listings" DROP COLUMN "currentAvailableUnits"
        `);
    await queryRunner.query(`
            ALTER TABLE "listings" DROP COLUMN "maxAvailableUnits"
        `);
  }
}
