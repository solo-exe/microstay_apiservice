import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1758792528423 implements MigrationInterface {
  name = 'Migration1758792528423';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "listings"
            ADD "title" text NOT NULL DEFAULT 'A Cozy Stay'
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "listings" DROP COLUMN "title"
        `);
  }
}
