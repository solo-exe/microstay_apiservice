import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1752055636887 implements MigrationInterface {
  name = 'Migration1752055636887';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "acceptanceDate" TIMESTAMP
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "rejectionDate" TIMESTAMP
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "rejectionReason" text
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."bookings_status_enum"
            RENAME TO "bookings_status_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."bookings_status_enum" AS ENUM(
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
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."bookings_status_enum_old" AS ENUM(
                'pending',
                'cancelled',
                'confirmed',
                'completed',
                'rejected'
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
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "rejectionReason"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "rejectionDate"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "acceptanceDate"
        `);
  }
}
