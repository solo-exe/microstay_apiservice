import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserType } from 'src/user/types';
import { UserEntity } from 'src/db/entities/user.entity';
import { USER_TYPE_KEY } from '../decorators/roles.decorator';

@Injectable()
export class UserTypeGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserType[]>(USER_TYPE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // No roles specified, access is allowed
    }
    const { user } = context.switchToHttp().getRequest<{ user?: UserEntity }>();
    return !!user && user.type && requiredRoles.some((role) => user.type === role);
  }
}
