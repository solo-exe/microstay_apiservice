import { Exclude } from 'class-transformer';
import { Column, CreateDateColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export abstract class BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Exclude()
  @Column({ name: 'deleted', type: 'boolean', default: false, nullable: false })
  deleted: boolean;

  @CreateDateColumn({ name: 'createdAt', type: 'timestamp' })
  createdAt: Date;

  @Exclude()
  @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp', nullable: true })
  updatedAt: Date;

  @Exclude()
  @Column({
    name: 'deletedAt',
    default: null,
    type: 'timestamp',
    nullable: true,
  })
  deletedAt?: Date;
}
