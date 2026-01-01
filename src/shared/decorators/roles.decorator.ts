import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse } from '@nestjs/swagger';
import { UserType } from 'src/user/types';
import { UserTypeGuard } from '../guards/roles.guard';
import { JwtAuthGuard } from '../guards/jwt.auth.guard';

export const USER_TYPE_KEY = 'userType';

export function AllowedUserTypes(...userTypes: UserType[]) {
  return applyDecorators(
    SetMetadata(USER_TYPE_KEY, userTypes),
    UseGuards(JwtAuthGuard, UserTypeGuard),
    ApiBearerAuth(),
    ApiForbiddenResponse({
      description: 'Forbidden. Insufficient role privileges.',
    }),
  );
}
