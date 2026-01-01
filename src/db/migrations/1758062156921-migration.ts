import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1758062156921 implements MigrationInterface {
  name = 'Migration1758062156921';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."withdrawal-requests_status_enum" AS ENUM('pending', 'resolved', 'rejected')
        `);
    await queryRunner.query(`
            CREATE TABLE "withdrawal-requests" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "userId" integer NOT NULL,
                "amount" numeric(10, 2) NOT NULL,
                "status" "public"."withdrawal-requests_status_enum" NOT NULL DEFAULT 'pending',
                "resolverId" integer NOT NULL,
                "comment" text,
                "transactionId" integer,
                "processedAt" TIMESTAMP,
                CONSTRAINT "PK_86791be1b74ced16304381dd4ab" PRIMARY KEY ("id")
            )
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
                'seller_payout',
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
            ALTER TABLE "agent-profiles" DROP CONSTRAINT "FK_8e06f974622949d97a754cd684e"
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles"
            ADD CONSTRAINT "UQ_8e06f974622949d97a754cd684e" UNIQUE ("kycDocId")
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles"
            ADD CONSTRAINT "FK_8e06f974622949d97a754cd684e" FOREIGN KEY ("kycDocId") REFERENCES "documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests"
            ADD CONSTRAINT "FK_0283f9a2e24e7608c63c4213a6c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests"
            ADD CONSTRAINT "FK_13b59fef84deefadf7839e25be8" FOREIGN KEY ("resolverId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests"
            ADD CONSTRAINT "FK_ab5795f40570bbb39245e54da20" FOREIGN KEY ("transactionId") REFERENCES "transactions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests" DROP CONSTRAINT "FK_ab5795f40570bbb39245e54da20"
        `);
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests" DROP CONSTRAINT "FK_13b59fef84deefadf7839e25be8"
        `);
    await queryRunner.query(`
            ALTER TABLE "withdrawal-requests" DROP CONSTRAINT "FK_0283f9a2e24e7608c63c4213a6c"
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles" DROP CONSTRAINT "FK_8e06f974622949d97a754cd684e"
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles" DROP CONSTRAINT "UQ_8e06f974622949d97a754cd684e"
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles"
            ADD CONSTRAINT "FK_8e06f974622949d97a754cd684e" FOREIGN KEY ("kycDocId") REFERENCES "documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_designation_enum_old" AS ENUM(
                'seller_booking_credit',
                'seller_rental_credit',
                'booking_payment',
                'seller_payout'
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
            DROP TABLE "withdrawal-requests"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."withdrawal-requests_status_enum"
        `);
  }
}
