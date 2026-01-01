import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base';

@Entity({ name: 'definitions' })
export class DefinitionEntity extends BaseEntity {
  @Column({ name: 'codeDescription', type: 'varchar' })
  codeDescription: string;

  @Column({ name: 'baseCode', type: 'varchar', nullable: false })
  baseCode: string;

  @Column({ name: 'refCode', type: 'varchar', nullable: true })
  refCode: string;

  @Column({ name: 'additionalCode', type: 'varchar', nullable: true })
  additionalCode?: string;

  @Column({ name: 'linkId', type: 'varchar', nullable: true })
  linkId?: string;

  @Column({ name: 'url', type: 'varchar', nullable: true })
  url?: URL;
}
