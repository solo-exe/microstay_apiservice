import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1749676333723 implements MigrationInterface {
  name = 'Migration1749676333723';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "listing-images" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "imageUrl" character varying(255) NOT NULL,
                "isVisible" boolean NOT NULL DEFAULT true,
                "listingId" integer,
                CONSTRAINT "PK_e9fd84c0e197729e756c187fc82" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "amenities" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "name" character varying(100) NOT NULL,
                "slug" character varying(100) NOT NULL,
                CONSTRAINT "UQ_354812ca699d4ef13f87119f895" UNIQUE ("slug"),
                CONSTRAINT "PK_c0777308847b3556086f2fb233e" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "listing-types" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "name" character varying(100) NOT NULL,
                "slug" character varying(100) NOT NULL,
                CONSTRAINT "UQ_064c92c10f3c2e69c00531fd798" UNIQUE ("slug"),
                CONSTRAINT "PK_ccc85b662d78ca6dd3348273c2b" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."listings_priceperiod_enum" AS ENUM('MONTH', 'NIGHT', 'YEAR')
        `);
    await queryRunner.query(`
            CREATE TABLE "listings" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "hostId" integer NOT NULL,
                "stayDurationType" character varying NOT NULL,
                "cancellationFee" numeric(19, 2),
                "inspectionFee" numeric(19, 2),
                "securityDeposit" numeric(19, 2) NOT NULL DEFAULT '0',
                "bedroomCount" integer,
                "bathroomCount" integer,
                "description" text,
                "address" character varying(255) NOT NULL,
                "formattedAddress" character varying(255) NOT NULL,
                "city" character varying(100) NOT NULL,
                "state" character varying(100) NOT NULL,
                "latitude" numeric(10, 8),
                "longitude" numeric(11, 8),
                "price" numeric(19, 2) NOT NULL,
                "pricePeriod" "public"."listings_priceperiod_enum" NOT NULL,
                "occupied" boolean NOT NULL DEFAULT false,
                "typeId" integer,
                CONSTRAINT "PK_520ecac6c99ec90bcf5a603cdcb" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "bookings" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "listingId" integer NOT NULL,
                "hostId" integer NOT NULL,
                "buyerId" integer NOT NULL,
                "amountPaid" numeric(19, 2),
                "checkInDate" TIMESTAMP NOT NULL,
                "checkOutDate" TIMESTAMP NOT NULL,
                CONSTRAINT "PK_bee6805982cc1e248e94ce94957" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "ratings" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "stars" integer,
                "buyerId" integer NOT NULL,
                "listingid" integer,
                "bookingId" integer,
                "hostId" integer,
                CONSTRAINT "REL_fbd7dd638242c68344de832f6c" UNIQUE ("bookingId"),
                CONSTRAINT "REL_dbaedef8ac291e2e793bd37e5f" UNIQUE ("hostId"),
                CONSTRAINT "PK_0f31425b073219379545ad68ed9" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "definitions" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "codeDescription" character varying NOT NULL,
                "baseCode" character varying NOT NULL,
                "refCode" character varying,
                "additionalCode" character varying,
                "linkId" character varying,
                "url" character varying,
                CONSTRAINT "PK_7150abc574293b2a1063b0ed7bb" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "listing-amenities" (
                "listingId" integer NOT NULL,
                "amenityId" integer NOT NULL,
                CONSTRAINT "PK_9e4949d780937c2ec6a57e2d74b" PRIMARY KEY ("listingId", "amenityId")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_422dcb9318dbbb3133e6be43a2" ON "listing-amenities" ("listingId")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ba547ca4b3663f6616fd5b78c6" ON "listing-amenities" ("amenityId")
        `);
    await queryRunner.query(`
            ALTER TABLE "listing-images"
            ADD CONSTRAINT "FK_1bf81a06e7304646645aa241b4e" FOREIGN KEY ("listingId") REFERENCES "listings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ADD CONSTRAINT "FK_ab2afb8952e409dde254fd682ba" FOREIGN KEY ("hostId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ADD CONSTRAINT "FK_c3c53b8340c7ae00d493806d6f0" FOREIGN KEY ("typeId") REFERENCES "listing-types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_e763ea743df0d8799bc4f957832" FOREIGN KEY ("listingId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_b65e31b9f35ffe9dc5bb039dc2a" FOREIGN KEY ("hostId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_a6ac40623e7edb8726952cbde4b" FOREIGN KEY ("buyerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_779585ed3f5006c3067fe36d039" FOREIGN KEY ("buyerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_a96a44d97b9ceff1abf31520b87" FOREIGN KEY ("listingid") REFERENCES "listings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_fbd7dd638242c68344de832f6cc" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings"
            ADD CONSTRAINT "FK_dbaedef8ac291e2e793bd37e5f7" FOREIGN KEY ("hostId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "listing-amenities"
            ADD CONSTRAINT "FK_422dcb9318dbbb3133e6be43a2b" FOREIGN KEY ("listingId") REFERENCES "listings"("id") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "listing-amenities"
            ADD CONSTRAINT "FK_ba547ca4b3663f6616fd5b78c68" FOREIGN KEY ("amenityId") REFERENCES "amenities"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "listing-amenities" DROP CONSTRAINT "FK_ba547ca4b3663f6616fd5b78c68"
        `);
    await queryRunner.query(`
            ALTER TABLE "listing-amenities" DROP CONSTRAINT "FK_422dcb9318dbbb3133e6be43a2b"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_dbaedef8ac291e2e793bd37e5f7"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_fbd7dd638242c68344de832f6cc"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_a96a44d97b9ceff1abf31520b87"
        `);
    await queryRunner.query(`
            ALTER TABLE "ratings" DROP CONSTRAINT "FK_779585ed3f5006c3067fe36d039"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_a6ac40623e7edb8726952cbde4b"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_b65e31b9f35ffe9dc5bb039dc2a"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_e763ea743df0d8799bc4f957832"
        `);
    await queryRunner.query(`
            ALTER TABLE "listings" DROP CONSTRAINT "FK_c3c53b8340c7ae00d493806d6f0"
        `);
    await queryRunner.query(`
            ALTER TABLE "listings" DROP CONSTRAINT "FK_ab2afb8952e409dde254fd682ba"
        `);
    await queryRunner.query(`
            ALTER TABLE "listing-images" DROP CONSTRAINT "FK_1bf81a06e7304646645aa241b4e"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ba547ca4b3663f6616fd5b78c6"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_422dcb9318dbbb3133e6be43a2"
        `);
    await queryRunner.query(`
            DROP TABLE "listing-amenities"
        `);
    await queryRunner.query(`
            DROP TABLE "definitions"
        `);
    await queryRunner.query(`
            DROP TABLE "ratings"
        `);
    await queryRunner.query(`
            DROP TABLE "bookings"
        `);
    await queryRunner.query(`
            DROP TABLE "listings"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            DROP TABLE "listing-types"
        `);
    await queryRunner.query(`
            DROP TABLE "amenities"
        `);
    await queryRunner.query(`
            DROP TABLE "listing-images"
        `);
  }
}
