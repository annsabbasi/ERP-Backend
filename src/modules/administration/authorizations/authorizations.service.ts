import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuthorizationLevel,
  AuthorizationSubjectType,
  PermissionScope,
  Prisma,
  UserRoleType,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CUSTOM_RESOURCE_PREFIX,
  MODULE_NODE_PREFIX,
  OverrideRow,
  PermissionResolverService,
  ResolvedPermission,
  SCOPE_ORDER,
} from '../../permissions/permission-resolver.service';
import { SessionControlService } from '../../permissions/session-control.service';
import {
  isPlatformOnlyKey,
  PERMISSION_CATALOG,
  PermissionDef,
} from '../../permissions/permission-catalog';
import { writeAuditEvent } from '../../audit/audit-writer';
import { ROLE_RANK } from '../../users/users.service';
import {
  CopyOverridesDto,
  CreateCustomAuthorizationDto,
  OverrideEntryDto,
  SaveOverridesDto,
  UpdateCustomAuthorizationDto,
} from './authorizations.dto';

export interface AuthorizationActor {
  sub: string;
  isSuperAdmin?: boolean;
  roleType?: string;
}

export interface Subject {
  subjectType: AuthorizationSubjectType;
  subjectId: string;
}

const OVERRIDE_SELECT = {
  subjectType: true,
  subjectId: true,
  resourceKey: true,
  level: true,
  scope: true,
} as const;

/**
 * General Authorizations: per-user and per-group overrides on top of roles,
 * and the Additional Authorization Creator's custom keys.
 *
 * What a grantor can do here is bounded by what they hold. The resolver
 * (applyOverrides) decides how rows combine; this service decides which rows
 * may be written.
 */
