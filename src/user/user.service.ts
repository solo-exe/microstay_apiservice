import { Injectable, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { ProviderType, UserType } from './types';
import { UserEntity } from '../db/entities/user.entity';
import { CreateUserDTO } from 'src/auth/auth.dto';
import { UserRepository } from 'src/db/repositories/user.repository';
import { AuthProviderRepository } from 'src/db/repositories/auth-provider.repository';
import { UpdateCustomerProfileDTO } from './dto/update-customer-profile.dto';
import { UpdateCustomerProfileResDTO } from './dto/update-customer-profile-reponse.dto';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly authProviderRepo: AuthProviderRepository,
  ) {}

  async findByEmail(email: string): Promise<UserEntity | null> {
    return await this.userRepo.findOne({
      where: {
        email,
        // emailVerified: true,
        deleted: false,
      },
      relations: ['authProviders'],
    });
  }

  async findById(id: number): Promise<UserEntity | null> {
    return this.userRepo.findOne({
      where: { id, deleted: false },
      relations: ['authProviders'],
    });
  }

  async findByProvider(providerType: ProviderType, providerId: string): Promise<UserEntity | null> {
    const authProvider = await this.authProviderRepo.findOne({
      where: { type: providerType, providerId, deleted: false },
      relations: ['user', 'user.authProviders'],
    });
    return authProvider?.user ?? null;
  }

  async create(createUserDto: CreateUserDTO, type: UserType = UserType.BUYER): Promise<UserEntity> {
    const { email, password, firstName, lastName } = createUserDto;
    const existingUser = await this.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const user = this.userRepo.create({
      email,
      password,
      firstName,
      lastName,
      type,
    });
    return this.userRepo.save(user);
  }

  async createOrUpdateFromProvider(
    providerType: ProviderType,
    providerId: string,
    email: string,
    firstName?: string,
    lastName?: string,
    photo?: string,
  ): Promise<UserEntity> {
    let user = await this.findByProvider(providerType, providerId);

    if (user) {
      if (firstName && user.firstName !== firstName) user.firstName = firstName;
      if (lastName && user.lastName !== lastName) user.lastName = lastName;
      if (email && user.email !== email) {
        const existingWithNewEmail = await this.findByEmail(email);
        if (existingWithNewEmail && existingWithNewEmail.id !== user.id) {
          throw new ConflictException('This email is already associated with another account.');
        }
        user.email = email;
      }
      if (photo) user.photo = photo;
      return this.userRepo.save(user);
    }

    user = await this.findByEmail(email);
    if (user) {
      const newAuthProvider = this.authProviderRepo.create({
        type: providerType,
        providerId,
        user,
      });
      await this.authProviderRepo.save(newAuthProvider);

      return (await this.findById(user.id)) as UserEntity;
    }

    const newUser = this.userRepo.create({
      email,
      firstName,
      lastName,
      type: UserType.BUYER,
      active: true,
    });
    const savedUser = await this.userRepo.save(newUser);

    const authProvider = this.authProviderRepo.create({
      type: providerType,
      providerId,
      user: savedUser,
    });
    await this.authProviderRepo.save(authProvider);

    return (await this.findById(savedUser.id)) as UserEntity;
  }

  async setCurrentRefreshToken(refreshToken: string, userId: number) {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.userRepo.update(userId, {
      currentHashedRefreshToken: hashedRefreshToken,
    });
  }

  async removeRefreshToken(userId: number) {
    return this.userRepo.update(userId, {
      currentHashedRefreshToken: null,
    });
  }

  async getUserIfRefreshTokenMatches(
    refreshToken: string,
    userId: number,
  ): Promise<UserEntity | undefined> {
    const user = await this.findById(userId);
    if (!user || !user.currentHashedRefreshToken) return undefined;

    const isRefreshTokenMatching = await bcrypt.compare(
      refreshToken,
      user.currentHashedRefreshToken,
    );

    if (isRefreshTokenMatching) {
      return user;
    }
    return undefined;
  }

  async updateUserProfile(user: UserEntity, body: UpdateCustomerProfileDTO) {
    user = { ...user, ...body };
    await this.userRepo.save(user);
    return new UpdateCustomerProfileResDTO(user);
  }
}
