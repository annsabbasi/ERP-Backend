import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
import { PermissionResolverService } from '../permissions/permission-resolver.service';
import {
  AUTHZ_STALE,
  SESSION_ENDED,
  type AccessTokenPayload,
} from './auth-tokens.types';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly permissions: PermissionResolverService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('jwt.secret'),
    });
  }

  async validate(payload: AccessTokenPayload) {
    // Reject refresh tokens or anything without the access type marker.
    if (payload?.type && payload.type !== 'access') {
      throw new UnauthorizedException('Wrong token type');
    }

    // One primary-key read per request. It is what lets a deactivation, a lock
    // or a password change end a session now rather than when the token expires.
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        authzVersion: true,
        isActive: true,
        deletedAt: true,
        lockedUntil: true,
      },
    });
    if (
      !user ||
      !user.isActive ||
      user.deletedAt ||
      (user.lockedUntil && user.lockedUntil.getTime() > Date.now())
    ) {
      throw new UnauthorizedException({
        statusCode: 401,
        code: SESSION_ENDED,
        message: 'Your session has ended. Please sign in again.',
      });
    }
    if (user.authzVersion !== payload.av) {
      throw new UnauthorizedException({
        statusCode: 401,
        code: AUTHZ_STALE,
        message: 'Your access has changed. Refreshing your session.',
      });
    }

    return {
      sub: payload.sub,
      email: payload.email,
      companyId: payload.companyId,
      isSuperAdmin: payload.isSuperAdmin,
      roleType: payload.roleType,
      departmentId: payload.departmentId,
      branchId: payload.branchId ?? null,
      permissions: await this.permissions.encodedFor(
        payload.sub,
        user.authzVersion,
      ),
      enabledModuleSlugs: payload.enabledModuleSlugs ?? [],
      passwordExpired: payload.passwordExpired === true,
    };
  }
}
