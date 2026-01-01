// src/auth/guards/local-auth.guard.ts
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  // No custom logic needed here for basic functionality.
  // AuthGuard('local') automatically uses the LocalStrategy.
  // If LocalStrategy.validate() returns a user, request.user is populated.
  // If it throws an error or returns null/false, an UnauthorizedException is thrown by default.
}
