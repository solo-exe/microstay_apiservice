import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';

import { UserEntity } from './user.entity';
import { BaseEntity } from './base';
import { config as appConfig } from 'src/config/app.config';

const config = appConfig();

export enum BlobStorageProvider {
  aws = 'AWS',
  cloudinary = 'CLOUDINARY',
}

@Entity('uploads')
export class UploadEntity extends BaseEntity {
  @Column({
    type: 'enum',
    enum: BlobStorageProvider,
    default: BlobStorageProvider.cloudinary,
  })
  type: BlobStorageProvider;

  @Column({ name: 'key', type: 'text', nullable: true })
  key: string;

  @Column({ name: 'userId', type: 'integer', nullable: true })
  userId?: number;
  @ManyToOne(() => UserEntity, (user: any) => user.otp, {
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'userId' })
  user?: UserEntity;

  @Column({ name: 'url', type: 'text', nullable: false })
  url: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  version: string;

  @Column({
    name: 'expires_at',
    type: 'timestamp',
    nullable: true,
    default: () => `CURRENT_TIMESTAMP + INTERVAL '${config.resourceUrlLimit ?? 60} seconds'`,
  })
  expiresAt: Date;
}
