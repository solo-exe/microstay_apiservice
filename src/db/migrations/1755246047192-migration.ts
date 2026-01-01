import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1755246047192 implements MigrationInterface {
  name = 'Migration1755246047192';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Rename checkIn column to startDateTime
    await queryRunner.query(`ALTER TABLE "bookings" RENAME COLUMN "checkIn" TO "startDateTime"`);

    // Rename checkOut column to endDateTime
    await queryRunner.query(`ALTER TABLE "bookings" RENAME COLUMN "checkOut" TO "endDateTime"`);

    await queryRunner.query(`
        ALTER TABLE "bookings"
        ALTER COLUMN "endDateTime" DROP NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert startDateTime column back to checkIn
    await queryRunner.query(`ALTER TABLE "bookings" RENAME COLUMN "startDateTime" TO "checkIn"`);

    // Revert endDateTime column back to checkOut
    await queryRunner.query(`ALTER TABLE "bookings" RENAME COLUMN "endDateTime" TO "checkOut"`);

    await queryRunner.query(`
        ALTER TABLE "bookings"
        ALTER COLUMN "endDateTime" SET NOT NULL
    `);
  }
}
