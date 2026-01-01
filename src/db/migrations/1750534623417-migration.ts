import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1750534623417 implements MigrationInterface {
  name = 'Migration1750534623417';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."users_gender_enum" AS ENUM('MALE', 'FEMALE')
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD "gender" "public"."users_gender_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD "dob" date
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "dob"
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "gender"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."users_gender_enum"
        `);
  }
}
