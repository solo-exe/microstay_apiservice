import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../db/entities/user.entity';
import { AuthProviderEntity } from '../db/entities/auth-provider.entity';
import { UserRepository } from 'src/db/repositories/user.repository';
import { AuthProviderRepository } from 'src/db/repositories/auth-provider.repository';

@Module({
  controllers: [UserController],
  providers: [UserService, UserRepository, AuthProviderRepository],
  imports: [TypeOrmModule.forFeature([UserEntity, AuthProviderEntity])],
  exports: [UserService],
})
export class UserModule {}
