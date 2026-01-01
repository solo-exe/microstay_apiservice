import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';
import { ProviderType } from 'src/user/types';
import { instanceToPlain } from 'class-transformer';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID'),
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET'),
      callbackURL: configService.get<string>('GOOGLE_CALLBACK_URL'), // e.g., http://localhost:3000/api/auth/google/redirect
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<any> {
    const { name, emails, photos, id: providerId } = profile;
    if (!emails || emails.length === 0) {
      return done(new UnauthorizedException('No email found from Google.'), false);
    }
    const email = emails[0].value;
    const firstName = name?.givenName;
    const lastName = name?.familyName;
    const picture = photos?.[0]?.value;

    try {
      const user = await this.authService.validateUserByProvider(
        ProviderType.GOOGLE,
        providerId as string,
        email as string,
        firstName as string,
        lastName as string,
        picture as string,
      );
      // providerId: string,
      // email: string,
      // firstName?: string,
      // lastName?: string,
      // photo?: string,
      done(null, instanceToPlain(user)); // attached this to request.user
    } catch (err) {
      done(err, false);
    }
  }
}
