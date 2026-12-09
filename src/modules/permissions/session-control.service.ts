import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type Db = PrismaService | Prisma.TransactionClient;

/**
 * Two ways a change to a user reaches sessions that are already open.
 *
 *   refreshAccess — permissions or modules changed. Open access tokens are
 *     refused on their next request; the client refreshes silently and gets a
 *     token with the current permissions.
 *   endSessions — password changed or reset, account deactivated or locked.
 *     Refresh tokens are revoked as well, so the refresh fails and the user is
 *     back at the sign-in screen.
 */
@Injectable()
export class SessionControlService {
  constructor(private readonly prisma: PrismaService) {}

  refreshAccess(where: Prisma.UserWhereInput, db: Db = this.prisma) {
    return db.user.updateMany({
      where,
      data: { authzVersion: { increment: 1 } },
    });
  }

  async endSessions(
    userId: string,
    opts: { keepRefreshTokenId?: string } = {},
    db: Db = this.prisma,
  ) {
    await db.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
        ...(opts.keepRefreshTokenId
          ? { id: { not: opts.keepRefreshTokenId } }
          : {}),
      },
      data: { revokedAt: new Date() },
    });
    await db.user.update({
      where: { id: userId },
      data: { authzVersion: { increment: 1 } },
    });
  }
}