@Injectable()
export class AuthorizationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly resolver: PermissionResolverService,
    private readonly sessions: SessionControlService,
  ) {}

  // ── Tree ──────────────────────────────────────────────────────────────────
  async tree(companyId: string, actor: AuthorizationActor, subject: Subject) {
    await this.loadSubject(companyId, actor, subject, false);

    const [catalog, enabled, rows, customs, actorHeld, effective] =
      await Promise.all([
        this.resolver.catalogFor(companyId),
        this.enabledModuleRows(companyId),
        this.prisma.authorizationOverride.findMany({
          where: {
            companyId,
            subjectType: subject.subjectType,
            subjectId: subject.subjectId,
          },
          select: OVERRIDE_SELECT,
        }),
        this.prisma.customAuthorization.findMany({
          where: { companyId },
          orderBy: { code: 'asc' },
        }),
        this.heldBy(actor),
        subject.subjectType === AuthorizationSubjectType.USER
          ? this.resolver
              .resolveForUser(subject.subjectId)
              .then((r) => new Map(r.map((p) => [p.key, p.scope])))
          : Promise.resolve(null),
      ]);

    const rowByKey = new Map(rows.map((r) => [r.resourceKey, r]));
    const enabledSlugs = new Set(enabled.map((m) => m.slug));
    const offered = catalog.filter(
      (d) => !isPlatformOnlyKey(d.key) && enabledSlugs.has(d.moduleSlug),
    );

    const modules = enabled
      .map((m) => {
        const defs = offered.filter((d) => d.moduleSlug === m.slug);
        const resources = [...new Set(defs.map((d) => d.resource))].sort();
        return {
          key: `${MODULE_NODE_PREFIX}${m.slug}`,
          label: m.name,
          override: this.rowView(
            rowByKey.get(`${MODULE_NODE_PREFIX}${m.slug}`),
          ),
          resources: resources.map((resource) => ({
            key: resource,
            label: resource,
            override: this.rowView(rowByKey.get(resource)),
            actions: defs
              .filter((d) => d.resource === resource)
              .map((d) => ({
                key: d.key,
                action: d.action,
                description: d.description,
                effective: effective
                  ? (effective.get('*') ?? effective.get(d.key) ?? null)
                  : null,
                grantorHolds: actorHeld
                  ? (actorHeld.get(d.key) ?? null)
                  : PermissionScope.ALL,
              })),
          })),
        };
      })
      .filter((m) => m.resources.length > 0);

    return {
      subject,
      modules,
      custom: customs.map((c) => ({
        id: c.id,
        code: c.code,
        key: `${CUSTOM_RESOURCE_PREFIX}${c.code}`,
        name: c.name,
        parentKey: c.parentKey,
        description: c.description,
        isActive: c.isActive,
        override: this.rowView(
          rowByKey.get(`${CUSTOM_RESOURCE_PREFIX}${c.code}`),
        ),
      })),
    };
  }

  // ── Overrides ─────────────────────────────────────────────────────────────
  async saveOverrides(
    companyId: string,
    actor: AuthorizationActor,
    dto: SaveOverridesDto,
  ) {
    const subject = { subjectType: dto.subjectType, subjectId: dto.subjectId };
    await this.loadSubject(companyId, actor, subject, true);

    const keys = dto.entries.map((e) => e.resourceKey);
    if (new Set(keys).size !== keys.length) {
      throw new BadRequestException(
        'Each node may appear only once in a save.',
      );
    }

    const [catalog, enabled, actorHeld] = await Promise.all([
      this.resolver.catalogFor(companyId),
      this.enabledModuleRows(companyId),
      this.heldBy(actor),
    ]);
    const enabledSlugs = new Set(enabled.map((m) => m.slug));
    for (const entry of dto.entries)
      this.assertNodeAllowed(entry.resourceKey, catalog, enabledSlugs);

    const writes: {
      resourceKey: string;
      level: AuthorizationLevel;
      scope: PermissionScope;
    }[] = [];
    const removals: string[] = [];
    for (const entry of dto.entries) {
      if (entry.level === null) {
        removals.push(entry.resourceKey);
        continue;
      }
      writes.push({
        resourceKey: entry.resourceKey,
        level: entry.level,
        scope: await this.scopeFor(companyId, entry, actorHeld),
      });
    }

    const granting = writes.filter((w) => w.level !== AuthorizationLevel.NONE);
    if (granting.length && actorHeld) {
      const granted = await this.resolver.grantedByOverrides(
        companyId,
        granting.map((w) => ({ ...subject, ...w })),
      );
      const missing = this.missing(actorHeld, granted);
      if (missing.length) {
        throw new ForbiddenException(
          `You cannot grant more than you hold yourself. Not held at that level or scope: ${missing.join(', ')}`,
        );
      }
    }

    const where = {
      companyId,
      subjectType: subject.subjectType,
      subjectId: subject.subjectId,
    };
    await this.prisma.$transaction(
      async (tx) => {
        const before = await tx.authorizationOverride.findMany({
          where,
          select: OVERRIDE_SELECT,
        });
        if (removals.length) {
          await tx.authorizationOverride.deleteMany({
            where: { ...where, resourceKey: { in: removals } },
          });
        }
        for (const w of writes) {
          await tx.authorizationOverride.upsert({
            where: {
              companyId_subjectType_subjectId_resourceKey: {
                ...where,
                resourceKey: w.resourceKey,
              },
            },
            create: { ...where, ...w, grantedById: actor.sub },
            update: { level: w.level, scope: w.scope, grantedById: actor.sub },
          });
        }
        const after = await tx.authorizationOverride.findMany({
          where,
          select: OVERRIDE_SELECT,
        });
        await this.refreshSubject(tx, companyId, subject);
        await writeAuditEvent(tx, {
          companyId,
          actorId: actor.sub,
          action: 'authorization.overrides_saved',
          refType:
            subject.subjectType === AuthorizationSubjectType.USER
              ? 'user'
              : 'userGroup',
          refId: subject.subjectId,
          before: this.auditRows(before),
          after: this.auditRows(after),
        });
      },
      { timeout: 15_000 },
    );

    return this.tree(companyId, actor, subject);
  }

  /**
   * Makes the target's rows the same as the source's. Goes through the same
   * save, so the target is checked and the grantor can only copy what they
   * could have granted by hand.
   */
  async copyOverrides(
    companyId: string,
    actor: AuthorizationActor,
    dto: CopyOverridesDto,
  ) {
    const from = { subjectType: dto.fromType, subjectId: dto.fromId };
    await this.loadSubject(companyId, actor, from, false);
    const [source, target] = await Promise.all([
      this.prisma.authorizationOverride.findMany({
        where: { companyId, subjectType: dto.fromType, subjectId: dto.fromId },
        select: OVERRIDE_SELECT,
      }),
      this.prisma.authorizationOverride.findMany({
        where: { companyId, subjectType: dto.toType, subjectId: dto.toId },
        select: { resourceKey: true },
      }),
    ]);
    const copied = new Set(source.map((r) => r.resourceKey));
    return this.saveOverrides(companyId, actor, {
      subjectType: dto.toType,
      subjectId: dto.toId,
      entries: [
        ...source.map((r) => ({
          resourceKey: r.resourceKey,
          level: r.level,
          scope: r.scope,
        })),
        ...target
          .filter((r) => !copied.has(r.resourceKey))
          .map((r) => ({ resourceKey: r.resourceKey, level: null })),
      ],
    });
  }

  // ── Additional Authorization Creator ──────────────────────────────────────
  listCustom(companyId: string) {
    return this.prisma.customAuthorization.findMany({
      where: { companyId },
      orderBy: { code: 'asc' },
    });
  }

  async createCustom(
    companyId: string,
    actor: AuthorizationActor,
    dto: CreateCustomAuthorizationDto,
  ) {
    this.assertParentKey(dto.parentKey);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const created = await tx.customAuthorization.create({
          data: {
            companyId,
            code: dto.code,
            name: dto.name,
            parentKey: dto.parentKey ?? null,
            description: dto.description ?? null,
            isActive: dto.isActive ?? true,
          },
        });
        await writeAuditEvent(tx, {
          companyId,
          actorId: actor.sub,
          action: 'customAuthorization.create',
          refType: 'customAuthorization',
          refId: created.id,
          after: created,
        });
        return created;
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException(
          `An authorization with code "${dto.code}" already exists.`,
        );
      }
      throw e;
    }
  }

  async updateCustom(
    companyId: string,
    actor: AuthorizationActor,
    id: string,
    dto: UpdateCustomAuthorizationDto,
  ) {
    this.assertParentKey(dto.parentKey);
    const before = await this.findCustom(companyId, id);
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.customAuthorization.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.parentKey !== undefined
            ? { parentKey: dto.parentKey || null }
            : {}),
          ...(dto.description !== undefined
            ? { description: dto.description }
            : {}),
          ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        },
      });
      if (dto.isActive !== undefined && dto.isActive !== before.isActive) {
        await this.sessions.refreshAccess({ companyId }, tx);
      }
      await writeAuditEvent(tx, {
        companyId,
        actorId: actor.sub,
        action: 'customAuthorization.update',
        refType: 'customAuthorization',
        refId: id,
        before,
        after: updated,
      });
      return updated;
    });
  }

  /** Removes the authorization and every General Authorizations row on it. */
  async removeCustom(companyId: string, actor: AuthorizationActor, id: string) {
    const before = await this.findCustom(companyId, id);
    const layouts = await this.prisma.printLayout.findMany({
      where: { companyId, requiredAuthorization: before.code },
      select: { name: true },
      orderBy: { name: 'asc' },
      take: 5,
    });
    if (layouts.length) {
      throw new ConflictException(
        `Print layouts still require this authorization: ${layouts.map((l) => l.name).join(', ')}. Change them first.`,
      );
    }
    await this.prisma.$transaction(async (tx) => {
      const removed = await tx.authorizationOverride.deleteMany({
        where: {
          companyId,
          resourceKey: `${CUSTOM_RESOURCE_PREFIX}${before.code}`,
        },
      });
      await tx.customAuthorization.delete({ where: { id } });
      await this.sessions.refreshAccess({ companyId }, tx);
      await writeAuditEvent(tx, {
        companyId,
        actorId: actor.sub,
        action: 'customAuthorization.delete',
        refType: 'customAuthorization',
        refId: id,
        before: { ...before, overridesRemoved: removed.count },
      });
    });
    return { id, message: 'Authorization deleted' };
  }

  // ── Internal ──────────────────────────────────────────────────────────────
  /**
   * The subject must be in this company. For a write: never the actor
   * themselves, never a platform administrator, and never a user whose role
   * type is above the actor's.
   */
  private async loadSubject(
    companyId: string,
    actor: AuthorizationActor,
    subject: Subject,
    forWrite: boolean,
  ) {
    if (subject.subjectType === AuthorizationSubjectType.USER_GROUP) {
      const group = await this.prisma.userGroup.findFirst({
        where: { id: subject.subjectId, companyId },
      });
      if (!group)
        throw new NotFoundException('User group not found in this company.');
      return;
    }
    const user = await this.prisma.user.findFirst({
      where: { id: subject.subjectId, companyId, deletedAt: null },
      select: { id: true, isSuperAdmin: true, roleType: true },
    });
    if (!user) throw new NotFoundException('User not found in this company.');
    if (!forWrite) return;
    if (user.id === actor.sub) {
      throw new ForbiddenException(
        'You cannot change your own authorizations.',
      );
    }
    if (user.isSuperAdmin) {
      throw new ForbiddenException(
        'Platform administrators are not managed in a company.',
      );
    }
    if (!actor.isSuperAdmin) {
      const own = ROLE_RANK[actor.roleType as UserRoleType] ?? 0;
      if (ROLE_RANK[user.roleType] > own) {
        throw new ForbiddenException(
          'You cannot change the authorizations of a user whose role type is above your own.',
        );
      }
    }
  }

  private assertNodeAllowed(
    resourceKey: string,
    catalog: PermissionDef[],
    enabledSlugs: Set<string>,
  ) {
    if (resourceKey.startsWith(MODULE_NODE_PREFIX)) {
      const slug = resourceKey.slice(MODULE_NODE_PREFIX.length);
      const defs = catalog.filter((d) => d.moduleSlug === slug);
      if (!defs.length)
        throw new BadRequestException(`Unknown module "${slug}".`);
      if (defs.every((d) => isPlatformOnlyKey(d.key))) {
        throw new ForbiddenException(
          `"${resourceKey}" is managed by the platform operator.`,
        );
      }
      if (!enabledSlugs.has(slug)) {
        throw new BadRequestException(
          `Module "${slug}" is not enabled for this company.`,
        );
      }
      return;
    }
    const defs = catalog.filter((d) => d.resource === resourceKey);
    if (!defs.length)
      throw new BadRequestException(`Unknown authorization "${resourceKey}".`);
    if (defs.some((d) => isPlatformOnlyKey(d.key))) {
      throw new ForbiddenException(
        `"${resourceKey}" is managed by the platform operator.`,
      );
    }
    if (!enabledSlugs.has(defs[0].moduleSlug)) {
      throw new BadRequestException(
        `Module "${defs[0].moduleSlug}" is not enabled for this company.`,
      );
    }
  }

  /**
   * An explicit scope is kept as given (the grant check still applies). With
   * none, the row gets the narrowest scope the grantor holds on what it would
   * grant, so a default never reaches past the grantor.
   */
  private async scopeFor(
    companyId: string,
    entry: OverrideEntryDto,
    actorHeld: Map<string, PermissionScope> | null,
  ): Promise<PermissionScope> {
    if (entry.scope) return entry.scope;
    if (!actorHeld || entry.level === AuthorizationLevel.NONE)
      return PermissionScope.ALL;
    const wouldGrant = await this.resolver.grantedByOverrides(companyId, [
      {
        subjectType: AuthorizationSubjectType.USER,
        subjectId: '-',
        resourceKey: entry.resourceKey,
        level: entry.level as AuthorizationLevel,
        scope: PermissionScope.ALL,
      },
    ]);
    let narrowest: PermissionScope = PermissionScope.ALL;
    for (const g of wouldGrant) {
      const held = actorHeld.get(g.key);
      if (held && SCOPE_ORDER[held] < SCOPE_ORDER[narrowest]) narrowest = held;
    }
    return narrowest;
  }

  /** The actor's own keys, or null for a platform administrator (holds everything). */
  private async heldBy(
    actor: AuthorizationActor,
  ): Promise<Map<string, PermissionScope> | null> {
    if (actor.isSuperAdmin) return null;
    const resolved = await this.resolver.resolveForUser(actor.sub);
    if (resolved.some((p) => p.key === '*')) return null;
    return new Map(resolved.map((p) => [p.key, p.scope]));
  }

  private missing(
    held: Map<string, PermissionScope>,
    wanted: ResolvedPermission[],
  ): string[] {
    return wanted
      .filter((w) => {
        const scope = held.get(w.key);
        return !scope || SCOPE_ORDER[scope] < SCOPE_ORDER[w.scope];
      })
      .map((w) => w.key);
  }

  private async refreshSubject(
    tx: Prisma.TransactionClient,
    companyId: string,
    subject: Subject,
  ) {
    if (subject.subjectType === AuthorizationSubjectType.USER) {
      await this.sessions.refreshAccess(
        { id: subject.subjectId, companyId },
        tx,
      );
    } else {
      await this.sessions.refreshAccess(
        {
          companyId,
          userGroupMemberships: { some: { groupId: subject.subjectId } },
        },
        tx,
      );
    }
  }

  private async enabledModuleRows(companyId: string) {
    const rows = await this.prisma.companyModule.findMany({
      where: { companyId, isEnabled: true },
      select: { module: { select: { slug: true, name: true } } },
    });
    return rows
      .map((r) => r.module)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /** A module that exists and is not the platform operator's. */
  private assertParentKey(parentKey: string | undefined) {
    if (!parentKey) return;
    const slug = parentKey.slice(MODULE_NODE_PREFIX.length);
    const defs = PERMISSION_CATALOG.filter((d) => d.moduleSlug === slug);
    if (!defs.length || defs.every((d) => isPlatformOnlyKey(d.key))) {
      throw new BadRequestException(`Unknown module "${slug}".`);
    }
  }

  private async findCustom(companyId: string, id: string) {
    const row = await this.prisma.customAuthorization.findFirst({
      where: { id, companyId },
    });
    if (!row) throw new NotFoundException('Authorization not found.');
    return row;
  }

  private rowView(row: OverrideRow | undefined) {
    return row ? { level: row.level, scope: row.scope } : null;
  }

  private auditRows(rows: OverrideRow[]) {
    return Object.fromEntries(
      rows.map((r) => [r.resourceKey, `${r.level}:${r.scope}`]),
    );
  }
}
