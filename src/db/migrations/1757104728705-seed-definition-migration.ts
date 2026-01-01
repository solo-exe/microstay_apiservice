import { MigrationInterface, QueryRunner } from 'typeorm';
import { DefinitionEntity } from '../entities/definition.entity';

export class Migration1757104728705 implements MigrationInterface {
  private readonly definitionCode = 'A2';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const entityManager = queryRunner.manager;
    const docTypes = [
      "Driver's License",
      'National Identity Card',
      'Passport',
      "Voter's Card",
      'Other',
    ];

    const existingBaseDef = await entityManager.getRepository(DefinitionEntity).findOne({
      where: {
        baseCode: '00',
        refCode: this.definitionCode,
      },
    });

    if (existingBaseDef) throw new Error(`${this.definitionCode} base definition already exists`);

    await entityManager.getRepository(DefinitionEntity).save({
      baseCode: '00',
      refCode: this.definitionCode,
      codeDescription: 'document-types',
    });

    let init_count = 1;
    for (const docType of docTypes) {
      await entityManager.getRepository(DefinitionEntity).save({
        baseCode: this.definitionCode,
        codeDescription: docType,
        refCode: String(init_count),
      });
      init_count += 1;
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM definitions WHERE "baseCode" = '00' and "refCode" = '${this.definitionCode}';`,
    );
    await queryRunner.query(`DELETE FROM definitions WHERE "baseCode" = '${this.definitionCode}';`);
  }
}
