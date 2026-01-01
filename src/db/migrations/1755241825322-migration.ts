import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1755241825322 implements MigrationInterface {
  name = 'Migration1755241825322';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD "eventId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD "vehicleId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "amenities"
            ALTER COLUMN "type" DROP DEFAULT
        `);
    await queryRunner.query(`
            CREATE SEQUENCE IF NOT EXISTS "images_id_seq" OWNED BY "images"."id"
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "id"
            SET DEFAULT nextval('"images_id_seq"')
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."listings_priceperiod_enum"
            RENAME TO "listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."listings_priceperiod_enum" AS ENUM('HOUR', 'DAY', 'NIGHT', 'WEEK', 'MONTH', 'YEAR')
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "pricePeriod" TYPE "public"."listings_priceperiod_enum" USING "pricePeriod"::"text"::"public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "purchasePeriod" TYPE "public"."listings_priceperiod_enum" USING "purchasePeriod"::"text"::"public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "events"
            ALTER COLUMN "pricePeriod" TYPE "public"."listings_priceperiod_enum" USING "pricePeriod"::"text"::"public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ALTER COLUMN "pricePeriod" TYPE "public"."listings_priceperiod_enum" USING "pricePeriod"::"text"::"public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "type" DROP DEFAULT
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_903e59faae4d29ae9698a3c514d" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_c9260b0a43fe6d076204f4d9a68" FOREIGN KEY ("vehicleId") REFERENCES "events"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_c9260b0a43fe6d076204f4d9a68"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_903e59faae4d29ae9698a3c514d"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "type"
            SET DEFAULT 'listing'
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."listings_priceperiod_enum_old" AS ENUM('HOUR', 'DAY', 'NIGHT', 'WEEK', 'MONTH', 'YEAR')
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "pricePeriod" TYPE "public"."listings_priceperiod_enum_old" USING "pricePeriod"::"text"::"public"."listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "purchasePeriod" TYPE "public"."listings_priceperiod_enum_old" USING "purchasePeriod"::"text"::"public"."listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            ALTER TABLE "events"
            ALTER COLUMN "pricePeriod" TYPE "public"."listings_priceperiod_enum_old" USING "pricePeriod"::"text"::"public"."listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ALTER COLUMN "pricePeriod" TYPE "public"."listings_priceperiod_enum_old" USING "pricePeriod"::"text"::"public"."listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."listings_priceperiod_enum_old"
            RENAME TO "listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "id" DROP DEFAULT
        `);
    await queryRunner.query(`
            DROP SEQUENCE "images_id_seq"
        `);
    await queryRunner.query(`
            ALTER TABLE "amenities"
            ALTER COLUMN "type"
            SET DEFAULT 'listing'
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP COLUMN "vehicleId"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP COLUMN "eventId"
        `);
  }
}
