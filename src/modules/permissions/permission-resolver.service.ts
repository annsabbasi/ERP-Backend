import { Injectable } from '@nestjs/common';
import {
  AuthorizationLevel,
  AuthorizationSubjectType,
  PermissionScope,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  isPlatformOnlyKey,
  PERMISSION_CATALOG,
  PermissionDef,
} from './permission-catalog';

export interface ResolvedPermission {
  key: string;
  scope: PermissionScope;
}

export const SCOPE_ORDER: Record<PermissionScope, number> = {
  OWN: 0,
  DEPARTMENT: 1,
  BRANCH: 2,
  ALL: 3,
};

const LEVEL_ORDER: Record<AuthorizationLevel, number> = {
  NONE: 0,
  READ_ONLY: 1,
  FULL: 2,
};

export const MODULE_NODE_PREFIX = 'module:';
export const CUSTOM_RESOURCE_PREFIX = 'custom.';

export interface OverrideRow {
  subjectType: AuthorizationSubjectType;
  subjectId: string;
  resourceKey: string;
  level: AuthorizationLevel;
  scope: PermissionScope;
}

export function isViewAction(action: string): boolean {
  return action === 'view' || action.startsWith('view_');
}

/** The keys a custom authorization contributes: Read Only gives view, Full adds update. */
export function customAuthorizationDefs(
  code: string,
  name: string,
): PermissionDef[] {
  const resource = `${CUSTOM_RESOURCE_PREFIX}${code}`;
  return [
    {
      key: `${resource}.view`,
      resource,
      action: 'view',
      moduleSlug: 'administration',
      description: `View: ${name}`,
    },
    {
      key: `${resource}.update`,
      resource,
      action: 'update',
      moduleSlug: 'administration',
      description: `Full: ${name}`,
    },
  ];
}

function specificity(resourceKey: string, def: PermissionDef): number {
  if (resourceKey === def.resource) return 2;
  if (resourceKey === `${MODULE_NODE_PREFIX}${def.moduleSlug}`) return 1;
  return 0;
}

function mostSpecific(
  rows: OverrideRow[],
  def: PermissionDef,
): OverrideRow | undefined {
  let best: OverrideRow | undefined;
  let bestRank = 0;
  for (const r of rows) {
    const rank = specificity(r.resourceKey, def);
    if (rank > bestRank) {
      best = r;
      bestRank = rank;
    }
  }
  return best;
}

/**
 * Applies General Authorizations on top of the role-derived permissions.
 *
 *   • A user's own row beats every group row; among groups the most generous
 *     level wins (then the broadest scope).
 *   • Within one subject, a row on the resource beats a row on its module.
 *   • NONE removes the key, READ_ONLY keeps only view keys, FULL grants.
 *   • A grant never reaches a module the company has not enabled, and nothing
 *     here touches platform-only keys.
 */
export function applyOverrides(
  base: Map<string, PermissionScope>,
  overrides: OverrideRow[],
  catalog: PermissionDef[],
  enabledModules: Set<string>,
): Map<string, PermissionScope> {
  const out = new Map(base);
  const userRows = overrides.filter(
    (o) => o.subjectType === AuthorizationSubjectType.USER,
  );
  const groupIds = [
    ...new Set(
      overrides
        .filter((o) => o.subjectType === AuthorizationSubjectType.USER_GROUP)
        .map((o) => o.subjectId),
    ),
  ];

  for (const def of catalog) {
    if (isPlatformOnlyKey(def.key)) continue;

    let row = mostSpecific(userRows, def);
    if (!row) {
      for (const gid of groupIds) {
        const candidate = mostSpecific(
          overrides.filter(
            (o) =>
              o.subjectType === AuthorizationSubjectType.USER_GROUP &&
              o.subjectId === gid,
          ),
          def,
        );
        if (!candidate) continue;
        if (
          !row ||
          LEVEL_ORDER[candidate.level] > LEVEL_ORDER[row.level] ||
          (candidate.level === row.level &&
            SCOPE_ORDER[candidate.scope] > SCOPE_ORDER[row.scope])
        ) {
          row = candidate;
        }
      }
    }
    if (!row) continue;

    const grants =
      row.level === AuthorizationLevel.FULL ||
      (row.level === AuthorizationLevel.READ_ONLY && isViewAction(def.action));
    if (grants && enabledModules.has(def.moduleSlug)) {
      out.set(def.key, row.scope);
    } else {
      out.delete(def.key);
    }
  }
  return out;
}

/**
 * Walks a user's roles and merges:
 *   • direct RolePermission rows (key + scope)
 *   • PermissionSets attached to those roles (each yields key + scope per item)
 * then applies General Authorizations (applyOverrides).
 *
 * Per key it keeps the broadest scope held. The result is what is embedded in
 * the access token and what the effective-permissions endpoint returns.
 */
const ENCODED_CACHE_TTL_MS = 5 * 60_000;
const ENCODED_CACHE_MAX = 5_000;

@Injectable()
export class PermissionResolverService {
  /**
   * Resolved permissions by user and authzVersion. Every change to a user's
   * access bumps the version, so a hit is never stale; the TTL only bounds
   * anything that changes without one (a deploy that edits a system set).
   */
  private readonly encodedCache = new Map<
    string,
    { encoded: string[]; at: number }
  >();

  constructor(private readonly prisma: PrismaService) {}

