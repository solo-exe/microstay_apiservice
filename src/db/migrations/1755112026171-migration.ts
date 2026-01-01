import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1755112026171 implements MigrationInterface {
  name = 'Migration1755112026171';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."listing-images_type_enum" AS ENUM('listing', 'event', 'vehicle')
        `);
    await queryRunner.query(`
            ALTER TABLE "listing-images"
            ADD "type" "public"."listing-images_type_enum" NOT NULL DEFAULT 'listing'
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."amenities_type_enum" AS ENUM('listing', 'event', 'vehicle')
        `);
    await queryRunner.query(`
            ALTER TABLE "amenities"
            ADD "type" "public"."amenities_type_enum" NOT NULL DEFAULT 'listing'
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "amenities" DROP COLUMN "type"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."amenities_type_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "listing-images" DROP COLUMN "type"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."listing-images_type_enum"
        `);
  }
}
