import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1762101981623 implements MigrationInterface {
  name = 'Migration1762101981623';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "autoAccepted" boolean NOT NULL DEFAULT false
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "autoAccepted"
        `);
  }
}
