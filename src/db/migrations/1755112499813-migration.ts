import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1755112499813 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "listing-images" RENAME TO "images"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "images" RENAME TO "listing-images"`);
  }
}
