import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthorizationSubjectType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  TenantCrudService,
  TenantCrudOptions,
} from '../../common/crud/tenant-crud.service';
import { AlertEventKey, fireAlert } from './alerts/alert-events';
import { NotificationsService } from '../notifications/notifications.service';
import { currentRequestContext } from '../../common/context/request-context';
import { PermissionResolverService } from '../permissions/permission-resolver.service';
import { SessionControlService } from '../permissions/session-control.service';

@Injectable()
export class PredefinedTextService extends TenantCrudService {
  protected readonly modelName = 'predefinedText';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Predefined text',
    orderBy: { code: 'asc' },
    searchFields: ['code', 'name', 'text'],
    filterableFields: ['isActive'],
    uniqueBy: ['code'],
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }
}

@Injectable()
export class CountriesService extends TenantCrudService {
  protected readonly modelName = 'country';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Country',
    orderBy: { name: 'asc' },
    searchFields: ['code', 'name'],
    filterableFields: ['isActive'],
    uniqueBy: ['code'],
    include: { regions: { orderBy: { name: 'asc' as const } } },
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async addRegion(
    companyId: string,
    dto: { countryId: string; code: string; name: string },
  ) {
    const cid = this.requireCompany(companyId);
    // Regions hang off a country, so tenant scoping is checked on the parent.
    const country = await this.prisma.country.findFirst({
      where: { id: dto.countryId, companyId: cid },
    });
    if (!country)
      throw new BadRequestException('Country not found in this company');
    return this.prisma.stateRegion.create({
      data: { countryId: dto.countryId, code: dto.code, name: dto.name },
    });
  }

  async removeRegion(companyId: string, regionId: string) {
    const cid = this.requireCompany(companyId);
    const region = await this.prisma.stateRegion.findFirst({
      where: { id: regionId, country: { companyId: cid } },
    });
    if (!region) throw new NotFoundException('Region not found');
    await this.prisma.stateRegion.delete({ where: { id: regionId } });
    return { id: regionId, message: 'Region deleted' };
  }
}

// ─── USER GROUPS ──────────────────────────────────────────────────────────────
@Injectable()
export class UserGroupsService extends TenantCrudService {
  protected readonly modelName = 'userGroup';
  protected readonly options: TenantCrudOptions = {
    entityName: 'User group',
    orderBy: { name: 'asc' },
    searchFields: ['code', 'name'],
    filterableFields: ['isActive'],
    uniqueBy: ['code'],
    include: {
      members: {
        include: {
          user: {
            select: { id: true, name: true, email: true, roleType: true },
          },
        },
      },
    },
  };
  constructor(
    prisma: PrismaService,
    private readonly resolver: PermissionResolverService,
    private readonly sessions: SessionControlService,
  ) {
    super(prisma);
  }

