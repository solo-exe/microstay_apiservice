import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1757115574777 implements MigrationInterface {
  name = 'Migration1757115574777';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "company-data"
                RENAME COLUMN "registrationNumber" TO "companyVerified"
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles"
            ADD "kycDocId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles"
            ADD "ninVerified" boolean NOT NULL DEFAULT false
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles"
            ADD "bvnVerified" boolean NOT NULL DEFAULT false
        `);
    await queryRunner.query(`
            ALTER TABLE "company-data" DROP COLUMN "companyVerified"
        `);
    await queryRunner.query(`
            ALTER TABLE "company-data"
            ADD "companyVerified" boolean NOT NULL DEFAULT false
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles"
            ADD CONSTRAINT "FK_8e06f974622949d97a754cd684e" FOREIGN KEY ("kycDocId") REFERENCES "documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "agent-profiles" DROP CONSTRAINT "FK_8e06f974622949d97a754cd684e"
        `);
    await queryRunner.query(`
            ALTER TABLE "company-data" DROP COLUMN "companyVerified"
        `);
    await queryRunner.query(`
            ALTER TABLE "company-data"
            ADD "companyVerified" character varying(255)
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles" DROP COLUMN "bvnVerified"
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles" DROP COLUMN "ninVerified"
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles" DROP COLUMN "kycDocId"
        `);
    await queryRunner.query(`
            ALTER TABLE "company-data"
                RENAME COLUMN "companyVerified" TO "registrationNumber"
        `);
  }
}
