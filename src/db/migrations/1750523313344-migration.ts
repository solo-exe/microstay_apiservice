import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1750523313344 implements MigrationInterface {
  name = 'Migration1750523313344';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_e763ea743df0d8799bc4f957832"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "systemShare" numeric(19, 2)
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "sellerShare" numeric(19, 2)
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_fbd7dd638242c68344de832f6cc"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_dbaedef8ac291e2e793bd37e5f7"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "REL_fbd7dd638242c68344de832f6c"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "REL_dbaedef8ac291e2e793bd37e5f"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_e763ea743df0d8799bc4f957832" FOREIGN KEY ("listingId") REFERENCES "listings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_fbd7dd638242c68344de832f6cc" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_dbaedef8ac291e2e793bd37e5f7" FOREIGN KEY ("hostId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_dbaedef8ac291e2e793bd37e5f7"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_fbd7dd638242c68344de832f6cc"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_e763ea743df0d8799bc4f957832"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "REL_dbaedef8ac291e2e793bd37e5f" UNIQUE ("hostId")
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "REL_fbd7dd638242c68344de832f6c" UNIQUE ("bookingId")
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_dbaedef8ac291e2e793bd37e5f7" FOREIGN KEY ("hostId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_fbd7dd638242c68344de832f6cc" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "sellerShare"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "systemShare"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_e763ea743df0d8799bc4f957832" FOREIGN KEY ("listingId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }
}
