import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1758063049302 implements MigrationInterface {
  name = 'Migration1758063049302';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TYPE "public"."transactions_designation_enum"
            RENAME TO "transactions_designation_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_designation_enum" AS ENUM(
                'seller_booking_credit',
                'seller_rental_credit',
                'booking_payment',
                'withdrawal_request_payout'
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
            ALTER TABLE "withdrawal-requests" DROP CONSTRAINT "FK_13b59fef84deefadf7839e25be8"
        `);
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests"
            ALTER COLUMN "resolverId" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests"
            ADD CONSTRAINT "FK_13b59fef84deefadf7839e25be8" FOREIGN KEY ("resolverId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests" DROP CONSTRAINT "FK_13b59fef84deefadf7839e25be8"
        `);
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests"
            ALTER COLUMN "resolverId"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests"
            ADD CONSTRAINT "FK_13b59fef84deefadf7839e25be8" FOREIGN KEY ("resolverId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_designation_enum_old" AS ENUM(
                'seller_booking_credit',
                'seller_rental_credit',
                'booking_payment',
                'seller_payout',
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
  }
}
