import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixImagesSequence1755246047191 implements MigrationInterface {
  name = 'FixImagesSequence1755246047191';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if the sequence exists first
    const sequenceExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.sequences 
        WHERE sequence_name = 'images_id_seq' 
        AND sequence_schema = 'public'
      )
    `);

    if (sequenceExists[0].exists) {
      // Fix the images sequence to be synchronized with existing data
      await queryRunner.query(`
        SELECT setval('images_id_seq', COALESCE((SELECT MAX(id) FROM images), 0) + 1, false)
      `);
    } else {
      // If sequence doesn't exist, create it and set it properly
      await queryRunner.query(`
        CREATE SEQUENCE images_id_seq OWNED BY images.id
      `);
      await queryRunner.query(`
        SELECT setval('images_id_seq', COALESCE((SELECT MAX(id) FROM images), 0) + 1, false)
      `);
      await queryRunner.query(`
        ALTER TABLE images ALTER COLUMN id SET DEFAULT nextval('images_id_seq')
      `);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {
    // No down migration needed for sequence fix
    // The sequence will continue to work correctly even if we don't revert it
  }
}