  /**
   * What the guards check a request against. Permissions are no longer
   * carried in the access token: with a few hundred keys the token outgrew
   * the 16 KB request-header limit and every request failed with 431.
   */
  async encodedFor(userId: string, authzVersion: number): Promise<string[]> {
    const key = `${userId}:${authzVersion}`;
    const hit = this.encodedCache.get(key);
    if (hit && Date.now() - hit.at < ENCODED_CACHE_TTL_MS) return hit.encoded;
    const encoded = this.encode(await this.resolveForUser(userId));
    if (this.encodedCache.size >= ENCODED_CACHE_MAX) {
      const oldest = this.encodedCache.keys().next().value;
      if (oldest !== undefined) this.encodedCache.delete(oldest);
    }
    this.encodedCache.set(key, { encoded, at: Date.now() });
    return encoded;
  }

  async resolveForUser(userId: string): Promise<ResolvedPermission[]> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userGroupMemberships: {
          where: { group: { isActive: true } },
          select: { groupId: true },
        },
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: { permission: { select: { key: true } } },
                },
                rolePermissionSets: {
                  include: {
                    set: {
                      include: {
                        items: {
                          include: { permission: { select: { key: true } } },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
    if (!user) return [];

    // Super admins short-circuit with the wildcard.
    if (user.isSuperAdmin) {
      return [{ key: '*', scope: PermissionScope.ALL }];
    }

    const merged = new Map<string, PermissionScope>();
    const upgrade = (key: string, scope: PermissionScope) => {
      const current = merged.get(key);
      if (!current || SCOPE_ORDER[scope] > SCOPE_ORDER[current]) {
        merged.set(key, scope);
      }
    };

    for (const ur of user.userRoles) {
      for (const rp of ur.role.rolePermissions) {
        upgrade(rp.permission.key, rp.scope);
      }
      for (const rps of ur.role.rolePermissionSets) {
        for (const item of rps.set.items) {
          upgrade(item.permission.key, item.scope);
        }
      }
    }

    const final = user.companyId
      ? await this.withOverrides(
          merged,
          user.id,
          user.companyId,
          user.userGroupMemberships.map((m) => m.groupId),
        )
      : merged;
    return [...final.entries()].map(([key, scope]) => ({ key, scope }));
  }

  /**
   * The keys in `wanted` the actor does not hold at the asked scope or wider.
   * Used wherever one user hands access to another: nobody passes on more
   * than they have.
   */
  async missingForActor(
    actor: { sub: string; isSuperAdmin?: boolean },
    wanted: ResolvedPermission[],
  ): Promise<string[]> {
    if (actor.isSuperAdmin || !wanted.length) return [];
    const held = new Map(
      (await this.resolveForUser(actor.sub)).map((p) => [p.key, p.scope]),
    );
    if (held.has('*')) return [];
    const missing = wanted.filter((w) => {
      const scope = held.get(w.key);
      return !scope || SCOPE_ORDER[scope] < SCOPE_ORDER[w.scope];
    });
    return [...new Set(missing.map((m) => m.key))];
  }

  /** What a set of override rows hands out on its own, before any role. */
  async grantedByOverrides(
    companyId: string,
    rows: OverrideRow[],
  ): Promise<ResolvedPermission[]> {
    if (!rows.length) return [];
    const [catalog, modules] = await Promise.all([
      this.catalogFor(companyId),
      this.enabledModules(companyId),
    ]);
    const granted = applyOverrides(new Map(), rows, catalog, modules);
    return [...granted.entries()].map(([key, scope]) => ({ key, scope }));
  }

  /** Catalog plus the company's custom authorizations: every key an override can touch. */
  async catalogFor(companyId: string): Promise<PermissionDef[]> {
    const custom = await this.prisma.customAuthorization.findMany({
      where: { companyId, isActive: true },
      select: { code: true, name: true },
    });
    return [
      ...PERMISSION_CATALOG,
      ...custom.flatMap((c) => customAuthorizationDefs(c.code, c.name)),
    ];
  }

  async enabledModules(companyId: string): Promise<Set<string>> {
    const rows = await this.prisma.companyModule.findMany({
      where: { companyId, isEnabled: true },
      select: { module: { select: { slug: true } } },
    });
    return new Set(rows.map((r) => r.module.slug));
  }

  private async withOverrides(
    base: Map<string, PermissionScope>,
    userId: string,
    companyId: string,
    groupIds: string[],
  ) {
    const overrides = await this.prisma.authorizationOverride.findMany({
      where: {
        companyId,
        OR: [
          { subjectType: AuthorizationSubjectType.USER, subjectId: userId },
          ...(groupIds.length
            ? [
                {
                  subjectType: AuthorizationSubjectType.USER_GROUP,
                  subjectId: { in: groupIds },
                },
              ]
            : []),
        ],
      },
      select: {
        subjectType: true,
        subjectId: true,
        resourceKey: true,
        level: true,
        scope: true,
      },
    });
    if (!overrides.length) return base;
    const [catalog, modules] = await Promise.all([
      this.catalogFor(companyId),
      this.enabledModules(companyId),
    ]);
    return applyOverrides(base, overrides, catalog, modules);
  }

  /**
   * Encodes resolved permissions for JWT embedding: "key:scope".
   * The PermissionsGuard accepts both bare "key" and "key:scope" required strings.
   */
  encode(resolved: ResolvedPermission[]): string[] {
    return resolved.map((r) => `${r.key}:${r.scope}`);
  }
}
