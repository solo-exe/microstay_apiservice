import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1749900266649 implements MigrationInterface {
  name = 'Migration1749900266649';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "pre-users" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "email" character varying(255) NOT NULL,
                "firstName" character varying(100),
                "lastName" character varying(100),
                CONSTRAINT "PK_f3e98f17cfbe548f959a0b11485" PRIMARY KEY ("id")
            )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE "pre-users"
        `);
  }
}
