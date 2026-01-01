import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1761929465893 implements MigrationInterface {
  name = 'Migration1761929465893';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."disputes_status_enum" AS ENUM('pending', 'in_review', 'accepted', 'rejected')
        `);
    await queryRunner.query(`
            CREATE TABLE "disputes" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "creatorId" integer,
                "status" "public"."disputes_status_enum" NOT NULL DEFAULT 'pending',
                "reason" text NOT NULL,
                "bookingId" integer,
                "reviewerId" integer,
                CONSTRAINT "PK_3c97580d01c1a4b0b345c42a107" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ADD "disputeId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "cancellationDate" TIMESTAMP
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."images_type_enum"
            RENAME TO "images_type_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."images_type_enum" AS ENUM('listing', 'event', 'vehicle', 'booking-dispute')
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type" DROP DEFAULT
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type" TYPE "public"."images_type_enum" USING "type"::"text"::"public"."images_type_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type"
            SET DEFAULT 'listing'
        `);
    await queryRunner.query(`
            DROP TYPE "public"."images_type_enum_old"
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
                'cancellation_refund',
                'cancellation_fee_credit',
                'security_deposit_remit',
                'security_deposit_refund',
                'internal_cancellation_credit',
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
    await queryRunner.query(`
            ALTER TABLE "disputes"
            ADD CONSTRAINT "FK_970661e47c6de3b0565c2b46f08" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "disputes"
            ADD CONSTRAINT "FK_238a0a4e4dc39f4a8984e633fe3" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "disputes"
            ADD CONSTRAINT "FK_4e6ab875a259225bdf7b1f73dc7" FOREIGN KEY ("reviewerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ADD CONSTRAINT "FK_0b80d88d2a61a10371526255eb3" FOREIGN KEY ("disputeId") REFERENCES "disputes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "images" DROP CONSTRAINT "FK_0b80d88d2a61a10371526255eb3"
        `);
    await queryRunner.query(`
            ALTER TABLE "disputes" DROP CONSTRAINT "FK_4e6ab875a259225bdf7b1f73dc7"
        `);
    await queryRunner.query(`
            ALTER TABLE "disputes" DROP CONSTRAINT "FK_238a0a4e4dc39f4a8984e633fe3"
        `);
    await queryRunner.query(`
            ALTER TABLE "disputes" DROP CONSTRAINT "FK_970661e47c6de3b0565c2b46f08"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_designation_enum_old" AS ENUM(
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
            CREATE TYPE "public"."images_type_enum_old" AS ENUM('listing', 'event', 'vehicle')
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type" DROP DEFAULT
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type" TYPE "public"."images_type_enum_old" USING "type"::"text"::"public"."images_type_enum_old"
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type"
            SET DEFAULT 'listing'
        `);
    await queryRunner.query(`
            DROP TYPE "public"."images_type_enum"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."images_type_enum_old"
            RENAME TO "images_type_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "cancellationDate"
        `);
    await queryRunner.query(`
            ALTER TABLE "images" DROP COLUMN "disputeId"
        `);
    await queryRunner.query(`
            DROP TABLE "disputes"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."disputes_status_enum"
        `);
  }
}
