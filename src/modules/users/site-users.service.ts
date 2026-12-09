import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, UserRoleType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PasswordPolicyService } from '../auth/services/password-policy.service';
import { SessionControlService } from '../permissions/session-control.service';
import { writeAuditEvent } from '../audit/audit-writer';
import { CreateSiteUserDto, UpdateSiteUserDto } from './dto/site-user.dto';

const SITE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  lockedUntil: true,
  lastLoginAt: true,
  passwordChangedAt: true,
  createdAt: true,
} as const;

/**
 * Site User: the platform administrators, who belong to no company and sign
 * in without a company code. There is always at least one active one.
 */
@Injectable()
export class SiteUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordPolicyService,
    private readonly sessions: SessionControlService,
  ) {}

  list() {
    return this.prisma.user.findMany({
      where: { isSuperAdmin: true, companyId: null, deletedAt: null },
      select: SITE_USER_SELECT,
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(actorId: string, dto: CreateSiteUserDto) {
    const email = dto.email.trim();
    await this.assertEmailFree(email);
    const policy = await this.passwords.policyFor(null);
    const passwordHash = await this.passwords.hashNew(dto.password, policy);

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: dto.name,
          email,
          passwordHash,
          passwordChangedAt: new Date(),
          isSuperAdmin: true,
          roleType: UserRoleType.SUPER_ADMIN,
          companyId: null,
        },
        select: SITE_USER_SELECT,
      });
      await writeAuditEvent(tx, {
        companyId: null,
        actorId,
        action: 'site_user.created',
        refType: 'user',
        refId: created.id,
        after: created,
      });
      return created;
    });
  }

  async update(actorId: string, id: string, dto: UpdateSiteUserDto) {
    const target = await this.find(id);
    if (dto.password && id === actorId) {
      throw new ForbiddenException(
        'Change your own password in Change Password; it asks for your current one.',
      );
    }
    const email = dto.email?.trim();
    if (email && email !== target.email) await this.assertEmailFree(email, id);
    const deactivating = dto.isActive === false && target.isActive;
    const policy = dto.password ? await this.passwords.policyFor(null) : null;

    return this.prisma.$transaction(
      async (tx) => {
        if (deactivating) {
          await this.assertAnotherActiveRemains(tx, id);
          if (id === actorId)
            throw new ForbiddenException(
              'You cannot deactivate your own account.',
            );
        }
        const updated = await tx.user.update({
          where: { id },
          data: {
            ...(dto.name !== undefined ? { name: dto.name } : {}),
            ...(email ? { email } : {}),
            ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
          },
          select: SITE_USER_SELECT,
        });
        if (dto.password && policy)
          await this.passwords.setPassword(tx, target, dto.password, policy);
        if (dto.password || deactivating)
          await this.sessions.endSessions(id, {}, tx);
        await writeAuditEvent(tx, {
          companyId: null,
          actorId,
          action: dto.password
            ? 'site_user.password_reset'
            : 'site_user.updated',
          refType: 'user',
          refId: id,
          before: {
            name: target.name,
            email: target.email,
            isActive: target.isActive,
          },
          after: {
            ...updated,
            ...(dto.password
              ? { passwordChanged: true, sessionsEnded: true }
              : {}),
          },
        });
        return updated;
      },
      { timeout: 15_000 },
    );
  }

  async unlock(actorId: string, id: string) {
    await this.find(id);
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id },
        data: { lockedUntil: null, failedLoginAttempts: 0 },
        select: SITE_USER_SELECT,
      });
      await writeAuditEvent(tx, {
        companyId: null,
        actorId,
        action: 'site_user.unlocked',
        refType: 'user',
        refId: id,
      });
      return updated;
    });
  }

  async remove(actorId: string, id: string) {
    const target = await this.find(id);
    if (id === actorId)
      throw new ForbiddenException('You cannot delete your own account.');
    await this.prisma.$transaction(async (tx) => {
      if (target.isActive) await this.assertAnotherActiveRemains(tx, id);
      await tx.user.update({
        where: { id },
        data: { deletedAt: new Date(), isActive: false },
      });
      await this.sessions.endSessions(id, {}, tx);
      await writeAuditEvent(tx, {
        companyId: null,
        actorId,
        action: 'site_user.deleted',
        refType: 'user',
        refId: id,
        before: { name: target.name, email: target.email },
      });
    });
    return { id, message: 'Site user deleted' };
  }

  /**
   * Taken under a lock so two administrators deactivating each other at the
   * same moment cannot both succeed and leave nobody.
   */
  private async assertAnotherActiveRemains(
    tx: Prisma.TransactionClient,
    leavingId: string,
  ) {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('site-users'))`;
    const others = await tx.user.count({
      where: {
        isSuperAdmin: true,
        isActive: true,
        deletedAt: null,
        id: { not: leavingId },
      },
    });
    if (others === 0) {
      throw new ForbiddenException(
        'There must always be at least one active platform administrator.',
      );
    }
  }

  private async find(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, isSuperAdmin: true, companyId: null, deletedAt: null },
    });
    if (!user) throw new NotFoundException('Site user not found');
    return user;
  }

  /** Platform sign-in looks a user up by email alone, so it must be unique among platform administrators. */
  private async assertEmailFree(email: string, exceptId?: string) {
    const taken = await this.prisma.user.findFirst({
      where: {
        email: { equals: email, mode: 'insensitive' },
        isSuperAdmin: true,
        deletedAt: null,
        ...(exceptId ? { id: { not: exceptId } } : {}),
      },
      select: { id: true },
    });
    if (taken)
      throw new ConflictException(
        'A platform administrator with that email already exists.',
      );
  }
}
