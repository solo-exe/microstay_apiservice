import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1755300176054 implements MigrationInterface {
  name = 'Migration1755300176054';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."vehicles_transmission_enum" AS ENUM('manual', 'automatic')
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "transmission" "public"."vehicles_transmission_enum" NOT NULL
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."vehicles_fueltype_enum" AS ENUM('petrol', 'diesel', 'electric', 'hybrid')
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "fuelType" "public"."vehicles_fueltype_enum" NOT NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "fuelType"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."vehicles_fueltype_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "transmission"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."vehicles_transmission_enum"
        `);
  }
}
