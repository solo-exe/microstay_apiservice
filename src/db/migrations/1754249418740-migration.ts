import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1754249418740 implements MigrationInterface {
  name = 'Migration1754249418740';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TYPE "public"."transactions_designation_enum"
            RENAME TO "transactions_designation_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_designation_enum" AS ENUM('seller_booking_credit', 'booking_payment')
        `);
    await queryRunner.query(`
            ALTER TABLE "transactions"
            ALTER COLUMN "designation" TYPE "public"."transactions_designation_enum" USING "designation"::"text"::"public"."transactions_designation_enum"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."transactions_designation_enum_old"
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_designation_enum_old" AS ENUM('booking_payment')
        `);
    await queryRunner.query(`
            ALTER TABLE "transactions"
            ALTER COLUMN "designation" TYPE "public"."transactions_designation_enum_old" USING "designation"::"text"::"public"."transactions_designation_enum_old"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."transactions_designation_enum"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."transactions_designation_enum_old"
            RENAME TO "transactions_designation_enum"
        `);
  }
}
