import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { HttpException, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { instanceToPlain } from 'class-transformer';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  constructor(private readonly authService: AuthService) {
    super({
      usernameField: 'email',
      passwordField: 'password',
      passReqToCallback: true,
    });
  }

  async validate(req: Request, email: string, pass: string): Promise<any> {
    const user = await this.authService.validateUserByPassword(email.trim().toLowerCase(), pass);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // if (!user.emailVerified)
    //   throw new UnauthorizedException('Your email address has not been verified');

    if (!user.emailVerified) {
      throw new HttpException(
        {
          errorCode: 'AUTH_EMAIL_NOT_VERIFIED',
          message: 'Your email address has not been verified',
          statusCode: 412,
        },
        412,
      );
    }
    return instanceToPlain(user);
  }
}
