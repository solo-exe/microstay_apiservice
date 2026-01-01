import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1759524207092 implements MigrationInterface {
  name = 'Migration1759524207092';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "events"
            ADD "hostId" integer
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."events_approvalstatus_enum" AS ENUM('pending', 'approved', 'rejected')
        `);
    await queryRunner.query(`
            ALTER TABLE "events"
            ADD "approvalStatus" "public"."events_approvalstatus_enum" NOT NULL DEFAULT 'pending'
        `);
    await queryRunner.query(`
            ALTER TABLE "events"
            ADD "reviewComment" text
        `);
    await queryRunner.query(`
            ALTER TABLE "events"
            ADD "reviewerId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "events"
            ADD CONSTRAINT "FK_0f28e0a95e9e9059be237b40c6f" FOREIGN KEY ("hostId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "events"
            ADD CONSTRAINT "FK_18b48bfe46d8e9641af8be386fb" FOREIGN KEY ("reviewerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "events" DROP CONSTRAINT "FK_18b48bfe46d8e9641af8be386fb"
        `);
    await queryRunner.query(`
            ALTER TABLE "events" DROP CONSTRAINT "FK_0f28e0a95e9e9059be237b40c6f"
        `);
    await queryRunner.query(`
            ALTER TABLE "events" DROP COLUMN "reviewerId"
        `);
    await queryRunner.query(`
            ALTER TABLE "events" DROP COLUMN "reviewComment"
        `);
    await queryRunner.query(`
            ALTER TABLE "events" DROP COLUMN "approvalStatus"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."events_approvalstatus_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "events" DROP COLUMN "hostId"
        `);
  }
}
