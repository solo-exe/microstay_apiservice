import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1756053951872 implements MigrationInterface {
  name = 'Migration1756053951872';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "documents" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "typeId" integer NOT NULL,
                "userId" integer,
                "vehicleId" integer,
                "listingId" integer,
                "url" text NOT NULL,
                "docId" character varying,
                "expiryDate" character varying,
                CONSTRAINT "PK_ac51aa5181ee2036f5ca482857c" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."agent-profiles_type_enum" AS ENUM('individual', 'company')
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."agent-profiles_approvalstatus_enum" AS ENUM('pending', 'approved', 'rejected')
        `);
    await queryRunner.query(`
            CREATE TABLE "agent-profiles" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "userId" integer NOT NULL,
                "type" "public"."agent-profiles_type_enum" NOT NULL,
                "approvalStatus" "public"."agent-profiles_approvalstatus_enum" NOT NULL DEFAULT 'pending',
                "approvalDate" date,
                CONSTRAINT "PK_00207960026b8e6cf6dc9bf9e65" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "company-data" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "userId" integer NOT NULL,
                "name" character varying(255) NOT NULL,
                "address" character varying(255) NOT NULL,
                "phone" character varying(13) NOT NULL,
                "email" character varying(255) NOT NULL,
                "registrationNumber" character varying(255),
                CONSTRAINT "PK_29d0a42c04f8a908f4a48749758" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "title"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "reviewerId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "reviewComment" text
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "plateNumber" character varying(255)
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "available" boolean NOT NULL DEFAULT false
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "colourName" character varying(20)
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "colourHex" character varying(7)
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "brand" character varying(255)
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "model" character varying(255)
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "year" integer
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."vehicles_approvalstatus_enum" AS ENUM('pending', 'approved', 'rejected')
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "approvalStatus" "public"."vehicles_approvalstatus_enum" NOT NULL DEFAULT 'pending'
        `);
    await queryRunner.query(`
            ALTER TABLE "documents"
            ADD CONSTRAINT "FK_3bf44c640a449515b3dff330786" FOREIGN KEY ("typeId") REFERENCES "definitions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "documents"
            ADD CONSTRAINT "FK_e300b5c2e3fefa9d6f8a3f25975" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "documents"
            ADD CONSTRAINT "FK_7530142836b25b512fe66f830f8" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "documents"
            ADD CONSTRAINT "FK_2e5001e49882b6f0e7abb056195" FOREIGN KEY ("listingId") REFERENCES "vehicles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles"
            ADD CONSTRAINT "FK_70a75c2e416338dc5451ca09877" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD CONSTRAINT "FK_491abdd886059dafd0f67ff112d" FOREIGN KEY ("reviewerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "company-data"
            ADD CONSTRAINT "FK_ca9ef8093327d6c06169f0978a3" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "company-data" DROP CONSTRAINT "FK_ca9ef8093327d6c06169f0978a3"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP CONSTRAINT "FK_491abdd886059dafd0f67ff112d"
        `);
    await queryRunner.query(`
            ALTER TABLE "agent-profiles" DROP CONSTRAINT "FK_70a75c2e416338dc5451ca09877"
        `);
    await queryRunner.query(`
            ALTER TABLE "documents" DROP CONSTRAINT "FK_2e5001e49882b6f0e7abb056195"
        `);
    await queryRunner.query(`
            ALTER TABLE "documents" DROP CONSTRAINT "FK_7530142836b25b512fe66f830f8"
        `);
    await queryRunner.query(`
            ALTER TABLE "documents" DROP CONSTRAINT "FK_e300b5c2e3fefa9d6f8a3f25975"
        `);
    await queryRunner.query(`
            ALTER TABLE "documents" DROP CONSTRAINT "FK_3bf44c640a449515b3dff330786"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "approvalStatus"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."vehicles_approvalstatus_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "year"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "model"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "brand"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "colourHex"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "colourName"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "available"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "plateNumber"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "reviewComment"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP COLUMN "reviewerId"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD "title" character varying(255) NOT NULL
        `);
    await queryRunner.query(`
            DROP TABLE "company-data"
        `);
    await queryRunner.query(`
            DROP TABLE "agent-profiles"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."agent-profiles_approvalstatus_enum"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."agent-profiles_type_enum"
        `);
    await queryRunner.query(`
            DROP TABLE "documents"
        `);
  }
}
