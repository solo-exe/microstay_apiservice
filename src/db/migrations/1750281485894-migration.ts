import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1750281485894 implements MigrationInterface {
  name = 'Migration1750281485894';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TYPE "public"."listings_priceperiod_enum"
            RENAME TO "listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."listings_priceperiod_enum" AS ENUM('MONTH', 'NIGHT', 'YEAR', 'HOUR', 'WEEK')
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "pricePeriod" TYPE "public"."listings_priceperiod_enum" USING "pricePeriod"::"text"::"public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."listings_priceperiod_enum_old"
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."listings_priceperiod_enum_old" AS ENUM('MONTH', 'NIGHT', 'YEAR')
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "pricePeriod" TYPE "public"."listings_priceperiod_enum_old" USING "pricePeriod"::"text"::"public"."listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."listings_priceperiod_enum_old"
            RENAME TO "listings_priceperiod_enum"
        `);
  }
}
