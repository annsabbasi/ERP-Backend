import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PermissionScope, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  PermissionResolverService,
  ResolvedPermission,
  SCOPE_ORDER,
} from '../permissions/permission-resolver.service';
import { SessionControlService } from '../permissions/session-control.service';
import { writeAuditEvent } from '../audit/audit-writer';
import {
  CloneRoleDto,
  CreateRoleDto,
  RolePermissionAssignmentDto,
  UpdateRoleDto,
} from './dto/create-role.dto';

export interface RoleActor {
  actorId: string | null;
  isSuperAdmin?: boolean;
  ip?: string;
}

/**
 * Roles + their attached permissions and permission sets.
 *
 * Every mutation is audited in its own transaction and mirrored to
 * `ActivityLog` under module="iam". A role can only be given keys the actor
 * holds, and its holders' open sessions pick up any change on their next
 * request.
 */
@Injectable()
export class RolesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly resolver: PermissionResolverService,
    private readonly sessions: SessionControlService,
  ) {}

  findAll(companyId: string) {
    return this.prisma.role.findMany({
      where: { companyId },
      include: this.fullInclude(),
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string, companyId: string) {
    const role = await this.prisma.role.findFirst({
      where: { id, companyId },
      include: this.fullInclude(),
    });
    if (!role) throw new NotFoundException(`Role ${id} not found`);
    return role;
  }

  async create(dto: CreateRoleDto, companyId: string, actor: RoleActor) {
    const conflict = await this.prisma.role.findFirst({
      where: { name: dto.name, companyId },
    });
    if (conflict)
      throw new BadRequestException('Role name already exists in this company');

    const defaultScope = dto.defaultScope ?? PermissionScope.ALL;
    await this.assertActorHolds(actor, [
      ...this.requested(dto.permissions ?? [], defaultScope),
      ...(await this.setContents(dto.permissionSetIds ?? [], companyId)),
    ]);

    const role = await this.prisma.$transaction(async (tx) => {
      const created = await tx.role.create({
        data: {
          name: dto.name,
          description: dto.description,
          companyId,
          domain: dto.domain,
          isDefault: dto.isDefault ?? false,
          defaultScope,
        },
      });

      if (dto.permissions?.length) {
        await this.writeRolePermissions(
          tx,
          created.id,
          dto.permissions,
          created.defaultScope,
        );
      }
      if (dto.permissionSetIds?.length) {
        await this.attachPermissionSets(
          tx,
          created.id,
          dto.permissionSetIds,
          companyId,
        );
      }
      await this.log(
        tx,
        companyId,
        actor,
        'role.created',
        created.id,
        undefined,
        {
          name: created.name,
          permissions: dto.permissions ?? [],
          permissionSetIds: dto.permissionSetIds ?? [],
        },
      );
      return created;
    });

    return this.findOne(role.id, companyId);
  }

  async clone(
    sourceRoleId: string,
    dto: CloneRoleDto,
    companyId: string,
    actor: RoleActor,
  ) {
    const source = await this.findOne(sourceRoleId, companyId);
    const conflict = await this.prisma.role.findFirst({
      where: { name: dto.name, companyId },
    });
    if (conflict)
      throw new BadRequestException('Role name already exists in this company');

    await this.assertActorHolds(actor, [
      ...source.rolePermissions.map((rp) => ({
        key: rp.permission.key,
        scope: rp.scope,
      })),
      ...source.rolePermissionSets.flatMap((rs) =>
        rs.set.items.map((i) => ({ key: i.permission.key, scope: i.scope })),
      ),
    ]);

    const cloned = await this.prisma.$transaction(async (tx) => {
      const role = await tx.role.create({
        data: {
          name: dto.name,
          description: dto.description ?? source.description,
          companyId,
          domain: source.domain,
          isDefault: false,
          defaultScope: source.defaultScope,
          sourceRoleId: source.id,
        },
      });

      if (source.rolePermissions.length) {
        await tx.rolePermission.createMany({
          data: source.rolePermissions.map((rp) => ({
            roleId: role.id,
            permissionId: rp.permissionId,
            scope: rp.scope,
          })),
          skipDuplicates: true,
        });
      }
      if (source.rolePermissionSets.length) {
        await tx.rolePermissionSet.createMany({
          data: source.rolePermissionSets.map((rs) => ({
            roleId: role.id,
            setId: rs.setId,
          })),
          skipDuplicates: true,
        });
      }
      await this.log(tx, companyId, actor, 'role.cloned', role.id, undefined, {
        sourceRoleId: source.id,
        sourceName: source.name,
        name: role.name,
      });
      return role;
    });

    return this.findOne(cloned.id, companyId);
  }

  async update(
    id: string,
    dto: UpdateRoleDto,
    companyId: string,
    actor: RoleActor,
  ) {
    const before = await this.findOne(id, companyId);

    if (dto.name && dto.name !== before.name) {
      const conflict = await this.prisma.role.findFirst({
        where: { name: dto.name, companyId, id: { not: id } },
      });
      if (conflict)
        throw new BadRequestException(
          'Role name already exists in this company',
        );
    }

    const defaultScope = dto.defaultScope ?? before.defaultScope;
    const held = new Map(
      before.rolePermissions.map((rp) => [rp.permission.key, rp.scope]),
    );
    const widened = (p: ResolvedPermission) => {
      const current = held.get(p.key);
      return !current || SCOPE_ORDER[p.scope] > SCOPE_ORDER[current];
    };
    const attachedSets = new Set(
      before.rolePermissionSets.map((rs) => rs.setId),
    );
    await this.assertActorHolds(actor, [
      ...this.requested(dto.permissions ?? [], defaultScope).filter(widened),
      ...(await this.setContents(
        (dto.permissionSetIds ?? []).filter((s) => !attachedSets.has(s)),
        companyId,
      )),
    ]);

    const accessChanged =
      dto.permissions !== undefined || dto.permissionSetIds !== undefined;

    await this.prisma.$transaction(async (tx) => {
      await tx.role.update({
        where: { id },
        data: {
          name: dto.name ?? undefined,
          description: dto.description ?? undefined,
          domain: dto.domain ?? undefined,
          isDefault: dto.isDefault ?? undefined,
          defaultScope: dto.defaultScope ?? undefined,
        },
      });

      if (dto.permissions !== undefined) {
        await tx.rolePermission.deleteMany({ where: { roleId: id } });
        await this.writeRolePermissions(tx, id, dto.permissions, defaultScope);
      }

      if (dto.permissionSetIds !== undefined) {
        await tx.rolePermissionSet.deleteMany({ where: { roleId: id } });
        if (dto.permissionSetIds.length) {
          await this.attachPermissionSets(
            tx,
            id,
            dto.permissionSetIds,
            companyId,
          );
        }
      }

      if (accessChanged) {
        await this.sessions.refreshAccess(
          { userRoles: { some: { roleId: id } } },
          tx,
        );
      }
      await this.log(
        tx,
        companyId,
        actor,
        'role.updated',
        id,
        this.snapshot(before),
        {
          name: dto.name ?? before.name,
          defaultScope,
          ...(dto.permissions !== undefined
            ? { permissions: dto.permissions }
            : {}),
          ...(dto.permissionSetIds !== undefined
            ? { permissionSetIds: dto.permissionSetIds }
            : {}),
        },
      );
    });

    return this.findOne(id, companyId);
  }

  async remove(id: string, companyId: string, actor: RoleActor) {
    const role = await this.findOne(id, companyId);
    await this.prisma.$transaction(async (tx) => {
      const holders = await tx.userRole.findMany({
        where: { roleId: id },
        select: { userId: true },
      });
      await tx.role.delete({ where: { id } });
      if (holders.length) {
        await this.sessions.refreshAccess(
          { id: { in: holders.map((h) => h.userId) } },
          tx,
        );
      }
      await this.log(
        tx,
        companyId,
        actor,
        'role.deleted',
        id,
        this.snapshot(role),
        undefined,
      );
    });

    return { message: `Role ${id} deleted` };
  }

  /**
   * Returns the catalog of platform permissions filtered to the modules the
   * company has activated, so the role editor only offers what's available.
   */
  async getAvailablePermissions(companyId: string) {
    const enabled = await this.prisma.companyModule.findMany({
      where: { companyId, isEnabled: true },
      include: { module: { select: { slug: true } } },
    });
    const slugs = enabled.map((c) => c.module.slug);

    return this.prisma.permission.findMany({
      where: { moduleSlug: { in: slugs } },
      orderBy: [{ moduleSlug: 'asc' }, { resource: 'asc' }, { action: 'asc' }],
    });
  }

  /** Live computed permissions for a user — what the spec calls the "effective-permissions preview". */
  async effectivePermissionsForUser(userId: string, companyId: string) {
    // Confirm the user belongs to this company (or is the caller themselves).
    const user = await this.prisma.user.findFirst({
      where: { id: userId, OR: [{ companyId }, { isSuperAdmin: true }] },
      select: { id: true, companyId: true, isSuperAdmin: true },
    });
    if (!user)
      throw new NotFoundException(`User ${userId} not found in this company`);

    const resolved = await this.resolver.resolveForUser(userId);
    return { userId, permissions: resolved };
  }

  // ── INTERNAL ───────────────────────────────────────────────────────────────
  private async assertActorHolds(
    actor: RoleActor,
    wanted: ResolvedPermission[],
  ) {
    if (!actor.actorId)
      throw new ForbiddenException('Role changes need a signed-in user.');
    const missing = await this.resolver.missingForActor(
      { sub: actor.actorId, isSuperAdmin: actor.isSuperAdmin },
      wanted,
    );
    if (missing.length) {
      throw new ForbiddenException(
        `You cannot give a role permissions you do not hold yourself: ${missing.join(', ')}`,
      );
    }
  }

  private requested(
    items: RolePermissionAssignmentDto[],
    defaultScope: PermissionScope,
  ): ResolvedPermission[] {
    return items.map((i) => ({
      key: i.permissionKey,
      scope: i.scope ?? defaultScope,
    }));
  }

  private async setContents(
    setIds: string[],
    companyId: string,
  ): Promise<ResolvedPermission[]> {
    if (!setIds.length) return [];
    const sets = await this.prisma.permissionSet.findMany({
      where: { id: { in: setIds }, OR: [{ isSystem: true }, { companyId }] },
      include: {
        items: { include: { permission: { select: { key: true } } } },
      },
    });
    return sets.flatMap((s) =>
      s.items.map((i) => ({ key: i.permission.key, scope: i.scope })),
    );
  }

  private snapshot(role: Awaited<ReturnType<RolesService['findOne']>>) {
    return {
      name: role.name,
      defaultScope: role.defaultScope,
      permissions: role.rolePermissions.map((rp) => ({
        permissionKey: rp.permission.key,
        scope: rp.scope,
      })),
      permissionSetIds: role.rolePermissionSets.map((rs) => rs.setId),
    };
  }

  private async writeRolePermissions(
    tx: Prisma.TransactionClient,
    roleId: string,
    items: RolePermissionAssignmentDto[],
    defaultScope: PermissionScope,
  ) {
    if (!items.length) return;
    const keys = items.map((i) => i.permissionKey);
    const perms = await tx.permission.findMany({
      where: { key: { in: keys } },
    });
    const byKey = new Map(perms.map((p) => [p.key, p.id]));
    const missing = keys.filter((k) => !byKey.has(k));
    if (missing.length) {
      throw new BadRequestException(
        `Unknown permission keys: ${missing.join(', ')}`,
      );
    }

    await tx.rolePermission.createMany({
      data: items.map((i) => ({
        roleId,
        permissionId: byKey.get(i.permissionKey)!,
        scope: i.scope ?? defaultScope,
      })),
      skipDuplicates: true,
    });
  }

  private async attachPermissionSets(
    tx: Prisma.TransactionClient,
    roleId: string,
    setIds: string[],
    companyId: string,
  ) {
    const sets = await tx.permissionSet.findMany({
      where: {
        id: { in: setIds },
        OR: [{ isSystem: true }, { companyId }],
      },
      select: { id: true },
    });
    const valid = new Set(sets.map((s) => s.id));
    const invalid = setIds.filter((s) => !valid.has(s));
    if (invalid.length) {
      throw new BadRequestException(
        `Permission sets not found: ${invalid.join(', ')}`,
      );
    }
    await tx.rolePermissionSet.createMany({
      data: setIds.map((setId) => ({ roleId, setId })),
      skipDuplicates: true,
    });
  }

  private async log(
    tx: Prisma.TransactionClient,
    companyId: string,
    actor: RoleActor,
    action: string,
    roleId: string,
    before: unknown,
    after: unknown,
  ) {
    await writeAuditEvent(tx, {
      companyId,
      actorId: actor.actorId,
      action,
      refType: 'role',
      refId: roleId,
      before,
      after,
      ip: actor.ip,
    });
    await tx.activityLog.create({
      data: {
        companyId,
        userId: actor.actorId ?? undefined,
        action,
        module: 'iam',
        details: { roleId } as Prisma.InputJsonValue,
        ipAddress: actor.ip,
      },
    });
  }

  private fullInclude() {
    return {
      _count: { select: { userRoles: true } },
      rolePermissions: { include: { permission: true } },
      rolePermissionSets: {
        include: {
          set: { include: { items: { include: { permission: true } } } },
        },
      },
    } as const;
  }
}
