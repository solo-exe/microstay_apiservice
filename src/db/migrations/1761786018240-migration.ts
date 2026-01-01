import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1761786018240 implements MigrationInterface {
  name = 'Migration1761786018240';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."bookings_depositstatus_enum" AS ENUM('PENDING', 'REFUNDED', 'REMITTED')
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "depositStatus" "public"."bookings_depositstatus_enum"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."transactions_designation_enum"
            RENAME TO "transactions_designation_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_designation_enum" AS ENUM(
                'seller_booking_credit',
                'seller_rental_credit',
                'booking_payment',
                'withdrawal_request_payout',
                'security_deposit_remit',
                'security_deposit_refund',
                'internal_deposit_credit',
                'internal_deposit_debit',
                'internal_booking_credit',
                'internal_booking_debit'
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
            CREATE TYPE "public"."transactions_designation_enum_old" AS ENUM(
                'seller_booking_credit',
                'seller_rental_credit',
                'booking_payment',
                'withdrawal_request_payout'
            )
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
            ALTER TABLE "bookings" DROP COLUMN "depositStatus"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."bookings_depositstatus_enum"
        `);
  }
}
