import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1750198756461 implements MigrationInterface {
  name = 'Migration1750198756461';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "formattedAddress" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "city" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "state" DROP NOT NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "state"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "city"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "formattedAddress"
            SET NOT NULL
        `);
  }
}
