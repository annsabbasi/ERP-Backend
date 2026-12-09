import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, UserRoleType } from '@prisma/client';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import {
  EXPIRY_STARTED_KEY,
  PasswordPolicyService,
  SECURITY_GROUP,
} from '../../auth/services/password-policy.service';
import { SessionControlService } from '../../permissions/session-control.service';
import { writeAuditEvent } from '../../audit/audit-writer';
import { ROLE_RANK } from '../../users/users.service';
import { SavePasswordPolicyDto } from './password-administration.dto';

export interface SecurityActor {
  sub: string;
  isSuperAdmin?: boolean;
  roleType?: string;
}

/**
 * Password Administration: the company's password policy and lockout, and
 * unlocking users. Only the keys the server enforces are accepted here.
 */
@Injectable()
export class PasswordAdministrationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordPolicyService,
    private readonly sessions: SessionControlService,
  ) {}

  async getPolicy(companyId: string) {
    const policy = await this.passwords.policyFor(companyId);
    return {
      passwordMinLength: policy.passwordMinLength,
      passwordRequireUppercase: policy.passwordRequireUppercase,
      passwordRequireNumber: policy.passwordRequireNumber,
      passwordRequireSymbol: policy.passwordRequireSymbol,
      passwordExpiryDays: policy.passwordExpiryDays,
      passwordHistoryCount: policy.passwordHistoryCount,
      maxFailedAttempts: policy.maxFailedAttempts,
      lockoutMinutes: policy.lockoutMinutes,
      expiryStartedAt: policy.expiryStartedAt,
    };
  }

  async savePolicy(
    companyId: string,
    actor: SecurityActor,
    dto: SavePasswordPolicyDto,
  ) {
    const before = await this.getPolicy(companyId);
    const values: Record<string, unknown> = { ...dto };

    // Expiry counts from the later of the last change and the day it was
    // switched on, so turning it on never expires anyone on the spot.
    const expiryOn =
      dto.passwordExpiryDays !== undefined
        ? dto.passwordExpiryDays > 0
        : before.passwordExpiryDays > 0;
    const switchedOn = expiryOn && before.passwordExpiryDays === 0;
    const switchedOff = !expiryOn && before.passwordExpiryDays > 0;
    if (switchedOn) values[EXPIRY_STARTED_KEY] = new Date().toISOString();

    const entries = Object.entries(values).filter(([, v]) => v !== undefined);
    await this.prisma.$transaction(async (tx) => {
      if (entries.length) {
        const now = new Date();
        const rows = entries.map(
          ([key, value]) =>
            Prisma.sql`(${randomUUID()}, ${companyId}, ${SECURITY_GROUP}, ${key}, ${JSON.stringify(value)}::jsonb, ${actor.sub}, ${now})`,
        );
        await tx.$executeRaw`
          INSERT INTO company_settings (id, "companyId", "group", "key", "value", "updatedById", "updatedAt")
          VALUES ${Prisma.join(rows)}
          ON CONFLICT ("companyId", "group", "key")
          DO UPDATE SET "value" = EXCLUDED."value", "updatedById" = EXCLUDED."updatedById", "updatedAt" = EXCLUDED."updatedAt"
        `;
      }
      if (switchedOff) {
        await tx.companySetting.deleteMany({
          where: { companyId, group: SECURITY_GROUP, key: EXPIRY_STARTED_KEY },
        });
      }
      // A token says whether its password had expired, so a change to expiry
      // has to reach sessions that are already open.
      if (
        dto.passwordExpiryDays !== undefined &&
        dto.passwordExpiryDays !== before.passwordExpiryDays
      ) {
        await this.sessions.refreshAccess({ companyId }, tx);
      }
      await writeAuditEvent(tx, {
        companyId,
        actorId: actor.sub,
        action: 'security.password_policy_saved',
        refType: 'settings',
        refId: SECURITY_GROUP,
        before,
        after: values,
      });
    });
    return this.getPolicy(companyId);
  }

  /** Locked-out users, so the window can list who needs unlocking. */
  lockedUsers(companyId: string) {
    return this.prisma.user.findMany({
      where: { companyId, deletedAt: null, lockedUntil: { gt: new Date() } },
      select: {
        id: true,
        name: true,
        email: true,
        lockedUntil: true,
        failedLoginAttempts: true,
      },
      orderBy: { lockedUntil: 'desc' },
    });
  }

  async unlock(companyId: string, actor: SecurityActor, userId: string) {
    const target = await this.prisma.user.findFirst({
      where: { id: userId, companyId, deletedAt: null },
      select: {
        id: true,
        roleType: true,
        isSuperAdmin: true,
        lockedUntil: true,
      },
    });
    if (!target) throw new NotFoundException('User not found in this company.');
    if (!actor.isSuperAdmin) {
      const own = ROLE_RANK[actor.roleType as UserRoleType] ?? 0;
      if (target.isSuperAdmin || ROLE_RANK[target.roleType] > own) {
        throw new ForbiddenException(
          'You cannot unlock a user whose role type is above your own.',
        );
      }
    }
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: userId },
        data: { lockedUntil: null, failedLoginAttempts: 0 },
        select: {
          id: true,
          name: true,
          email: true,
          lockedUntil: true,
          failedLoginAttempts: true,
        },
      });
      await writeAuditEvent(tx, {
        companyId,
        actorId: actor.sub,
        action: 'user.unlocked',
        refType: 'user',
        refId: userId,
        before: { lockedUntil: target.lockedUntil },
        after: { lockedUntil: null },
      });
      return updated;
    });
  }
}
