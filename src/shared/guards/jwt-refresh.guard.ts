// src/auth/guards/jwt-refresh.guard.ts
import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtRefreshGuard extends AuthGuard('jwt-refresh') {
  // AuthGuard('jwt-refresh') automatically uses the JwtRefreshStrategy.
  // JwtRefreshStrategy is configured to extract the token and call its validate method.

  // You can override handleRequest similar to JwtAuthGuard if needed for custom error handling.
  handleRequest(err, user, info) {
    if (err || !user) {
      if (info && info.name === 'TokenExpiredError') {
        throw new ForbiddenException('Refresh token has expired');
      }
      if (info && info.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Invalid refresh token');
      }
      // The JwtRefreshStrategy's validate method might also throw its own UnauthorizedExceptions
      // for cases like token not matching stored hash, or user not found.
      throw err || new ForbiddenException('Invalid or expired refresh token');
    }
    return user; // This becomes request.user
  }
}
