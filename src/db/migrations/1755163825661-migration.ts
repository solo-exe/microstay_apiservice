import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1755163825661 implements MigrationInterface {
  name = 'Migration1755163825661';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "images" DROP CONSTRAINT "FK_1bf81a06e7304646645aa241b4e"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."listings_priceperiod_enum"
            RENAME TO "listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."listings_priceperiod_enum" AS ENUM('HOUR', 'DAY', 'NIGHT', 'WEEK', 'MONTH', 'YEAR')
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "pricePeriod" TYPE "public"."listings_priceperiod_enum" USING "pricePeriod"::"text"::"public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            CREATE TABLE "event-types" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "name" character varying(100) NOT NULL,
                "slug" character varying(100) NOT NULL,
                CONSTRAINT "UQ_caabe279c2bbb09d48fd47b3b6e" UNIQUE ("slug"),
                CONSTRAINT "PK_f412d5aea3e245b9b442f82736d" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "events" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "title" character varying(255) NOT NULL,
                "description" text,
                "cancellationFee" numeric(19, 2),
                "securityDeposit" numeric(19, 2) NOT NULL DEFAULT '0',
                "address" character varying(255) NOT NULL,
                "formattedAddress" character varying(255),
                "city" character varying(100),
                "state" character varying(100),
                "latitude" numeric(10, 8),
                "longitude" numeric(11, 8),
                "price" numeric(19, 2) NOT NULL,
                "pricePeriod" "public"."listings_priceperiod_enum" NOT NULL,
                "maxAvailableUnits" integer NOT NULL DEFAULT '1',
                "currentAvailableUnits" integer NOT NULL DEFAULT '1',
                "typeId" integer,
                "averageRating" numeric(3, 2) NOT NULL DEFAULT '0',
                CONSTRAINT "PK_40731c7151fe4be3116e45ddf73" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "vehicles" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "hostId" integer NOT NULL,
                "title" character varying(255) NOT NULL,
                "description" text,
                "cancellationFee" numeric(19, 2),
                "securityDeposit" numeric(19, 2) NOT NULL DEFAULT '0',
                "city" character varying(100),
                "state" character varying(100),
                "price" numeric(19, 2) NOT NULL,
                "pricePeriod" "public"."listings_priceperiod_enum" NOT NULL,
                "maxAvailableUnits" integer NOT NULL DEFAULT '1',
                "currentAvailableUnits" integer NOT NULL DEFAULT '1',
                "typeId" integer,
                "averageRating" numeric(3, 2) NOT NULL DEFAULT '0',
                CONSTRAINT "PK_18d8646b59304dce4af3a9e35b6" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "vehicle-types" (
                "id" SERIAL NOT NULL,
                "deleted" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP DEFAULT now(),
                "deletedAt" TIMESTAMP,
                "name" character varying(100) NOT NULL,
                "slug" character varying(100) NOT NULL,
                CONSTRAINT "UQ_901e4dca3a66e3c5c3ea0313b8e" UNIQUE ("slug"),
                CONSTRAINT "PK_c84d619b5355c2c72a4235429d3" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "event-amenities" (
                "eventId" integer NOT NULL,
                "amenityId" integer NOT NULL,
                CONSTRAINT "PK_3e79d33159cbc464aee5d86b1bc" PRIMARY KEY ("eventId", "amenityId")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_c580fa0734448e8f8bf9adda36" ON "event-amenities" ("eventId")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_1797df73b3f00b9efbf06db773" ON "event-amenities" ("amenityId")
        `);
    await queryRunner.query(`
            CREATE TABLE "vehicle-amenities" (
                "vehicleId" integer NOT NULL,
                "amenityId" integer NOT NULL,
                CONSTRAINT "PK_959c380a5145977623354b8ef09" PRIMARY KEY ("vehicleId", "amenityId")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_5f0f822ca562dd3ca6527b8023" ON "vehicle-amenities" ("vehicleId")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_1818966315da0d00fa4b2d1fe2" ON "vehicle-amenities" ("amenityId")
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" RENAME COLUMN "listingUnits" TO "units"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" RENAME COLUMN "purchaseUnits" TO "periodUnits"
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ADD "eventId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ADD "vehicleId" integer
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."bookings_type_enum" AS ENUM('event', 'listing', 'vehicle')
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "type" "public"."bookings_type_enum" NOT NULL DEFAULT 'listing'
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "eventId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "vehicleId" integer
        `);

    await queryRunner.query(`
            CREATE SEQUENCE IF NOT EXISTS "images_id_seq" OWNED BY "images"."id"
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "id"
            SET DEFAULT nextval('"images_id_seq"')
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "id" DROP DEFAULT
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."listing-images_type_enum"
            RENAME TO "listing-images_type_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."images_type_enum" AS ENUM('listing', 'event', 'vehicle')
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type" DROP DEFAULT
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type" TYPE "public"."images_type_enum" USING "type"::"text"::"public"."images_type_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type"
            SET DEFAULT 'listing'
        `);
    await queryRunner.query(`
            DROP TYPE "public"."listing-images_type_enum_old"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_e763ea743df0d8799bc4f957832"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_b65e31b9f35ffe9dc5bb039dc2a"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "listingId" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "hostId" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."bookings_purchaseperiod_enum"
            RENAME TO "bookings_purchaseperiod_enum_old"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "purchasePeriod" TYPE "public"."listings_priceperiod_enum" USING "purchasePeriod"::"text"::"public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."bookings_purchaseperiod_enum_old"
        `);
    await queryRunner.query(`
            ALTER TABLE "events"
            ADD CONSTRAINT "FK_00ca712139fc6a8bb83c3dc61ff" FOREIGN KEY ("typeId") REFERENCES "event-types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ADD CONSTRAINT "FK_92fd745f3f8bbac726982d9deac" FOREIGN KEY ("listingId") REFERENCES "listings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ADD CONSTRAINT "FK_6a583d8235697646ab49f93fd54" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ADD CONSTRAINT "FK_f8239c66e6363f66f00eb581265" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_e763ea743df0d8799bc4f957832" FOREIGN KEY ("listingId") REFERENCES "listings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_f95d476ef16fad91a50544b60c3" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_30909e71d6dd969e95d995258f1" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_b65e31b9f35ffe9dc5bb039dc2a" FOREIGN KEY ("hostId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD CONSTRAINT "FK_13adfa3269262d4766e1ed845c7" FOREIGN KEY ("hostId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles"
            ADD CONSTRAINT "FK_44021c21f7a15b8d4cfee064d5c" FOREIGN KEY ("typeId") REFERENCES "vehicle-types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "event-amenities"
            ADD CONSTRAINT "FK_c580fa0734448e8f8bf9adda36a" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "event-amenities"
            ADD CONSTRAINT "FK_1797df73b3f00b9efbf06db7734" FOREIGN KEY ("amenityId") REFERENCES "amenities"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicle-amenities"
            ADD CONSTRAINT "FK_5f0f822ca562dd3ca6527b8023d" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicle-amenities"
            ADD CONSTRAINT "FK_1818966315da0d00fa4b2d1fe20" FOREIGN KEY ("amenityId") REFERENCES "amenities"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "vehicle-amenities" DROP CONSTRAINT "FK_1818966315da0d00fa4b2d1fe20"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicle-amenities" DROP CONSTRAINT "FK_5f0f822ca562dd3ca6527b8023d"
        `);
    await queryRunner.query(`
            ALTER TABLE "event-amenities" DROP CONSTRAINT "FK_1797df73b3f00b9efbf06db7734"
        `);
    await queryRunner.query(`
            ALTER TABLE "event-amenities" DROP CONSTRAINT "FK_c580fa0734448e8f8bf9adda36a"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP CONSTRAINT "FK_44021c21f7a15b8d4cfee064d5c"
        `);
    await queryRunner.query(`
            ALTER TABLE "vehicles" DROP CONSTRAINT "FK_13adfa3269262d4766e1ed845c7"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_b65e31b9f35ffe9dc5bb039dc2a"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_30909e71d6dd969e95d995258f1"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_f95d476ef16fad91a50544b60c3"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_e763ea743df0d8799bc4f957832"
        `);
    await queryRunner.query(`
            ALTER TABLE "images" DROP CONSTRAINT "FK_f8239c66e6363f66f00eb581265"
        `);
    await queryRunner.query(`
            ALTER TABLE "images" DROP CONSTRAINT "FK_6a583d8235697646ab49f93fd54"
        `);
    await queryRunner.query(`
            ALTER TABLE "images" DROP CONSTRAINT "FK_92fd745f3f8bbac726982d9deac"
        `);
    await queryRunner.query(`
            ALTER TABLE "events" DROP CONSTRAINT "FK_00ca712139fc6a8bb83c3dc61ff"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."bookings_purchaseperiod_enum_old" AS ENUM('MONTH', 'NIGHT', 'YEAR', 'HOUR', 'WEEK')
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "purchasePeriod" TYPE "public"."bookings_purchaseperiod_enum_old" USING "purchasePeriod"::"text"::"public"."bookings_purchaseperiod_enum_old"
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."listings_priceperiod_enum_old" AS ENUM('MONTH', 'NIGHT', 'YEAR', 'HOUR', 'WEEK')
        `);
    await queryRunner.query(`
            ALTER TABLE "listings"
            ALTER COLUMN "pricePeriod" TYPE "public"."listings_priceperiod_enum_old" USING "pricePeriod"::"text"::"public"."listings_priceperiod_enum_old"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."bookings_purchaseperiod_enum_old"
            RENAME TO "bookings_purchaseperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."listings_priceperiod_enum_old"
            RENAME TO "listings_priceperiod_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "hostId"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ALTER COLUMN "listingId"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_b65e31b9f35ffe9dc5bb039dc2a" FOREIGN KEY ("hostId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_e763ea743df0d8799bc4f957832" FOREIGN KEY ("listingId") REFERENCES "listings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."listing-images_type_enum_old" AS ENUM('listing', 'event', 'vehicle')
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type" DROP DEFAULT
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type" TYPE "public"."listing-images_type_enum_old" USING "type"::"text"::"public"."listing-images_type_enum_old"
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "type"
            SET DEFAULT 'listing'
        `);
    await queryRunner.query(`
            DROP TYPE "public"."images_type_enum"
        `);
    await queryRunner.query(`
            ALTER TYPE "public"."listing-images_type_enum_old"
            RENAME TO "listing-images_type_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "id"
            SET DEFAULT nextval('"listing-images_id_seq"')
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ALTER COLUMN "id" DROP DEFAULT
        `);
    await queryRunner.query(`
            DROP SEQUENCE "images_id_seq"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" RENAME COLUMN "units" TO "listingUnits"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" RENAME COLUMN "periodUnits" TO "purchaseUnits"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "vehicleId"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "eventId"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "type"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."bookings_type_enum"
        `);
    await queryRunner.query(`
            ALTER TABLE "images" DROP COLUMN "vehicleId"
        `);
    await queryRunner.query(`
            ALTER TABLE "images" DROP COLUMN "eventId"
        `);

    await queryRunner.query(`
            DROP INDEX "public"."IDX_1818966315da0d00fa4b2d1fe2"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_5f0f822ca562dd3ca6527b8023"
        `);
    await queryRunner.query(`
            DROP TABLE "vehicle-amenities"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_1797df73b3f00b9efbf06db773"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_c580fa0734448e8f8bf9adda36"
        `);
    await queryRunner.query(`
            DROP TABLE "event-amenities"
        `);
    await queryRunner.query(`
            DROP TABLE "vehicle-types"
        `);
    await queryRunner.query(`
            DROP TABLE "vehicles"
        `);
    await queryRunner.query(`
            DROP TABLE "events"
        `);
    await queryRunner.query(`
            DROP TABLE "event-types"
        `);
    await queryRunner.query(`
            ALTER TABLE "images"
            ADD CONSTRAINT "FK_1bf81a06e7304646645aa241b4e" FOREIGN KEY ("listingId") REFERENCES "listings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }
}
