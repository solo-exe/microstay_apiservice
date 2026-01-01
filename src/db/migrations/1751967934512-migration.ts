import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1751967934512 implements MigrationInterface {
  name = 'Migration1751967934512';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "reference" character varying
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "confirmationDate" TIMESTAMP
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "confirmationDate"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "reference"
        `);
  }
}
