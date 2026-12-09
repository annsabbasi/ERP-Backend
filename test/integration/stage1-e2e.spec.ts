import { PrismaClient } from '@prisma/client';
import { bootstrap, caller, Caller, Harness, removeUsers } from './harness';

/**
 * Stage 1 end to end, as one story. Each step builds on the one before, so a
 * failure stops the story where it broke. The ids of the records it makes and
 * of the audit entries it leaves are printed at the end.
 */
describe('Stage 1 end to end', () => {
  let h: Harness;
  let prisma: PrismaClient;
  let call: Caller;
  let platform: string;
  const stamp = Date.now();
  const email = `s1-e2e-${stamp}@demo.com`;
  const FIRST = 'Story-Pass9';
  const SECOND = 'Story-Pass10';
  const record: Record<string, string> = {};
  const auditIds: string[] = [];
  let savedSecurity: { key: string; value: unknown }[] = [];

  let userId = '';
  let groupId = '';
  let alertId = '';
  let seriesId = '';
  let managerId = '';

  const asPlatform = (
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
    path: string,
    body?: unknown,
  ) => call(platform, method, path, body, { 'x-company-id': h.companyId });
  const signIn = (password: string) =>
    call(null, 'post', '/auth/login', { email, password, companySlug: 'demo' });

  const audited = async (action: string, refId: string) => {
    const event = await prisma.auditEvent.findFirstOrThrow({
      where: { companyId: h.companyId, action, refId },
      orderBy: { at: 'desc' },
      select: { id: true, action: true, actorId: true },
    });
    auditIds.push(`${event.action} ${event.id}`);
    return event;
  };

  beforeAll(async () => {
    h = await bootstrap();
    prisma = h.prisma;
    call = caller(h.app);
    managerId = h.userId;
    const op = await call(null, 'post', '/auth/login', {
      email: 'admin@erp.com',
      password: 'admin123',
    });
    platform = op.body.accessToken;
    savedSecurity = await prisma.companySetting.findMany({
      where: { companyId: h.companyId, group: 'security' },
      select: { key: true, value: true },
    });
  });

  afterAll(async () => {
    if (!h?.prisma) return;
    console.log(
      [
        'Stage 1 end to end — records',
        ...Object.entries(record).map(([k, v]) => `  ${k}: ${v}`),
        'Audit entries',
        ...auditIds.map((a) => `  ${a}`),
      ].join('\n'),
    );
    if (seriesId)
      await prisma.numberingSeries.deleteMany({ where: { id: seriesId } });
    if (alertId)
      await prisma.alertDefinition.deleteMany({ where: { id: alertId } });
    await prisma.notificationPreference.deleteMany({
      where: { userId: managerId, category: 'alert.auth.user_locked_out' },
    });
    await prisma.companySetting.deleteMany({
      where: { companyId: h.companyId, group: 'security' },
    });
    for (const s of savedSecurity) {
      await prisma.companySetting.create({
        data: {
          companyId: h.companyId,
          group: 'security',
          key: s.key,
          value: s.value as object,
        },
      });
    }
    await removeUsers(prisma, userId ? [userId] : []);
    if (groupId) await prisma.userGroup.deleteMany({ where: { id: groupId } });
    await h.close();
  });

  it('1. the platform administrator, inside Demo, creates a user and a group and sets their access', async () => {
    const financials = await prisma.systemModule.findFirstOrThrow({
      where: { slug: 'financials' },
    });
    const created = await asPlatform('post', '/users', {
      name: 'Stage 1 story user',
      email,
      password: FIRST,
      roleType: 'EMPLOYEE',
      moduleIds: [financials.id],
    });
    expect(created.status).toBeLessThan(300);
    userId = created.body.id;
    record.user = `${email} ${userId}`;
    // The operator approves their own grant, with the decision on record.
    expect(
      await prisma.userModule.count({
        where: { userId, moduleId: financials.id },
      }),
    ).toBe(1);

    const group = await asPlatform('post', '/administration/user-groups', {
      code: `S1E${String(stamp).slice(-8)}`,
      name: 'Stage 1 story group',
      memberIds: [userId],
    });
    expect(group.status).toBeLessThan(300);
    groupId = group.body.id;
    record.group = `${group.body.code} ${groupId}`;

    // The group would give everything in Financials; the user's own row says
    // read only. The user's row wins.
    const forGroup = await asPlatform(
      'put',
      '/administration/authorizations/overrides',
      {
        subjectType: 'USER_GROUP',
        subjectId: groupId,
        entries: [{ resourceKey: 'module:financials', level: 'FULL' }],
      },
    );
    expect(forGroup.status).toBe(200);
    const forUser = await asPlatform(
      'put',
      '/administration/authorizations/overrides',
      {
        subjectType: 'USER',
        subjectId: userId,
        entries: [{ resourceKey: 'module:financials', level: 'READ_ONLY' }],
      },
    );
    expect(forUser.status).toBe(200);

    await audited('user.created', userId);
    await audited('userGroup.create', groupId);
    await audited('authorization.overrides_saved', groupId);
    await audited('authorization.overrides_saved', userId);
  });

  it('2. the user signs in and can read Financials but not write', async () => {
    const res = await signIn(FIRST);
    expect(res.status).toBeLessThan(300);
    const perms: string[] = res.body.user.permissions;
    expect(perms).toContain('financials.journal.view:ALL');
    expect(perms.some((p) => p.startsWith('financials.journal.create'))).toBe(
      false,
    );

    const token = res.body.accessToken;
    expect(
      (await call(token, 'get', '/financials/journal-entries')).status,
    ).toBe(200);
    const write = await call(token, 'post', '/financials/journal-entries', {
      postingDate: new Date().toISOString().slice(0, 10),
      lines: [],
    });
    expect(write.status).toBe(403);
  });

  it('3. changing the password ends the other session, which cannot refresh either', async () => {
    const first = (await signIn(FIRST)).body;
    const second = (await signIn(FIRST)).body;

    const changed = await call(
      first.accessToken,
      'post',
      '/auth/change-password',
      {
        currentPassword: FIRST,
        newPassword: SECOND,
      },
    );
    expect(changed.status).toBeLessThan(300);
    expect(
      (await call(changed.body.accessToken, 'get', '/auth/profile')).status,
    ).toBe(200);

    expect(
      (await call(second.accessToken, 'get', '/auth/profile')).status,
    ).toBe(401);
    const back = await call(null, 'post', '/auth/refresh', {
      refreshToken: second.refreshToken,
    });
    expect(back.status).toBe(401);

    expect((await signIn(FIRST)).status).toBe(401);
    expect((await signIn(SECOND)).status).toBeLessThan(300);
    await audited('user.password_changed', userId);
  });

  it('4. three wrong passwords lock the user and the subscribed admin is alerted', async () => {
    const policy = await asPlatform(
      'put',
      '/administration/password-administration/policy',
      {
        maxFailedAttempts: 3,
        lockoutMinutes: 15,
      },
    );
    expect(policy.status).toBe(200);
    expect(policy.body.maxFailedAttempts).toBe(3);
    await audited('security.password_policy_saved', 'security');

    const alert = await asPlatform('post', '/administration/alerts', {
      name: `Stage 1 lockouts ${stamp}`,
      eventKey: 'auth.user_locked_out',
      recipientIds: [managerId],
    });
    expect(alert.status).toBeLessThan(300);
    alertId = alert.body.id;
    record.alert = `${alert.body.name} ${alertId}`;
    await prisma.notificationPreference.upsert({
      where: {
        userId_category_channel: {
          userId: managerId,
          category: 'alert.auth.user_locked_out',
          channel: 'EMAIL',
        },
      },
      update: { enabled: true, digest: 'IMMEDIATE' },
      create: {
        userId: managerId,
        category: 'alert.auth.user_locked_out',
        channel: 'EMAIL',
        enabled: true,
        digest: 'IMMEDIATE',
      },
    });

    for (let i = 0; i < 3; i++)
      expect((await signIn('Wrong-Pass9')).status).toBe(401);
    const refused = await signIn(SECOND);
    expect(refused.status).toBe(401);
    expect(String(refused.body.message)).toMatch(/locked until/i);
    await audited('user.locked_out', userId);

    const inbox = await h.api('get', '/administration/alerts/inbox');
    expect(inbox.status).toBe(200);
    const mine = inbox.body.filter((i: any) => i.subject.includes(email));
    expect(mine).toHaveLength(1);
    record.alertInstance = mine[0].id;

    const mail = await prisma.notification.findFirstOrThrow({
      where: {
        userId: managerId,
        channel: 'EMAIL',
        category: 'alert.auth.user_locked_out',
        subject: { contains: email },
      },
    });
    record.alertEmail = `${mail.id} (${mail.status})`;

    // The lock runs out.
    await prisma.user.update({
      where: { id: userId },
      data: { lockedUntil: new Date(Date.now() - 1000) },
    });
    expect((await signIn(SECOND)).status).toBeLessThan(300);
  });

  it('5. a new numbering series passes the numbering check', async () => {
    const series = await asPlatform(
      'post',
      '/administration/numbering-series',
      {
        documentType: 'journal_entry',
        name: `Stage 1 series ${stamp}`,
        prefix: `S1-${String(stamp).slice(-6)}-`,
        firstNumber: 1,
        nextNumber: 1,
        lastNumber: 999_999,
        digits: 6,
      },
    );
    expect(series.status).toBeLessThan(300);
    seriesId = series.body.id;
    record.series = `${series.body.name} ${seriesId} (${series.body.prefix}000001)`;
    await audited('numberingSeries.create', seriesId);

    const check = await asPlatform(
      'get',
      '/administration/numbering-series/check',
    );
    expect(check.status).toBe(200);
    expect(
      check.body.issues.filter((i: any) => i.seriesId === seriesId),
    ).toEqual([]);

    const utility = await asPlatform(
      'post',
      '/administration/utilities/check-document-numbering',
      {},
    );
    expect(utility.status).toBeLessThan(300);
    expect(
      utility.body.seriesIssues.filter((i: any) => i.seriesId === seriesId),
    ).toEqual([]);
  });
});
