import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserService } from 'src/user/user.service';
import { ITokenPayload } from '../auth.dto';
import { instanceToPlain } from 'class-transformer';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Or from body, or cookie
      secretOrKey: configService.get<string>('JWT_REFRESH_SECRET'),
      passReqToCallback: true, // Pass request object to validate method
    });
  }

  async validate(req: Request, payload: ITokenPayload): Promise<any> {
    const refreshToken = req.get('Authorization')?.replace('Bearer', '').trim();
    if (!refreshToken) throw new UnauthorizedException('Refresh token not found');

    const user = await this.usersService.getUserIfRefreshTokenMatches(refreshToken, payload.id);
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token or user not found.');
    }
    return { ...instanceToPlain(user), refreshToken };
  }
}
