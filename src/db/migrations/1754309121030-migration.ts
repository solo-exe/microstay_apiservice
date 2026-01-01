import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1754309121030 implements MigrationInterface {
  name = 'Migration1754309121030';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TYPE "public"."bookings_status_enum"
            RENAME TO "bookings_status_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."bookings_status_enum" AS ENUM(
                'pending',
                'cancelled',
                'confirmed',
                'active',
                'completed',
                'rejected',
                'accepted'
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "status" DROP DEFAULT
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "status" TYPE "public"."bookings_status_enum" USING "status"::"text"::"public"."bookings_status_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "status"
            SET DEFAULT 'pending'
        `);
    await queryRunner.query(`
            DROP TYPE "public"."bookings_status_enum_old"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."transactions_designation_enum"
            RENAME TO "transactions_designation_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_designation_enum" AS ENUM(
                'seller_booking_credit',
                'seller_rental_credit',
                'booking_payment'
            )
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
            CREATE TYPE "public"."transactions_designation_enum_old" AS ENUM('seller_booking_credit', 'booking_payment')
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
    await queryRunner.query(`
            CREATE TYPE "public"."bookings_status_enum_old" AS ENUM(
                'pending',
                'cancelled',
                'confirmed',
                'completed',
                'rejected',
                'accepted'
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "status" DROP DEFAULT
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "status" TYPE "public"."bookings_status_enum_old" USING "status"::"text"::"public"."bookings_status_enum_old"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "status"
            SET DEFAULT 'pending'
        `);
    await queryRunner.query(`
            DROP TYPE "public"."bookings_status_enum"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."bookings_status_enum_old"
            RENAME TO "bookings_status_enum"
        `);
  }
}