  async create(companyId: string, dto: Record<string, unknown>) {
    const cid = this.requireCompany(companyId);
    const memberIds = (dto.memberIds as string[] | undefined) ?? [];
    await this.assertUsers(cid, memberIds);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const created = await tx.userGroup.create({
          data: {
            companyId: cid,
            code: dto.code as string,
            name: dto.name as string,
            description: (dto.description as string) ?? null,
            isActive: (dto.isActive as boolean) ?? true,
            members: { create: memberIds.map((userId) => ({ userId })) },
          },
          ...this.readArgs(),
        });
        await this.audit(tx, cid, 'create', created.id, null, {
          ...created,
          memberIds,
        });
        return created;
      });
    } catch (e) {
      throw this.translatePrismaError(e, dto);
    }
  }

  async update(companyId: string, id: string, dto: Record<string, unknown>) {
    const cid = this.requireCompany(companyId);
    const before = (await this.findOne(cid, id)) as unknown as {
      isActive: boolean;
      members: { userId: string }[];
    };
    const previous = before.members.map((m) => m.userId);
    const memberIds = dto.memberIds as string[] | undefined;
    if (memberIds) await this.assertUsers(cid, memberIds);

    const reactivated = dto.isActive === true && !before.isActive;
    const joining = reactivated
      ? (memberIds ?? previous)
      : (memberIds ?? []).filter((u) => !previous.includes(u));
    if (joining.length) await this.assertActorHoldsGroupGrants(cid, id);

    const accessChanged =
      !!memberIds ||
      (dto.isActive !== undefined && dto.isActive !== before.isActive);
    try {
      return await this.prisma.$transaction(async (tx) => {
        if (memberIds)
          await tx.userGroupMember.deleteMany({ where: { groupId: id } });
        const updated = await tx.userGroup.update({
          where: { id },
          data: {
            ...(dto.code !== undefined ? { code: dto.code as string } : {}),
            ...(dto.name !== undefined ? { name: dto.name as string } : {}),
            ...(dto.description !== undefined
              ? { description: dto.description as string }
              : {}),
            ...(dto.isActive !== undefined
              ? { isActive: dto.isActive as boolean }
              : {}),
            ...(memberIds
              ? { members: { create: memberIds.map((userId) => ({ userId })) } }
              : {}),
          },
          ...this.readArgs(),
        });
        if (accessChanged) {
          const affected = [...new Set([...previous, ...(memberIds ?? [])])];
          if (affected.length)
            await this.sessions.refreshAccess({ id: { in: affected } }, tx);
        }
        await this.audit(
          tx,
          cid,
          'update',
          id,
          { ...before, memberIds: previous },
          {
            ...updated,
            memberIds: memberIds ?? previous,
          },
        );
        return updated;
      });
    } catch (e) {
      throw this.translatePrismaError(e, dto);
    }
  }

  /** Deleting a group takes its General Authorizations rows with it. */
  async remove(companyId: string, id: string) {
    const cid = this.requireCompany(companyId);
    const before = (await this.findOne(cid, id)) as unknown as {
      members: { userId: string }[];
    };
    const members = before.members.map((m) => m.userId);
    await this.prisma.$transaction(async (tx) => {
      await tx.authorizationOverride.deleteMany({
        where: {
          companyId: cid,
          subjectType: AuthorizationSubjectType.USER_GROUP,
          subjectId: id,
        },
      });
      await tx.userGroup.delete({ where: { id } });
      if (members.length)
        await this.sessions.refreshAccess({ id: { in: members } }, tx);
      await this.audit(
        tx,
        cid,
        'delete',
        id,
        { ...before, memberIds: members },
        null,
      );
    });
    return { id, message: 'User group deleted' };
  }

  /**
   * Putting someone in a group hands them whatever the group's General
   * Authorizations grant, so it needs the same right as granting it directly.
   */
  private async assertActorHoldsGroupGrants(
    companyId: string,
    groupId: string,
  ) {
    const ctx = currentRequestContext();
    if (ctx?.isSuperAdmin) return;
    if (!ctx?.actorId)
      throw new ForbiddenException(
        'Group membership changes need a signed-in user.',
      );
    const rows = await this.prisma.authorizationOverride.findMany({
      where: {
        companyId,
        subjectType: AuthorizationSubjectType.USER_GROUP,
        subjectId: groupId,
      },
      select: {
        subjectType: true,
        subjectId: true,
        resourceKey: true,
        level: true,
        scope: true,
      },
    });
    const granted = await this.resolver.grantedByOverrides(companyId, rows);
    const missing = await this.resolver.missingForActor(
      { sub: ctx.actorId },
      granted,
    );
    if (missing.length) {
      throw new ForbiddenException(
        `This group grants permissions you do not hold yourself, so you cannot add members to it: ${missing.join(', ')}`,
      );
    }
  }

  private async assertUsers(companyId: string, userIds: string[]) {
    if (!userIds.length) return;
    const count = await this.prisma.user.count({
      where: { id: { in: userIds }, companyId },
    });
    if (count !== new Set(userIds).size) {
      throw new BadRequestException(
        'One or more users do not belong to this company.',
      );
    }
  }
}

