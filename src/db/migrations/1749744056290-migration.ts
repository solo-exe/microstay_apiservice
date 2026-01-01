import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1749744056290 implements MigrationInterface {
  name = 'Migration1749744056290';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."uploads_type_enum" AS ENUM('AWS', 'CLOUDINARY')
        `);
    await queryRunner.query(`
            CREATE TABLE "uploads" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "type" "public"."uploads_type_enum" NOT NULL DEFAULT 'CLOUDINARY',
                "key" text,
                "userId" integer,
                "url" text NOT NULL,
                "version" character varying(100),
                "expires_at" TIMESTAMP DEFAULT now(),
                CONSTRAINT "PK_d1781d1eedd7459314f60f39bd3" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD "photo" text
        `);
    await queryRunner.query(`
            ALTER TABLE "uploads"
            ADD CONSTRAINT "FK_632458210d8f0159857b0f05707" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "uploads" DROP CONSTRAINT "FK_632458210d8f0159857b0f05707"
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "photo"
        `);
    await queryRunner.query(`
            DROP TABLE "uploads"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."uploads_type_enum"
        `);
  }
}
