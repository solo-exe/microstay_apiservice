import { MigrationInterface, ObjectLiteral, QueryRunner } from 'typeorm';
import axios from 'axios';

import { DefinitionEntity } from '../entities/definition.entity';

export class Migration1754876964088 implements MigrationInterface {
  private readonly definitionCode = 'A1';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const entityManager = queryRunner.manager;

    let banks: ObjectLiteral[] = (
      await axios.get(`${process.env.PAYSTACK_BASE_URL}/bank`, {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          Accept: 'application/json',
        },
        responseType: 'json',
      })
    ).data.data;

    await entityManager.getRepository(DefinitionEntity).save({
      baseCode: '00',
      refCode: this.definitionCode,
      codeDescription: 'banks',
    });

    banks = banks.filter((bank) => bank.country === 'Nigeria');
    let init_count = 1;
    for (const bank of banks) {
      await entityManager.getRepository(DefinitionEntity).save({
        baseCode: this.definitionCode,
        codeDescription: bank.name,
        additionalCode: bank.code,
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
