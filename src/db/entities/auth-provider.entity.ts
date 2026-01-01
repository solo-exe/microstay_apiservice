import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { UserEntity } from './user.entity';
import { ProviderType } from '../../user/types';
import { BaseEntity } from './base';

@Entity('auth-providers')
@Index(['type', 'providerId'], { unique: true })
export class AuthProviderEntity extends BaseEntity {
  @Column({ type: 'enum', enum: ProviderType })
  type: ProviderType;

  @Column({ type: 'varchar', length: 255 })
  providerId: string; // ID from Google, Facebook, etc.

  @ManyToOne(() => UserEntity, (user) => user.authProviders, {
    onDelete: 'CASCADE',
  })
  user: UserEntity;

  // @Column({ type: 'text', nullable: true })
  // accessToken?: string;

  // @Column({ type: 'text', nullable: true })
  // refreshToken?: string; // OAuth provider's refresh token, not our app's
}
