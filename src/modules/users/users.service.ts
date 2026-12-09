import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { UserRoleType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  ModuleGrantsService,
  GrantActor,
} from '../administration/module-grants/module-grants.service';
import { PasswordPolicyService } from '../auth/services/password-policy.service';
import { SessionControlService } from '../permissions/session-control.service';
import { PermissionResolverService } from '../permissions/permission-resolver.service';
import { writeAuditEvent } from '../audit/audit-writer';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

/** The shape every user read returns. Declared once so the platform-scoped
 * readers cannot quietly diverge from the tenant-scoped ones. */
const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  createdAt: true,
  roleType: true,
  departmentId: true,
  department: { select: { id: true, name: true } },
  userRoles: { select: { role: { select: { id: true, name: true } } } },
  userModules: {
    select: { module: { select: { id: true, name: true, slug: true } } },
  },
} as const;

export const ROLE_RANK: Record<UserRoleType, number> = {
  EMPLOYEE: 0,
  DEPARTMENT_HEAD: 1,
  COMPANY_ADMIN: 2,
  SUPER_ADMIN: 3,
};

export interface UserActor extends GrantActor {
  roleType?: UserRoleType | string;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly moduleGrants: ModuleGrantsService,
    private readonly passwords: PasswordPolicyService,
    private readonly sessions: SessionControlService,
    private readonly resolver: PermissionResolverService,
  ) {}

  /**
   * Users who belong to no company: the platform operators.
   *
   * `findAll` filters on a concrete companyId, and in SQL a comparison against
   * NULL never matches, so these rows were excluded from every list for every
   * company — permanently invisible, with no endpoint that could show them.
   * They need their own read path rather than a loosened tenant filter: a
   * company user must keep seeing only their own tenant.
   */
  async findPlatformUsers() {
    return this.prisma.user.findMany({
      where: { companyId: null, deletedAt: null },
      select: { ...USER_SELECT, isSuperAdmin: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Every user in the installation, each carrying the company it belongs to.
   *
   * The platform layer has no cross-company read path, which is the single gap
   * behind both "the Super Admin cannot see users" and "the Super Admin cannot
   * see an approval queue spanning tenants". This is that path; the approval
   * inbox is built on the same idea.
   */
  async findAllAcrossCompanies(search?: string) {
    return this.prisma.user.findMany({
      where: {
        deletedAt: null,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' as const } },
                { email: { contains: search, mode: 'insensitive' as const } },
              ],
            }
          : {}),
      },
      select: {
        ...USER_SELECT,
        isSuperAdmin: true,
        companyId: true,
        company: { select: { id: true, name: true, slug: true } },
      },
      orderBy: [{ companyId: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findAll(companyId: string) {
    return this.prisma.user.findMany({
      where: { companyId, deletedAt: null },
      select: USER_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, companyId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, companyId, deletedAt: null },
      select: USER_SELECT,
    });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async create(dto: CreateUserDto, companyId: string, actor: UserActor) {
    this.assertRoleTypeGrantable(actor, dto.roleType);
    if (dto.roleIds?.length)
      await this.assertRolesGrantable(actor, companyId, dto.roleIds, []);

    const existing = await this.prisma.user.findFirst({
      where: { email: dto.email, companyId },
    });
    if (existing)
      throw new BadRequestException('Email already in use in this company');

    const policy = await this.passwords.policyFor(companyId);
    const passwordHash = await this.passwords.hashNew(dto.password, policy);
    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          passwordHash,
          passwordChangedAt: new Date(),
          companyId,
          roleType: dto.roleType,
          departmentId: dto.departmentId,
          // Accepted by the DTO, so it must actually be applied. Dropping it
          // meant a user created as inactive came back able to sign in.
          ...(typeof dto.isActive === 'boolean'
            ? { isActive: dto.isActive }
            : {}),
        },
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
          roleType: true,
          createdAt: true,
        },
      });
      if (dto.roleIds?.length) {
        await tx.userRole.createMany({
          data: dto.roleIds.map((roleId) => ({ userId: created.id, roleId })),
          skipDuplicates: true,
        });
      }
      await writeAuditEvent(tx, {
        companyId,
        actorId: actor.sub,
        action: 'user.created',
        refType: 'user',
        refId: created.id,
        after: { ...created, roleIds: dto.roleIds ?? [] },
      });
      return created;
    });

    // Module access on the create payload goes through the same gate a later
    // grant does. Skipping it here would mean anyone who can create a user can
    // hand out any module without review, which is the control the client asked
    // for, defeated by choosing a different screen.
    //
    // The user itself is created either way and can log in immediately; only
    // their module access waits. Blocking creation would be a larger change
    // that buys nothing, because the control is about who can reach which
    // module, not about who exists.
    if (dto.moduleIds?.length) {
      for (const moduleId of dto.moduleIds) {
        await this.moduleGrants.request(companyId, actor, {
          userId: user.id,
          moduleId,
        });
      }
    }

    return this.findOne(user.id, companyId);
  }

  async update(
    id: string,
    dto: UpdateUserDto,
    companyId: string,
    actor: UserActor,
  ) {
    await this.findOne(id, companyId);
    const target = await this.prisma.user.findUniqueOrThrow({ where: { id } });

    this.assertCanManage(actor, target);
    const isSelf = actor.sub === id;
    if (
      isSelf &&
      ((dto.roleType && dto.roleType !== target.roleType) || dto.roleIds)
    ) {
      throw new ForbiddenException(
        'You cannot change your own role type or roles.',
      );
    }
    if (isSelf && dto.isActive === false) {
      throw new ForbiddenException('You cannot deactivate your own account.');
    }
    if (isSelf && dto.password) {
      throw new ForbiddenException(
        'Change your own password in Change Password; it asks for your current one.',
      );
    }
    if (dto.roleType && dto.roleType !== target.roleType)
      this.assertRoleTypeGrantable(actor, dto.roleType);
    if (dto.roleIds?.length) {
      const held = await this.prisma.userRole.findMany({
        where: { userId: id },
        select: { roleId: true },
      });
      await this.assertRolesGrantable(
        actor,
        companyId,
        dto.roleIds,
        held.map((r) => r.roleId),
      );
    }

    const policy = dto.password
      ? await this.passwords.policyFor(companyId)
      : null;
    const data: Record<string, unknown> = {};
    if (dto.name) data.name = dto.name;
    if (dto.email) data.email = dto.email;
    if (typeof dto.isActive === 'boolean') data.isActive = dto.isActive;
    if (dto.roleType) data.roleType = dto.roleType;
    if (dto.departmentId !== undefined) data.departmentId = dto.departmentId;

    const passwordReset = !!dto.password;
    const deactivated = dto.isActive === false && target.isActive;
    const accessChanged =
      (!!dto.roleType && dto.roleType !== target.roleType) ||
      !!dto.roleIds ||
      !!dto.moduleIds;

    await this.prisma.$transaction(
      async (tx) => {
        const updated = await tx.user.update({
          where: { id },
          data,
          select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
            roleType: true,
            departmentId: true,
          },
        });
        if (dto.password && policy) {
          await this.passwords.setPassword(tx, target, dto.password, policy);
        }
        if (dto.roleIds) {
          await tx.userRole.deleteMany({ where: { userId: id } });
          if (dto.roleIds.length) {
            await tx.userRole.createMany({
              data: dto.roleIds.map((roleId) => ({ userId: id, roleId })),
              skipDuplicates: true,
            });
          }
        }
        // A reset password or a deactivated account ends every open session.
        if (passwordReset || deactivated) {
          await this.sessions.endSessions(id, {}, tx);
        }
        await writeAuditEvent(tx, {
          companyId,
          actorId: actor.sub,
          action: passwordReset ? 'user.password_reset' : 'user.updated',
          refType: 'user',
          refId: id,
          before: {
            name: target.name,
            email: target.email,
            isActive: target.isActive,
            roleType: target.roleType,
            departmentId: target.departmentId,
          },
          after: {
            ...updated,
            ...(dto.roleIds ? { roleIds: dto.roleIds } : {}),
            ...(passwordReset
              ? { passwordChanged: true, sessionsEnded: true }
              : {}),
          },
        });
      },
      { timeout: 15_000 },
    );

    // Module access on an update goes through the same approval gate `create`
    // uses. It previously did not: this method deleted every `user_modules` row
    // and rewrote it from the payload, so anyone who could edit a user could
    // hand themselves or anyone else every module with no review. Creating a
    // user with no modules and then editing them was a complete bypass of the
    // control, reachable from the ordinary Users window.
    //
    // The two directions are deliberately asymmetric:
    //   • Granting is a request. It only becomes access once approved, so a
    //     pending grant is not access.
    //   • Revoking is immediate. Making a revocation wait for approval would
    //     leave access live exactly while someone had decided it should not be
    //     — the unsafe direction to queue.
    if (dto.moduleIds) {
      if (dto.moduleIds.length) {
        await this.assertModulesEnabledForCompany(companyId, dto.moduleIds);
      }

      const current = await this.prisma.userModule.findMany({
        where: { userId: id },
        select: { moduleId: true },
      });
      const held = new Set(current.map((m) => m.moduleId));
      const wanted = new Set(dto.moduleIds);

      const toRevoke = [...held].filter((m) => !wanted.has(m));
      const toRequest = [...wanted].filter((m) => !held.has(m));

      // Every grant is checked before anything is written.
      //
      // `request()` refuses on several ordinary conditions — no approval
      // template, a grant already pending, the module not enabled. Revoking
      // first and discovering that on the next grant left the revocations
      // applied while the caller got a 409 and reasonably concluded the edit
      // had not saved. Validating up front means a rejected edit changes
      // nothing at all.
      for (const moduleId of toRequest) {
        await this.moduleGrants.assertGrantable(companyId, actor, {
          userId: id,
          moduleId,
        });
      }

      if (toRevoke.length) {
        await this.prisma.$transaction(async (tx) => {
          await tx.userModule.deleteMany({
            where: { userId: id, moduleId: { in: toRevoke } },
          });
          await writeAuditEvent(tx, {
            companyId,
            actorId: actor.sub,
            action: 'user.modules_revoked',
            refType: 'user',
            refId: id,
            before: { moduleIds: [...held] },
            after: {
              moduleIds: [...held].filter((m) => !toRevoke.includes(m)),
            },
          });
        });
      }

      for (const moduleId of toRequest) {
        await this.moduleGrants.request(companyId, actor, {
          userId: id,
          moduleId,
        });
      }
    }

    if (accessChanged && !passwordReset && !deactivated) {
      await this.sessions.refreshAccess({ id });
    }

    return this.findOne(id, companyId);
  }

  async remove(id: string, companyId: string, actor: UserActor) {
    await this.findOne(id, companyId);
    const target = await this.prisma.user.findUniqueOrThrow({ where: { id } });
    this.assertCanManage(actor, target);
    if (actor.sub === id)
      throw new ForbiddenException('You cannot delete your own account.');

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id }, data: { deletedAt: new Date() } });
      await this.sessions.endSessions(id, {}, tx);
      await writeAuditEvent(tx, {
        companyId,
        actorId: actor.sub,
        action: 'user.deleted',
        refType: 'user',
        refId: id,
        before: {
          name: target.name,
          email: target.email,
          roleType: target.roleType,
        },
      });
    });
    return { message: `User ${id} deleted` };
  }

  /**
   * Nobody below a platform operator may hand out a role type above their
   * own, and platform administrators are never made here (Site User does that).
   */
  private assertRoleTypeGrantable(actor: UserActor, roleType?: UserRoleType) {
    if (!roleType) return;
    if (roleType === UserRoleType.SUPER_ADMIN) {
      throw new ForbiddenException(
        'Platform administrators are managed in Site User, not as company users.',
      );
    }
    if (actor.isSuperAdmin) return;
    const own = ROLE_RANK[actor.roleType as UserRoleType] ?? 0;
    if (ROLE_RANK[roleType] > own) {
      throw new ForbiddenException(
        `You cannot give a role type above your own (${String(actor.roleType)}).`,
      );
    }
  }

  /** A user above the actor's own role type is out of the actor's reach. */
  private assertCanManage(
    actor: UserActor,
    target: { roleType: UserRoleType; isSuperAdmin: boolean },
  ) {
    if (actor.isSuperAdmin) return;
    if (target.isSuperAdmin)
      throw new ForbiddenException(
        'Platform administrators are managed in Site User.',
      );
    const own = ROLE_RANK[actor.roleType as UserRoleType] ?? 0;
    if (ROLE_RANK[target.roleType] > own) {
      throw new ForbiddenException(
        'You cannot change a user whose role type is above your own.',
      );
    }
  }

  /**
   * Roles must belong to the company, and a role the user does not already
   * have can only be given by someone who holds everything in it.
   */
  private async assertRolesGrantable(
    actor: UserActor,
    companyId: string,
    roleIds: string[],
    current: string[],
  ) {
    const roles = await this.prisma.role.findMany({
      where: { id: { in: roleIds }, companyId },
      include: {
        rolePermissions: { include: { permission: { select: { key: true } } } },
        rolePermissionSets: {
          include: {
            set: {
              include: {
                items: { include: { permission: { select: { key: true } } } },
              },
            },
          },
        },
      },
    });
    if (roles.length !== new Set(roleIds).size) {
      throw new BadRequestException(
        'One or more roles do not belong to this company.',
      );
    }
    const added = roles.filter((r) => !current.includes(r.id));
    const wanted = added.flatMap((r) => [
      ...r.rolePermissions.map((rp) => ({
        key: rp.permission.key,
        scope: rp.scope,
      })),
      ...r.rolePermissionSets.flatMap((rs) =>
        rs.set.items.map((i) => ({ key: i.permission.key, scope: i.scope })),
      ),
    ]);
    const missing = await this.resolver.missingForActor(actor, wanted);
    if (missing.length) {
      throw new ForbiddenException(
        `You cannot give a role with permissions you do not hold yourself: ${missing.join(', ')}`,
      );
    }
  }

  private async assertModulesEnabledForCompany(
    companyId: string,
    moduleIds: string[],
  ) {
    const enabled = await this.prisma.companyModule.findMany({
      where: { companyId, isEnabled: true, moduleId: { in: moduleIds } },
      select: { moduleId: true },
    });
    if (enabled.length !== new Set(moduleIds).size) {
      throw new BadRequestException(
        'One or more modules are not enabled for this company',
      );
    }
  }
}
