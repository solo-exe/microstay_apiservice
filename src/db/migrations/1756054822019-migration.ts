import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1756054822019 implements MigrationInterface {
  name = 'Migration1756054822019';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ALTER COLUMN "plateNumber"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ALTER COLUMN "colourName"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ALTER COLUMN "brand"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ALTER COLUMN "model"
            SET NOT NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ALTER COLUMN "model" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ALTER COLUMN "brand" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ALTER COLUMN "colourName" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ALTER COLUMN "plateNumber" DROP NOT NULL
        `);
  }
}
