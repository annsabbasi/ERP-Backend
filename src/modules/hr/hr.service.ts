import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PermissionScope } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UserActor, UsersService } from '../users/users.service';
import { PermissionResolverService } from '../permissions/permission-resolver.service';
import { SessionControlService } from '../permissions/session-control.service';
import { writeAuditEvent } from '../audit/audit-writer';
import { CreateHrRoleDto } from './dto/create-hr-role.dto';
import { CreateHrUserDto, UpdateHrUserDto } from './dto/create-hr-user.dto';

const HR_DOMAIN = 'HR';
const HR_MODULE_SLUGS = [
  'hr',
  'hr-payroll',
  'hr-employee-records',
  'hr-attendance',
  'hr-recruitment',
];

/**
 * HR-domain wrapper around Roles + Users.
 *
 * Mirrors the platform-level RolesService but locks reads/writes to the HR
 * domain — i.e. roles whose `domain = "HR"` and the users assigned to them.
 * Permission references use the platform Permission catalog filtered to
 * HR-module slugs.
 */
@Injectable()
export class HrService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
    private readonly resolver: PermissionResolverService,
    private readonly sessions: SessionControlService,
  ) {}

  // ── HR Role Management ────────────────────────────────────────────────────

  findAllHrRoles(companyId: string) {
    return this.prisma.role.findMany({
      where: { companyId, domain: HR_DOMAIN },
      include: this.roleInclude(),
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOneHrRole(id: string, companyId: string) {
    const role = await this.prisma.role.findFirst({
      where: { id, companyId, domain: HR_DOMAIN },
      include: {
        ...this.roleInclude(),
        userRoles: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });
    if (!role) throw new NotFoundException(`HR role ${id} not found`);
    return role;
  }

  async createHrRole(
    dto: CreateHrRoleDto,
    companyId: string,
    actor: UserActor,
  ) {
    const existing = await this.prisma.role.findFirst({
      where: { name: dto.name, companyId },
    });
    if (existing)
      throw new BadRequestException('Role name already exists in this company');

    if (dto.permissionIds?.length) {
      await this.assertHrPermissionsOnly(dto.permissionIds);
      await this.assertActorHolds(actor, dto.permissionIds, []);
    }

    const role = await this.prisma.$transaction(async (tx) => {
      const created = await tx.role.create({
        data: {
          name: dto.name,
          description: dto.description,
          isDefault: dto.isDefault ?? false,
          companyId,
          domain: HR_DOMAIN,
        },
      });
      if (dto.permissionIds?.length) {
        await tx.rolePermission.createMany({
          data: dto.permissionIds.map((permissionId) => ({
            roleId: created.id,
            permissionId,
            scope: PermissionScope.ALL,
          })),
          skipDuplicates: true,
        });
      }
      await writeAuditEvent(tx, {
        companyId,
        actorId: actor.sub,
        action: 'role.created',
        refType: 'role',
        refId: created.id,
        after: {
          name: created.name,
          domain: HR_DOMAIN,
          permissionIds: dto.permissionIds ?? [],
        },
      });
      return created;
    });

    return this.findOneHrRole(role.id, companyId);
  }

  async updateHrRole(
    id: string,
    dto: Partial<CreateHrRoleDto>,
    companyId: string,
    actor: UserActor,
  ) {
    const before = await this.findOneHrRole(id, companyId);

    if (dto.permissionIds?.length) {
      await this.assertHrPermissionsOnly(dto.permissionIds);
      await this.assertActorHolds(
        actor,
        dto.permissionIds,
        before.rolePermissions.map((rp) => rp.permissionId),
      );
    }

    const { permissionIds, ...rest } = dto;
    await this.prisma.$transaction(async (tx) => {
      await tx.role.update({ where: { id }, data: rest });
      if (permissionIds !== undefined) {
        await tx.rolePermission.deleteMany({ where: { roleId: id } });
        if (permissionIds.length) {
          await tx.rolePermission.createMany({
            data: permissionIds.map((permissionId) => ({
              roleId: id,
              permissionId,
              scope: PermissionScope.ALL,
            })),
            skipDuplicates: true,
          });
        }
        await this.sessions.refreshAccess(
          { userRoles: { some: { roleId: id } } },
          tx,
        );
      }
      await writeAuditEvent(tx, {
        companyId,
        actorId: actor.sub,
        action: 'role.updated',
        refType: 'role',
        refId: id,
        before: {
          name: before.name,
          permissionIds: before.rolePermissions.map((rp) => rp.permissionId),
        },
        after: {
          ...rest,
          ...(permissionIds !== undefined ? { permissionIds } : {}),
        },
      });
    });

    return this.findOneHrRole(id, companyId);
  }

  async removeHrRole(id: string, companyId: string, actor: UserActor) {
    const before = await this.findOneHrRole(id, companyId);
    await this.prisma.$transaction(async (tx) => {
      const holders = before.userRoles.map((ur) => ur.user.id);
      await tx.role.delete({ where: { id } });
      if (holders.length)
        await this.sessions.refreshAccess({ id: { in: holders } }, tx);
      await writeAuditEvent(tx, {
        companyId,
        actorId: actor.sub,
        action: 'role.deleted',
        refType: 'role',
        refId: id,
        before: { name: before.name, domain: HR_DOMAIN },
      });
    });
    return { message: `HR role ${id} deleted` };
  }

  /** Nobody adds to a role a permission they do not hold themselves. */
  private async assertActorHolds(
    actor: UserActor,
    permissionIds: string[],
    currentIds: string[],
  ) {
    const added = permissionIds.filter((p) => !currentIds.includes(p));
    if (!added.length) return;
    const perms = await this.prisma.permission.findMany({
      where: { id: { in: added } },
      select: { key: true },
    });
    const missing = await this.resolver.missingForActor(
      actor,
      perms.map((p) => ({ key: p.key, scope: PermissionScope.ALL })),
    );
    if (missing.length) {
      throw new ForbiddenException(
        `You cannot give a role permissions you do not hold yourself: ${missing.join(', ')}`,
      );
    }
  }

  // ── HR Permission Discovery ───────────────────────────────────────────────

  async getHrAvailablePermissions(companyId: string) {
    const enabled = await this.prisma.companyModule.findMany({
      where: { companyId, isEnabled: true },
      include: { module: { select: { slug: true } } },
    });
    const enabledHrSlugs = enabled
      .map((cm) => cm.module.slug)
      .filter((slug) => HR_MODULE_SLUGS.includes(slug));

    return this.prisma.permission.findMany({
      where: { moduleSlug: { in: enabledHrSlugs } },
      orderBy: [{ moduleSlug: 'asc' }, { resource: 'asc' }, { action: 'asc' }],
    });
  }

  // ── HR User Management ────────────────────────────────────────────────────

  findHrUsers(companyId: string) {
    return this.prisma.user.findMany({
      where: {
        companyId,
        deletedAt: null,
        userRoles: { some: { role: { domain: HR_DOMAIN } } },
      },
      select: this.userSelect(),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneHrUser(id: string, companyId: string) {
    const user = await this.fetchHrUserData(id, companyId);
    if (!user) throw new NotFoundException(`HR user ${id} not found`);

    if (user.userRoles.length === 0) {
      throw new ForbiddenException(
        `User ${id} does not belong to the HR domain`,
      );
    }

    return user;
  }

  private fetchHrUserData(id: string, companyId: string) {
    return this.prisma.user.findFirst({
      where: { id, companyId, deletedAt: null },
      select: this.userSelect(),
    });
  }

  /**
   * HR users are ordinary users with HR-domain roles, so they go through the
   * Users rules: password policy, role-type and escalation checks, session
   * ending, audit, and HR module access requested through the approval gate
   * rather than written directly.
   */
  async createHrUser(
    dto: CreateHrUserDto,
    companyId: string,
    actor: UserActor,
  ) {
    if (!dto.roleIds?.length) {
      throw new BadRequestException(
        'At least one HR role must be assigned when creating an HR user',
      );
    }
    await this.assertHrRolesOnly(dto.roleIds, companyId);

    const hrModules = await this.prisma.companyModule.findMany({
      where: {
        companyId,
        isEnabled: true,
        module: { slug: { in: HR_MODULE_SLUGS } },
      },
      select: { moduleId: true },
    });
    const created = await this.users.create(
      {
        name: dto.name,
        email: dto.email,
        password: dto.password,
        departmentId: dto.departmentId,
        roleIds: dto.roleIds,
        moduleIds: hrModules.map((m) => m.moduleId),
      },
      companyId,
      actor,
    );
    return this.findOneHrUser(created.id, companyId);
  }

  async updateHrUser(
    id: string,
    dto: UpdateHrUserDto,
    companyId: string,
    actor: UserActor,
  ) {
    await this.findOneHrUser(id, companyId);

    if (dto.roleIds !== undefined && dto.roleIds.length === 0) {
      throw new BadRequestException(
        'An HR user must retain at least one HR role',
      );
    }
    if (dto.roleIds?.length) {
      await this.assertHrRolesOnly(dto.roleIds, companyId);
    }

    // This window owns the HR roles only; whatever else the user holds stays.
    let roleIds: string[] | undefined;
    if (dto.roleIds !== undefined) {
      const others = await this.prisma.userRole.findMany({
        where: { userId: id, role: { domain: { not: HR_DOMAIN } } },
        select: { roleId: true },
      });
      roleIds = [...others.map((r) => r.roleId), ...dto.roleIds];
    }

    await this.users.update(
      id,
      {
        name: dto.name,
        email: dto.email,
        password: dto.password,
        isActive: dto.isActive,
        departmentId: dto.departmentId,
        roleIds,
      },
      companyId,
      actor,
    );

    const updated = await this.fetchHrUserData(id, companyId);
    if (!updated)
      throw new NotFoundException(`HR user ${id} not found after update`);
    return updated;
  }

  async removeHrUser(id: string, companyId: string, actor: UserActor) {
    await this.findOneHrUser(id, companyId);
    await this.users.remove(id, companyId, actor);
    return { message: `HR user ${id} deactivated` };
  }

  // ── Seed Default HR Roles ─────────────────────────────────────────────────

  async seedDefaultHrRoles(companyId: string) {
    // Pull system permission sets defined in the catalog (e.g. "hr.viewer", "hr.standard").
    const sets = await this.prisma.permissionSet.findMany({
      where: {
        isSystem: true,
        key: {
          in: HR_MODULE_SLUGS.flatMap((s) => [
            `${s}.viewer`,
            `${s}.standard`,
            `${s}.power`,
            `${s}.manager`,
          ]),
        },
      },
    });
    const setByKey = new Map(sets.map((s) => [s.key!, s]));

    const definitions: {
      name: string;
      description: string;
      setKeys: string[];
      defaultScope: PermissionScope;
    }[] = [
      {
        name: 'HR Admin',
        description: 'Full control over all HR modules and configurations',
        setKeys: HR_MODULE_SLUGS.map((s) => `${s}.manager`),
        defaultScope: PermissionScope.ALL,
      },
      {
        name: 'HR Manager',
        description: 'Elevated HR access: department-scoped management',
        setKeys: HR_MODULE_SLUGS.map((s) => `${s}.power`),
        defaultScope: PermissionScope.DEPARTMENT,
      },
      {
        name: 'HR Viewer',
        description: 'Read-only access to authorized HR data',
        setKeys: HR_MODULE_SLUGS.map((s) => `${s}.viewer`),
        defaultScope: PermissionScope.DEPARTMENT,
      },
    ];

    const seeded: string[] = [];
    for (const def of definitions) {
      const existing = await this.prisma.role.findFirst({
        where: { name: def.name, companyId },
      });
      if (existing) {
        seeded.push(`${def.name} (already exists)`);
        continue;
      }

      const role = await this.prisma.role.create({
        data: {
          name: def.name,
          description: def.description,
          companyId,
          domain: HR_DOMAIN,
          defaultScope: def.defaultScope,
        },
      });

      const setIds = def.setKeys
        .map((k) => setByKey.get(k)?.id)
        .filter((v): v is string => !!v);
      if (setIds.length) {
        await this.prisma.rolePermissionSet.createMany({
          data: setIds.map((setId) => ({ roleId: role.id, setId })),
          skipDuplicates: true,
        });
      }
      seeded.push(def.name);
    }

    return { message: 'HR default roles seeded', seeded };
  }

  // ── Guards ────────────────────────────────────────────────────────────────

  private async assertHrPermissionsOnly(permissionIds: string[]) {
    const perms = await this.prisma.permission.findMany({
      where: { id: { in: permissionIds } },
    });
    const nonHr = perms.filter((p) => !HR_MODULE_SLUGS.includes(p.moduleSlug));
    if (nonHr.length) {
      throw new ForbiddenException(
        `HR roles may only contain permissions from HR modules. Non-HR permissions rejected: ${nonHr.map((p) => p.moduleSlug).join(', ')}`,
      );
    }
  }

  private async assertHrRolesOnly(roleIds: string[], companyId: string) {
    const roles = await this.prisma.role.findMany({
      where: { id: { in: roleIds }, companyId },
    });
    const nonHr = roles.filter((r) => r.domain !== HR_DOMAIN);
    if (nonHr.length) {
      throw new ForbiddenException(
        `HR users may only be assigned HR-domain roles. Non-HR roles rejected: ${nonHr.map((r) => r.name).join(', ')}`,
      );
    }
  }

  private roleInclude() {
    return {
      _count: { select: { userRoles: true } },
      rolePermissions: { include: { permission: true } },
      rolePermissionSets: { include: { set: true } },
    } as const;
  }

  private userSelect() {
    return {
      id: true,
      name: true,
      email: true,
      isActive: true,
      createdAt: true,
      roleType: true,
      departmentId: true,
      department: { select: { id: true, name: true } },
      userRoles: {
        where: { role: { domain: HR_DOMAIN } },
        select: { role: { select: { id: true, name: true, domain: true } } },
      },
      userModules: {
        select: { module: { select: { id: true, name: true, slug: true } } },
      },
    } as const;
  }
}
