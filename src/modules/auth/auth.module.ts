import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { AuthAuditService } from './services/auth-audit.service';
import { PasswordPolicyService } from './services/password-policy.service';
import { RefreshTokenService } from './services/refresh-token.service';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('jwt.secret'),
        signOptions: {
          // @nestjs/jwt forwards this through to jsonwebtoken whose type is a
          // narrow string union; we accept any duration string from config.
          expiresIn: (config.get<string>('jwt.accessExpiresIn') ||
            '15m') as any,
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    RefreshTokenService,
    AuthAuditService,
    PasswordPolicyService,
  ],
  exports: [
    AuthService,
    JwtModule,
    RefreshTokenService,
    AuthAuditService,
    PasswordPolicyService,
  ],
})
export class AuthModule {}