// ─── USER DEFAULTS ────────────────────────────────────────────────────────────
@Injectable()
export class UserDefaultsService extends TenantCrudService {
  protected readonly modelName = 'userDefaultsGroup';
  protected readonly options: TenantCrudOptions = {
    entityName: 'User defaults group',
    orderBy: { code: 'asc' },
    searchFields: ['code', 'name'],
    uniqueBy: ['code'],
    include: { users: { select: { id: true, name: true, email: true } } },
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async create(companyId: string, dto: Record<string, unknown>) {
    const cid = this.requireCompany(companyId);
    const userIds = (dto.userIds as string[] | undefined) ?? [];
    await this.assertUsers(cid, userIds);
    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const row = await tx.userDefaultsGroup.create({
          data: {
            companyId: cid,
            code: dto.code as string,
            name: dto.name as string,
            defaults: (dto.defaults ?? {}) as Prisma.InputJsonValue,
          },
        });
        if (userIds.length)
          await this.writeAssignment(tx, cid, row.id, userIds);
        await this.audit(tx, cid, 'create', row.id, null, { ...row, userIds });
        return row;
      });
      return this.findOne(cid, created.id);
    } catch (e) {
      throw this.translatePrismaError(e, dto);
    }
  }

  async update(companyId: string, id: string, dto: Record<string, unknown>) {
    const cid = this.requireCompany(companyId);
    const existing = (await this.findOne(cid, id)) as unknown as {
      defaults: Record<string, unknown>;
      users: { id: string }[];
    };
    const userIds = dto.userIds as string[] | undefined;
    if (userIds) await this.assertUsers(cid, userIds);

    try {
      await this.prisma.$transaction(async (tx) => {
        const updated = await tx.userDefaultsGroup.update({
          where: { id },
          data: {
            ...(dto.code !== undefined ? { code: dto.code as string } : {}),
            ...(dto.name !== undefined ? { name: dto.name as string } : {}),
            // Merge so one tab of the window can save without wiping the others.
            ...(dto.defaults !== undefined
              ? {
                  defaults: {
                    ...(existing.defaults ?? {}),
                    ...(dto.defaults as Record<string, unknown>),
                  } as Prisma.InputJsonValue,
                }
              : {}),
          },
        });
        if (userIds) await this.writeAssignment(tx, cid, id, userIds);
        await this.audit(
          tx,
          cid,
          'update',
          id,
          { ...existing, userIds: existing.users.map((u) => u.id) },
          {
            ...updated,
            userIds: userIds ?? existing.users.map((u) => u.id),
          },
        );
      });
    } catch (e) {
      throw this.translatePrismaError(e, dto);
    }
    return this.findOne(cid, id);
  }

  /** Points the listed users at this defaults group, clearing anyone dropped. */
  async assign(companyId: string, groupId: string, userIds: string[]) {
    const cid = this.requireCompany(companyId);
    await this.findOne(cid, groupId);
    await this.assertUsers(cid, userIds);
    await this.prisma.$transaction(async (tx) => {
      await this.writeAssignment(tx, cid, groupId, userIds);
      await this.audit(tx, cid, 'assign', groupId, null, { userIds });
    });
    return { groupId, assigned: userIds.length };
  }

  /** Effective defaults for one user — their group's block, or an empty object. */
  async forUser(companyId: string, userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, companyId },
      include: { userDefaultsGroup: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return {
      userId,
      groupId: user.userDefaultsGroupId,
      groupName: user.userDefaultsGroup?.name ?? null,
      defaults: user.userDefaultsGroup?.defaults ?? {},
    };
  }

  private async writeAssignment(
    tx: Prisma.TransactionClient,
    companyId: string,
    groupId: string,
    userIds: string[],
  ) {
    await tx.user.updateMany({
      where: {
        companyId,
        userDefaultsGroupId: groupId,
        id: { notIn: userIds },
      },
      data: { userDefaultsGroupId: null },
    });
    await tx.user.updateMany({
      where: { companyId, id: { in: userIds } },
      data: { userDefaultsGroupId: groupId },
    });
  }

  private async assertUsers(companyId: string, userIds: string[]) {
    if (!userIds.length) return;
    const count = await this.prisma.user.count({
      where: { id: { in: userIds }, companyId },
    });
    if (count !== new Set(userIds).size) {
      throw new BadRequestException(
        'One or more users do not belong to this company.',
      );
    }
  }
}
// ─── ALERTS ───────────────────────────────────────────────────────────────────
@Injectable()
export class AlertsService extends TenantCrudService {
  protected readonly modelName = 'alertDefinition';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Alert',
    orderBy: { name: 'asc' },
    searchFields: ['name', 'description'],
    filterableFields: ['isActive', 'priority', 'frequency'],
    uniqueBy: ['name'],
    include: {
      subscriptions: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
      _count: { select: { instances: true } },
    },
  };
  constructor(
    prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {
    super(prisma);
  }

  async create(companyId: string, dto: Record<string, unknown>) {
    const cid = this.requireCompany(companyId);
    const recipientIds = (dto.recipientIds as string[] | undefined) ?? [];
    await this.assertRecipients(cid, recipientIds);
    return this.prisma.$transaction(async (tx) => {
      const created = await tx.alertDefinition.create({
        data: {
          companyId: cid,
          name: dto.name as string,
          description: (dto.description as string) ?? null,
          priority: (dto.priority as never) ?? 'NORMAL',
          frequency: 'ON_EVENT',
          eventKey: dto.eventKey as string,
          isActive: (dto.isActive as boolean) ?? true,
          subscriptions: { create: recipientIds.map((userId) => ({ userId })) },
        },
        ...this.readArgs(),
      });
      await this.audit(tx, cid, 'create', created.id, null, created);
      return created;
    });
  }

  async update(companyId: string, id: string, dto: Record<string, unknown>) {
    const cid = this.requireCompany(companyId);
    const before = await this.findOne(cid, id);
    const recipientIds = dto.recipientIds as string[] | undefined;
    if (recipientIds) await this.assertRecipients(cid, recipientIds);

    return this.prisma.$transaction(async (tx) => {
      if (recipientIds)
        await tx.alertSubscription.deleteMany({ where: { alertId: id } });
      const updated = await tx.alertDefinition.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name as string } : {}),
          ...(dto.description !== undefined
            ? { description: dto.description as string }
            : {}),
          ...(dto.priority !== undefined
            ? { priority: dto.priority as never }
            : {}),
          // Choosing an event turns an old timed alert into an event alert.
          ...(dto.eventKey !== undefined
            ? {
                eventKey: dto.eventKey as string,
                frequency: 'ON_EVENT' as const,
                frequencyValue: null,
              }
            : {}),
          ...(dto.isActive !== undefined
            ? { isActive: dto.isActive as boolean }
            : {}),
          ...(recipientIds
            ? {
                subscriptions: {
                  create: recipientIds.map((userId) => ({ userId })),
                },
              }
            : {}),
        },
        ...this.readArgs(),
      });
      await this.audit(tx, cid, 'update', id, before, updated);
      return updated;
    });
  }

  /** Raises an alert instance for every subscriber. Called by event producers. */
  async fire(
    companyId: string,
    eventKey: AlertEventKey,
    subject: string,
    payload?: Record<string, unknown>,
  ) {
    const result = await fireAlert(
      this.prisma,
      companyId,
      eventKey,
      subject,
      payload,
    );
    this.notifications.deliverAfterCommit(result.emailIds);
    return { fired: result.fired };
  }

  private async assertRecipients(companyId: string, userIds: string[]) {
    if (!userIds.length) return;
    const count = await this.prisma.user.count({
      where: { id: { in: userIds }, companyId },
    });
    if (count !== new Set(userIds).size) {
      throw new BadRequestException(
        'One or more recipients do not belong to this company.',
      );
    }
  }

  /** The signed-in user's inbox. */
  inbox(companyId: string, userId: string, unreadOnly = false) {
    return this.prisma.alertInstance.findMany({
      where: {
        userId,
        alert: { companyId },
        ...(unreadOnly ? { readAt: null } : {}),
      },
      include: { alert: { select: { id: true, name: true, priority: true } } },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async markRead(companyId: string, userId: string, instanceIds: string[]) {
    const result = await this.prisma.alertInstance.updateMany({
      // Scoped to the caller so one user cannot clear another's alerts.
      where: { id: { in: instanceIds }, userId, alert: { companyId } },
      data: { readAt: new Date() },
    });
    return { marked: result.count };
  }
}

// ─── SUBSTITUTE AUTHORIZERS ───────────────────────────────────────────────────
@Injectable()
export class SubstituteAuthorizersService extends TenantCrudService {
  protected readonly modelName = 'substituteAuthorizer';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Substitute authorizer',
    orderBy: { validFrom: 'desc' },
    filterableFields: [
      'isActive',
      'templateId',
      'originalUserId',
      'substituteUserId',
    ],
    include: {
      template: { select: { id: true, name: true } },
      original: { select: { id: true, name: true, email: true } },
      substitute: { select: { id: true, name: true, email: true } },
    },
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected beforeWrite(dto: Record<string, unknown>) {
    const out = super.beforeWrite(dto);
    for (const k of ['validFrom', 'validTo']) {
      if (out[k]) out[k] = new Date(out[k] as string);
    }
    if (
      out.validFrom instanceof Date &&
      out.validTo instanceof Date &&
      out.validTo < out.validFrom
    ) {
      throw new BadRequestException('validTo must be on or after validFrom.');
    }
    // A person standing in for themselves is a no-op that silently hides a typo.
    if (out.originalUserId && out.originalUserId === out.substituteUserId) {
      throw new BadRequestException('The substitute must be a different user.');
    }
    return out;
  }

  async create(companyId: string, dto: Record<string, unknown>) {
    await this.assertInCompany(this.requireCompany(companyId), dto);
    return super.create(companyId, dto);
  }

  async update(companyId: string, id: string, dto: Record<string, unknown>) {
    await this.assertInCompany(this.requireCompany(companyId), dto);
    return super.update(companyId, id, dto);
  }

  /** The foreign keys are single-column, so the database alone would accept another company's user or template. */
  private async assertInCompany(
    companyId: string,
    dto: Record<string, unknown>,
  ) {
    const userIds = [dto.originalUserId, dto.substituteUserId].filter(
      (v): v is string => typeof v === 'string' && v !== '',
    );
    if (userIds.length) {
      const count = await this.prisma.user.count({
        where: { id: { in: userIds }, companyId },
      });
      if (count !== new Set(userIds).size) {
        throw new BadRequestException(
          'Both users must belong to this company.',
        );
      }
    }
    if (typeof dto.templateId === 'string' && dto.templateId !== '') {
      const template = await this.prisma.approvalTemplate.findFirst({
        where: { id: dto.templateId, companyId },
      });
      if (!template)
        throw new BadRequestException(
          'Approval template not found in this company.',
        );
    }
  }
}
