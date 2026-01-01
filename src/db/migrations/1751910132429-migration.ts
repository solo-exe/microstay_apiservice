import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1751910132429 implements MigrationInterface {
  name = 'Migration1751910132429';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "booking-profiles" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "fullName" character varying(100) NOT NULL,
                "email" character varying(100) NOT NULL,
                "phoneNumber" character varying(100) NOT NULL,
                "bookingId" integer,
                "guestCount" integer NOT NULL,
                "specialRequest" text,
                CONSTRAINT "REL_f3d265abdd131e76083092bff1" UNIQUE ("bookingId"),
                CONSTRAINT "PK_0bfa107a03f9923b63b848c39d2" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_entry_enum" AS ENUM('credit', 'debit')
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_type_enum" AS ENUM('wallet', 'online', 'cash', 'card')
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_status_enum" AS ENUM(
                'success',
                'pending',
                'reversed',
                'invalid',
                'abandoned',
                'failed'
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_designation_enum" AS ENUM('booking_payment')
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."transactions_channel_enum" AS ENUM('PAYSTACK', 'MICRO_STAY')
        `);
    await queryRunner.query(`
            CREATE TABLE "transactions" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "reference" character varying NOT NULL,
                "userId" integer NOT NULL,
                "amount" numeric(10, 2) NOT NULL,
                "fees" numeric(6, 2) NOT NULL DEFAULT '0',
                "entry" "public"."transactions_entry_enum" NOT NULL,
                "type" "public"."transactions_type_enum" NOT NULL,
                "source_id" character varying,
                "status" "public"."transactions_status_enum" NOT NULL DEFAULT 'pending',
                "designation" "public"."transactions_designation_enum" NOT NULL,
                "balance_before" numeric(19, 2),
                "balance_after" numeric(19, 2),
                "receipt_url" character varying,
                "description" character varying,
                "meta" json,
                "channel" "public"."transactions_channel_enum" NOT NULL,
                "bookingId" integer,
                CONSTRAINT "PK_a219afd8dd77ed80f5a862f1db9" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "chat-messages" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "content" text NOT NULL,
                "senderId" integer NOT NULL,
                "roomId" integer NOT NULL,
                CONSTRAINT "PK_fa087ba26131bc9415a4d4fbc45" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."chat-room-members_role_enum" AS ENUM('MEMBER', 'ADMIN')
        `);
    await queryRunner.query(`
            CREATE TABLE "chat-room-members" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "userId" integer NOT NULL,
                "roomId" integer NOT NULL,
                "role" "public"."chat-room-members_role_enum" NOT NULL DEFAULT 'MEMBER',
                "joinedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_69e2860c5093feb9d2e1b36e942" UNIQUE ("userId", "roomId"),
                CONSTRAINT "PK_73c3564467139a8c649573bb2e8" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."chat-rooms_type_enum" AS ENUM('DM', 'GROUP')
        `);
    await queryRunner.query(`
            CREATE TABLE "chat-rooms" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "name" character varying(255),
                "type" "public"."chat-rooms_type_enum" NOT NULL DEFAULT 'DM',
                "creatorId" integer,
                CONSTRAINT "PK_e4005b2d7c7fcdb9560f72979a3" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
           ALTER TABLE "bookings" RENAME COLUMN "checkInDate" TO "checkIn";
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" RENAME COLUMN "checkOutDate" TO "checkOut";
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."bookings_status_enum" AS ENUM(
                'pending',
                'cancelled',
                'confirmed',
                'completed',
                'rejected'
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "status" "public"."bookings_status_enum" NOT NULL DEFAULT 'pending'
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "purchaseUnits" integer
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."bookings_purchaseperiod_enum" AS ENUM('MONTH', 'NIGHT', 'YEAR', 'HOUR', 'WEEK')
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "purchasePeriod" "public"."bookings_purchaseperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "amountDue" numeric(19, 2)
        `);
    await queryRunner.query(`
            ALTER TABLE "booking-profiles"
            ADD CONSTRAINT "FK_f3d265abdd131e76083092bff1d" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "transactions"
            ADD CONSTRAINT "FK_6bb58f2b6e30cb51a6504599f41" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "transactions"
            ADD CONSTRAINT "FK_f9ea0e567005f90669eff3ceded" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-messages"
            ADD CONSTRAINT "FK_149a6dcd47a0302d73830f2e9a0" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-messages"
            ADD CONSTRAINT "FK_9a952a3345b5554f1f04bb066d2" FOREIGN KEY ("roomId") REFERENCES "chat-rooms"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-room-members"
            ADD CONSTRAINT "FK_622905d0c79a4f1b3444f5b8d49" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-room-members"
            ADD CONSTRAINT "FK_e96646232c042e5fc22fc42788e" FOREIGN KEY ("roomId") REFERENCES "chat-rooms"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-rooms"
            ADD CONSTRAINT "FK_f9ca919c5cdc84cd47f91bf5dfc" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "chat-rooms" DROP CONSTRAINT "FK_f9ca919c5cdc84cd47f91bf5dfc"
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-room-members" DROP CONSTRAINT "FK_e96646232c042e5fc22fc42788e"
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-room-members" DROP CONSTRAINT "FK_622905d0c79a4f1b3444f5b8d49"
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-messages" DROP CONSTRAINT "FK_9a952a3345b5554f1f04bb066d2"
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-messages" DROP CONSTRAINT "FK_149a6dcd47a0302d73830f2e9a0"
        `);
    await queryRunner.query(`
            ALTER TABLE "transactions" DROP CONSTRAINT "FK_f9ea0e567005f90669eff3ceded"
        `);
    await queryRunner.query(`
            ALTER TABLE "transactions" DROP CONSTRAINT "FK_6bb58f2b6e30cb51a6504599f41"
        `);
    await queryRunner.query(`
            ALTER TABLE "booking-profiles" DROP CONSTRAINT "FK_f3d265abdd131e76083092bff1d"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" RENAME COLUMN "checkOut" TO "checkOutDate";
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" RENAME COLUMN "checkIn" TO "checkInDate";
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "amountDue"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "purchasePeriod"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."bookings_purchaseperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "purchaseUnits"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "status"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."bookings_status_enum"
        `);
    await queryRunner.query(`
            DROP TABLE "chat-rooms"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."chat-rooms_type_enum"
        `);
    await queryRunner.query(`
            DROP TABLE "chat-room-members"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."chat-room-members_role_enum"
        `);
    await queryRunner.query(`
            DROP TABLE "chat-messages"
        `);
    await queryRunner.query(`
            DROP TABLE "transactions"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."transactions_channel_enum"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."transactions_designation_enum"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."transactions_status_enum"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."transactions_type_enum"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."transactions_entry_enum"
        `);
    await queryRunner.query(`
            DROP TABLE "booking-profiles"
        `);
  }
}
