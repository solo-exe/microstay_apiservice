import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1754908911492 implements MigrationInterface {
  name = 'Migration1754908911492';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "bank-accounts" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "bankCode" character varying,
                "accountNumber" character varying,
                "accountName" character varying,
                "userId" integer,
                CONSTRAINT "REL_2f5e375f3186eb24a9d633e3ce" UNIQUE ("userId"),
                CONSTRAINT "PK_acb18c78c3dfa2d71af3a8cc9b6" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-messages"
            ADD "readBy" jsonb NOT NULL DEFAULT '[]'
        `);
    await queryRunner.query(`
            ALTER TABLE "bank-accounts"
            ADD CONSTRAINT "FK_2f5e375f3186eb24a9d633e3cef" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bank-accounts" DROP CONSTRAINT "FK_2f5e375f3186eb24a9d633e3cef"
        `);
    await queryRunner.query(`
            ALTER TABLE "chat-messages" DROP COLUMN "readBy"
        `);
    await queryRunner.query(`
            DROP TABLE "bank-accounts"
        `);
  }
}
