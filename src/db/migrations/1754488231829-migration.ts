import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1754488231829 implements MigrationInterface {
  name = 'Migration1754488231829';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX "public"."IDX_1e3d0240b49c40521aaeb95329"
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_1e3d0240b49c40521aaeb95329" ON "users" ("phoneNumber")
        `);
  }
}
