import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

export const ALLOW_EXPIRED_PASSWORD = 'allowExpiredPassword';

/** The few routes a user with an expired password may still call. */
export const AllowExpiredPassword = () =>
  SetMetadata(ALLOW_EXPIRED_PASSWORD, true);

export const PASSWORD_EXPIRED = 'PASSWORD_EXPIRED';

/**
 * A token issued while the password was expired carries `passwordExpired`.
 * Everything except change-password, profile and logout is refused until the
 * password is changed, whatever the client chooses to show.
 */
@Injectable()
export class PasswordExpiryGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets))
      return true;

    const { user } = context
      .switchToHttp()
      .getRequest<{ user?: { passwordExpired?: boolean } }>();
    if (!user?.passwordExpired) return true;
    if (
      this.reflector.getAllAndOverride<boolean>(ALLOW_EXPIRED_PASSWORD, targets)
    )
      return true;

    throw new ForbiddenException({
      statusCode: 403,
      code: PASSWORD_EXPIRED,
      message: 'Your password has expired. Change it to continue.',
    });
  }
}
