import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1749467615293 implements MigrationInterface {
  name = 'Migration1749467615293';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TYPE "public"."auth-providers_type_enum" AS ENUM('google')
        `);
    await queryRunner.query(`
            CREATE TABLE "auth-providers" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "type" "public"."auth-providers_type_enum" NOT NULL,
                "providerId" character varying(255) NOT NULL,
                "userId" integer,
                CONSTRAINT "PK_56e8c68ed6e2e01d290d9b464f9" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_a8988fbf08bd29998ccd94fac2" ON "auth-providers" ("type", "providerId")
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."users_type_enum" AS ENUM('buyer', 'seller', 'admin')
        `);
    await queryRunner.query(`
            CREATE TABLE "users" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "email" character varying(255) NOT NULL,
                "password" character varying(255),
                "firstName" character varying(100),
                "lastName" character varying(100),
                "type" "public"."users_type_enum" NOT NULL DEFAULT 'buyer',
                "active" boolean NOT NULL DEFAULT true,
                "currentHashedRefreshToken" character varying,
                "emailVerified" boolean NOT NULL DEFAULT false,
                "phoneVerified" boolean NOT NULL DEFAULT false,
                "timezone" character varying NOT NULL DEFAULT 'Africa/Lagos',
                "phoneNumber" character varying(13),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_1e3d0240b49c40521aaeb95329" ON "users" ("phoneNumber")
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."devices_devicetype_enum" AS ENUM('browser', 'android', 'ios')
        `);
    await queryRunner.query(`
            CREATE TABLE "devices" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "deviceToken" text,
                "deviceType" "public"."devices_devicetype_enum",
                "notificationToken" text,
                "lastSeen" TIMESTAMP NOT NULL DEFAULT now(),
                "deviceData" json,
                "description" character varying,
                "userId" integer NOT NULL,
                CONSTRAINT "PK_b1514758245c12daf43486dd1f0" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."otp_type_enum" AS ENUM(
                'onboard-email',
                'onboard-phone',
                'reset-password'
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "otp" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "otp" character varying NOT NULL,
                "phoneNumber" character varying,
                "email" character varying,
                "usedAt" TIMESTAMP,
                "expiresAt" TIMESTAMP NOT NULL DEFAULT now(),
                "type" "public"."otp_type_enum",
                "userId" integer,
                CONSTRAINT "PK_32556d9d7b22031d7d0e1fd6723" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."audit-logs_usertype_enum" AS ENUM('buyer', 'seller', 'admin')
        `);
    await queryRunner.query(`
            CREATE TABLE "audit-logs" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "action" character varying NOT NULL,
                "description" character varying,
                "userId" integer,
                "userType" "public"."audit-logs_usertype_enum",
                "metadata" jsonb,
                "method" character varying NOT NULL,
                "path" character varying NOT NULL,
                "error" boolean NOT NULL DEFAULT false,
                "statusCode" integer NOT NULL,
                "ipAddress" character varying,
                "requestPayload" jsonb,
                CONSTRAINT "PK_04aec56387683ba0551d04686d8" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "auth-providers"
            ADD CONSTRAINT "FK_0a76fe5cd2d010b39380379e699" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "devices"
            ADD CONSTRAINT "FK_e8a5d59f0ac3040395f159507c6" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "otp"
            ADD CONSTRAINT "FK_db724db1bc3d94ad5ba38518433" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "otp" DROP CONSTRAINT "FK_db724db1bc3d94ad5ba38518433"
        `);
    await queryRunner.query(`
            ALTER TABLE "devices" DROP CONSTRAINT "FK_e8a5d59f0ac3040395f159507c6"
        `);
    await queryRunner.query(`
            ALTER TABLE "auth-providers" DROP CONSTRAINT "FK_0a76fe5cd2d010b39380379e699"
        `);
    await queryRunner.query(`
            DROP TABLE "audit-logs"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."audit-logs_usertype_enum"
        `);
    await queryRunner.query(`
            DROP TABLE "otp"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."otp_type_enum"
        `);
    await queryRunner.query(`
            DROP TABLE "devices"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."devices_devicetype_enum"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_1e3d0240b49c40521aaeb95329"
        `);
    await queryRunner.query(`
            DROP TABLE "users"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."users_type_enum"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_a8988fbf08bd29998ccd94fac2"
        `);
    await queryRunner.query(`
            DROP TABLE "auth-providers"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."auth-providers_type_enum"
        `);
  }
}
