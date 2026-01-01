import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1752165585616 implements MigrationInterface {
  name = 'Migration1752165585616';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_a96a44d97b9ceff1abf31520b87"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" RENAME COLUMN "listingid" TO "listingId"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD "comment" text
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ADD "averageRating" numeric(3, 2) NOT NULL DEFAULT '0'
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_4748c53dc78e24e1053c4c16d2b" FOREIGN KEY ("listingId") REFERENCES "listings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);

    // Populate averageRating for each listing
    await queryRunner.query(`
        UPDATE listings 
        SET "averageRating" = (
            SELECT COALESCE(ROUND(AVG(stars)::numeric, 2), 0)
            FROM ratings r
            WHERE r."listingId" = listings.id 
            AND r.deleted = false
        )
    `);

    console.log('✅ Populated averageRating for all listings');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_4748c53dc78e24e1053c4c16d2b"
        `);
    await queryRunner.query(`
            ALTER TABLE "listings" DROP COLUMN "averageRating"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP COLUMN "comment"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" RENAME COLUMN "listingId" TO "listingid"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_a96a44d97b9ceff1abf31520b87" FOREIGN KEY ("listingid") REFERENCES "listings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }
}
