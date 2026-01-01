import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1755375878718 implements MigrationInterface {
  name = 'Migration1755375878718';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "pickUpLocation" text
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "dropOffLocation" text
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "dropOffLocation"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "pickUpLocation"
        `);
  }
}
