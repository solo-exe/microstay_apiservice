import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1758928216880 implements MigrationInterface {
  name = 'Migration1758928216880';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."listings_approvalstatus_enum" AS ENUM('pending', 'approved', 'rejected')
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ADD "approvalStatus" "public"."listings_approvalstatus_enum" NOT NULL DEFAULT 'pending'
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ADD "reviewComment" text
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ADD "reviewerId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ADD CONSTRAINT "FK_0865248d450b836ef551af18609" FOREIGN KEY ("reviewerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "listings" DROP CONSTRAINT "FK_0865248d450b836ef551af18609"
        `);
    await queryRunner.query(`
            ALTER TABLE "listings" DROP COLUMN "reviewerId"
        `);
    await queryRunner.query(`
            ALTER TABLE "listings" DROP COLUMN "reviewComment"
        `);
    await queryRunner.query(`
            ALTER TABLE "listings" DROP COLUMN "approvalStatus"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."listings_approvalstatus_enum"
        `);
  }
}
