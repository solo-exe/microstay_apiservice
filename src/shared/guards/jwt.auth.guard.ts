// src/auth/guards/jwt-auth.guard.ts
import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // AuthGuard('jwt') automatically uses the JwtStrategy.
  // JwtStrategy is configured to extract the token from the Authorization header.
  // It verifies the token's signature and expiration.
  // If valid, JwtStrategy.validate() is called with the token payload.

  // You can override handleRequest to customize the error thrown or the user object returned.
  handleRequest(err, user, info) {
    if (err || !user) {
      if (info && info.name === 'TokenExpiredError') {
        throw new ForbiddenException('Token has expired');
      }
      if (info && info.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Invalid token');
      }
      throw err || new UnauthorizedException('User not authenticated');
    }
    return user;
  }
}
