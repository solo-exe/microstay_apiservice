import { Module, forwardRef } from '@nestjs/common';
// import { AuthService } from './auth.service';
// import { AuthController } from './auth.controller';

import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';
import { AuthService } from './auth.service';
import { UserModule } from 'src/user/user.module';
import { GoogleStrategy } from './strategies/google.stategy';
import { AuthController } from './auth.controller';
import { EmailModule } from 'src/email/email.module';
import { DeviceModule } from 'src/device/device.module';
import { UserRepository } from 'src/db/repositories/user.repository';
import { OTPRepository } from 'src/db/repositories/otp.repository';
import { AgentProfileRepository } from 'src/db/repositories/agent-profile.repository';
import { CompanyDataRepository } from 'src/db/repositories/company-data.repository';
import { BookingModule } from 'src/booking/booking.module';
import { BookingRepository } from 'src/db/repositories/booking.repository';

@Module({
  imports: [
    forwardRef(() => UserModule),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.registerAsync({
      // Async configuration for JWT
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_ACCESS_SECRET'),
        signOptions: {
          expiresIn: '1h',
        },
      }),
      inject: [ConfigService],
    }),
    ConfigModule, // Ensure ConfigModule is available
    EmailModule,
    DeviceModule,
    BookingModule,
  ],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    GoogleStrategy,
    JwtRefreshStrategy,
    UserRepository,
    OTPRepository,
    AgentProfileRepository,
    CompanyDataRepository,
    BookingRepository,
  ],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
