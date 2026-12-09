import { PrismaClient, UserRoleType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import {
  isPlatformOnlyKey,
  PERMISSION_CATALOG,
} from '../../src/modules/permissions/permission-catalog';
import { bootstrap, caller, Caller, Harness, removeUsers } from './harness';

/**
 * Stage 1: who may change access, and what ends a session.
 *
 * Every refusal here sits next to a positive control, so a 403 means the rule
 * fired and not that the route is broken. The password-expiry block changes
 * the company policy, which asks every open session in the company to refresh,
 * so it runs last.
 */
describe('Stage 1 security', () => {
  let h: Harness;
  let prisma: PrismaClient;
  let call: Caller;
  let platform: string;
  let platformId: string;
  let limited: { id: string; email: string; token: string };
  let roleId: string;
  const made: string[] = [];
  const stamp = Date.now();
  const PASSWORD = 'Stage1-Pass9';
  const company = () => ({ 'x-company-id': h.companyId });

  const makeUser = async (
    label: string,
    roleType: UserRoleType = 'EMPLOYEE',
    extra: object = {},
  ) => {
    const u = await prisma.user.create({
      data: {
        companyId: h.companyId,
        email: `s1-${label}-${stamp}@demo.com`,
        name: `Stage 1 ${label}`,
        passwordHash: await bcrypt.hash(PASSWORD, 4),
        passwordChangedAt: new Date(),
        roleType,
        ...extra,
      },
      select: { id: true, email: true },
    });
    made.push(u.id);
    return u;
  };

  const signIn = async (email: string, password = PASSWORD) => {
    const res = await call(null, 'post', '/auth/login', {
      email,
      password,
      companySlug: 'demo',
    });
    return res;
  };

  const session = async (email: string, password = PASSWORD) => {
    const res = await signIn(email, password);
    expect(res.status).toBeLessThan(300);
    return res.body as { accessToken: string; refreshToken: string; user: any };
  };

  const refresh = (refreshToken: string) =>
    call(null, 'post', '/auth/refresh', { refreshToken });

  beforeAll(async () => {
    h = await bootstrap();
    prisma = h.prisma;
    call = caller(h.app);

    const op = await call(null, 'post', '/auth/login', {
      email: 'admin@erp.com',
      password: 'admin123',
    });
    platform = op.body.accessToken;
    platformId = op.body.user.id;

    // A company admin who holds little: authorization management, and journal
    // entries read-only at department scope.
    const role = await prisma.role.create({
      data: { companyId: h.companyId, name: `Stage 1 limited admin ${stamp}` },
    });
    roleId = role.id;
    const perms = await prisma.permission.findMany({
      where: {
        key: {
          in: [
            'administration.view',
            'administration.authorization.view',
            'administration.authorization.update',
            'financials.journal.view',
          ],
        },
      },
    });
    await prisma.rolePermission.createMany({
      data: perms.map((p) => ({
        roleId,
        permissionId: p.id,
        scope: p.key === 'financials.journal.view' ? 'DEPARTMENT' : 'ALL',
      })),
    });
    const admin = await makeUser('limited-admin', 'COMPANY_ADMIN');
    await prisma.userRole.create({ data: { userId: admin.id, roleId } });
    limited = { ...admin, token: (await session(admin.email)).accessToken };
  });

  afterAll(async () => {
    if (!h?.prisma) return;
    await removeUsers(prisma, made);
    await prisma.role.deleteMany({ where: { id: roleId } });
    await h.close();
  });

  describe('sign-up and company routes', () => {
    it('no longer has a register route', async () => {
      const res = await call(null, 'post', '/auth/register', {
        email: `s1-register-${stamp}@demo.com`,
        password: PASSWORD,
        name: 'x',
      });
      expect(res.status).toBe(404);
    });

    it('answers 404 for another company and 403 for a module switch, even holding every permission', async () => {
      const other = await prisma.company.create({
        data: { name: 'Stage 1 other company', slug: `s1-other-${stamp}` },
      });
      const mod = await prisma.systemModule.findFirstOrThrow({
        where: { slug: 'crm' },
      });
      try {
        expect((await h.api('get', `/companies/${h.companyId}`)).status).toBe(
          200,
        );
        expect((await h.api('get', `/companies/${other.id}`)).status).toBe(404);
        const rebrand = await call(
          h.token,
          'patch',
          `/companies/${other.id}/branding`,
          {
            branding: { primaryColor: '#000000' },
          },
        );
        expect(rebrand.status).toBe(404);
        const own = await call(
          h.token,
          'patch',
          `/companies/${h.companyId}/modules/${mod.id}/toggle`,
          { isEnabled: false },
        );
        expect(own.status).toBe(403);
        const enabled = await prisma.companyModule.findFirstOrThrow({
          where: { companyId: h.companyId, moduleId: mod.id },
        });
        expect(enabled.isEnabled).toBe(true);
      } finally {
        await prisma.company.delete({ where: { id: other.id } });
        await prisma.companyModule.updateMany({
          where: { companyId: h.companyId, moduleId: mod.id },
          data: { isEnabled: true },
        });
      }
    });
  });

  describe('General Authorizations: nobody grants past themselves', () => {
    let target: { id: string; email: string };
    const save = (token: string, subjectId: string, entries: object[]) =>
      call(token, 'put', '/administration/authorizations/overrides', {
        subjectType: 'USER',
        subjectId,
        entries,
      });

    beforeAll(async () => {
      target = await makeUser('target');
    });

    it('refuses an override on yourself', async () => {
      const res = await save(limited.token, limited.id, [
        { resourceKey: 'module:financials', level: 'FULL' },
      ]);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/your own authorizations/);
    });

    it('refuses a level above your own', async () => {
      const res = await save(limited.token, target.id, [
        { resourceKey: 'financials.journal', level: 'FULL' },
      ]);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/financials\.journal\.create/);
    });

    it('refuses a scope above your own', async () => {
      const res = await save(limited.token, target.id, [
        { resourceKey: 'financials.journal', level: 'READ_ONLY', scope: 'ALL' },
      ]);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/financials\.journal\.view/);
    });

    it('allows what you hold, defaulting the scope to yours, and audits it', async () => {
      const res = await save(limited.token, target.id, [
        { resourceKey: 'financials.journal', level: 'READ_ONLY' },
      ]);
      expect(res.status).toBe(200);
      const row = await prisma.authorizationOverride.findFirstOrThrow({
        where: {
          companyId: h.companyId,
          subjectId: target.id,
          resourceKey: 'financials.journal',
        },
      });
      expect(row.scope).toBe('DEPARTMENT');
      const event = await prisma.auditEvent.findFirstOrThrow({
        where: {
          action: 'authorization.overrides_saved',
          refId: target.id,
          actorId: limited.id,
        },
        orderBy: { at: 'desc' },
      });
      expect(event.after).toEqual({
        'financials.journal': 'READ_ONLY:DEPARTMENT',
      });
    });

    it('refuses a platform-only key and never offers one in the tree', async () => {
      const platformResource = PERMISSION_CATALOG.find((d) =>
        isPlatformOnlyKey(d.key),
      )!.resource;
      const res = await save(h.token, target.id, [
        { resourceKey: platformResource, level: 'READ_ONLY' },
      ]);
      expect(res.status).toBe(403);

      const tree = await h.api(
        'get',
        `/administration/authorizations/tree?subjectType=USER&subjectId=${target.id}`,
      );
      expect(tree.status).toBe(200);
      const keys: string[] = tree.body.modules.flatMap((m: any) =>
        m.resources.flatMap((r: any) => r.actions.map((a: any) => a.key)),
      );
      expect(keys.length).toBeGreaterThan(0);
      expect(keys.filter(isPlatformOnlyKey)).toEqual([]);
    });

    it('refuses a module the company has not enabled', async () => {
      // CRM is not used by anything else in this file; switched off briefly.
      const crm = await prisma.systemModule.findFirstOrThrow({
        where: { slug: 'crm' },
      });
      await prisma.companyModule.updateMany({
        where: { companyId: h.companyId, moduleId: crm.id },
        data: { isEnabled: false },
      });
      try {
        const res = await save(h.token, target.id, [
          { resourceKey: 'module:crm', level: 'FULL' },
        ]);
        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/not enabled/);
      } finally {
        await prisma.companyModule.updateMany({
          where: { companyId: h.companyId, moduleId: crm.id },
          data: { isEnabled: true },
        });
      }
    });

    it('keeps Site User to platform administrators, whatever a company role holds', async () => {
      expect(
        (await call(limited.token, 'get', '/platform/site-users')).status,
      ).toBe(403);
      expect((await h.api('get', '/platform/site-users')).status).toBe(403);
      expect((await call(platform, 'get', '/platform/site-users')).status).toBe(
        200,
      );
    });

    it('refuses resetting your own password through the users route', async () => {
      const res = await call(h.token, 'patch', `/users/${h.userId}`, {
        password: 'Another-Pass9',
      });
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Change Password/);
    });
  });

  describe('sessions', () => {
    it('a permission change makes open sessions refresh, without signing out', async () => {
      const u = await makeUser('refresh');
      const s = await session(u.email);
      expect(s.user.permissions).not.toContain('financials.journal.view:ALL');

      const saved = await h.api(
        'put',
        '/administration/authorizations/overrides',
        {
          subjectType: 'USER',
          subjectId: u.id,
          entries: [{ resourceKey: 'module:financials', level: 'READ_ONLY' }],
        },
      );
      expect(saved.status).toBe(200);

      const stale = await call(s.accessToken, 'get', '/auth/profile');
      expect(stale.status).toBe(401);
      expect(stale.body.code).toBe('AUTHZ_STALE');

      const renewed = await refresh(s.refreshToken);
      expect(renewed.status).toBeLessThan(300);
      expect(renewed.body.user.permissions).toContain(
        'financials.journal.view:ALL',
      );
      expect(renewed.body.user.permissions).not.toContain(
        'financials.journal.create:ALL',
      );
      expect(
        (await call(renewed.body.accessToken, 'get', '/auth/profile')).status,
      ).toBe(200);
    });

    it('an admin password reset ends every session and is audited without the password', async () => {
      const u = await makeUser('reset');
      const a = await session(u.email);
      const b = await session(u.email);

      const res = await call(h.token, 'patch', `/users/${u.id}`, {
        password: 'Reset-Pass9x',
      });
      expect(res.status).toBe(200);

      expect((await call(a.accessToken, 'get', '/auth/profile')).status).toBe(
        401,
      );
      expect((await refresh(a.refreshToken)).status).toBe(401);
      expect((await refresh(b.refreshToken)).status).toBe(401);
      expect((await signIn(u.email)).status).toBe(401);
      expect((await signIn(u.email, 'Reset-Pass9x')).status).toBeLessThan(300);

      const event = await prisma.auditEvent.findFirstOrThrow({
        where: { action: 'user.password_reset', refId: u.id },
      });
      expect(event.after).toMatchObject({
        passwordChanged: true,
        sessionsEnded: true,
      });
      expect(JSON.stringify(event)).not.toMatch(/\$2[aby]\$/);
    });

    it('your own password change keeps this session on a fresh token and ends the others', async () => {
      const u = await makeUser('own-change');
      const a = await session(u.email);
      const b = await session(u.email);

      const res = await call(a.accessToken, 'post', '/auth/change-password', {
        currentPassword: PASSWORD,
        newPassword: 'Changed-Pass9',
      });
      expect(res.status).toBeLessThan(300);
      expect(
        (await call(res.body.accessToken, 'get', '/auth/profile')).status,
      ).toBe(200);
      expect((await refresh(res.body.refreshToken)).status).toBeLessThan(300);

      expect((await call(b.accessToken, 'get', '/auth/profile')).status).toBe(
        401,
      );
      expect((await refresh(b.refreshToken)).status).toBe(401);
      expect((await refresh(a.refreshToken)).status).toBe(401);
    });

    it('deactivation ends sessions at once', async () => {
      const u = await makeUser('deactivate');
      const s = await session(u.email);
      const res = await call(h.token, 'patch', `/users/${u.id}`, {
        isActive: false,
      });
      expect(res.status).toBe(200);
      const after = await call(s.accessToken, 'get', '/auth/profile');
      expect(after.status).toBe(401);
      expect(after.body.code).toBe('SESSION_ENDED');
      expect((await refresh(s.refreshToken)).status).toBe(401);
    });

    it('refresh refuses a locked user', async () => {
      const u = await makeUser('locked');
      const s = await session(u.email);
      await prisma.user.update({
        where: { id: u.id },
        data: { lockedUntil: new Date(Date.now() + 10 * 60_000) },
      });
      const after = await call(s.accessToken, 'get', '/auth/profile');
      expect(after.status).toBe(401);
      expect(after.body.code).toBe('SESSION_ENDED');
      expect((await refresh(s.refreshToken)).status).toBe(401);
    });
  });

  describe('Site User', () => {
    it('refuses deactivating yourself', async () => {
      const res = await call(
        platform,
        'patch',
        `/platform/site-users/${platformId}`,
        { isActive: false },
      );
      expect(res.status).toBe(403);
    });

    it('leaves one active when the last two deactivate each other at once', async () => {
      const make = async (n: number) => {
        const res = await call(platform, 'post', '/platform/site-users', {
          name: `Stage 1 site ${n}`,
          email: `s1-site${n}-${stamp}@erp.com`,
          password: 'Site-Admin-Pass9',
        });
        expect(res.status).toBeLessThan(300);
        made.push(res.body.id);
        const signed = await call(null, 'post', '/auth/login', {
          email: res.body.email,
          password: 'Site-Admin-Pass9',
        });
        expect(signed.status).toBeLessThan(300);
        return {
          id: res.body.id as string,
          token: signed.body.accessToken as string,
        };
      };
      const s1 = await make(1);
      const s2 = await make(2);

      const others = await prisma.user.findMany({
        where: {
          isSuperAdmin: true,
          isActive: true,
          deletedAt: null,
          id: { notIn: [s1.id, s2.id] },
        },
        select: { id: true },
      });
      await prisma.user.updateMany({
        where: { id: { in: others.map((o) => o.id) } },
        data: { isActive: false },
      });
      try {
        const results = await Promise.all([
          call(s1.token, 'patch', `/platform/site-users/${s2.id}`, {
            isActive: false,
          }),
          call(s2.token, 'patch', `/platform/site-users/${s1.id}`, {
            isActive: false,
          }),
        ]);
        const statuses = results.map((r) => r.status);
        expect(statuses.filter((s) => s < 300)).toHaveLength(1);
        expect(statuses.filter((s) => s === 403 || s === 401)).toHaveLength(1);
        const active = await prisma.user.count({
          where: { id: { in: [s1.id, s2.id] }, isActive: true },
        });
        expect(active).toBe(1);
      } finally {
        await prisma.user.updateMany({
          where: { id: { in: others.map((o) => o.id) } },
          data: { isActive: true },
        });
      }
    });
  });

  describe('settings, alerts and records', () => {
    it('keeps the security and server print groups out of the generic settings routes', async () => {
      const write = await h.api('put', '/administration/settings', {
        group: 'security',
        values: { passwordMinLength: 4 },
      });
      expect(write.status).toBe(403);
      expect(
        (await h.api('get', '/administration/settings/server_print')).status,
      ).toBe(403);
      const all = await h.api('get', '/administration/settings');
      expect(all.status).toBe(200);
      expect(JSON.stringify(all.body)).not.toMatch(/server_print|passwordEnc/);
    });

    it('lets anyone read their own alert inbox, without the Administration module', async () => {
      const u = await makeUser('inbox');
      const s = await session(u.email);
      const res = await call(
        s.accessToken,
        'get',
        '/administration/alerts/inbox',
      );
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
      expect(
        (await call(s.accessToken, 'get', '/administration/alerts')).status,
      ).toBe(403);
    });

    it('returns my defaults, and none for a platform administrator', async () => {
      const mine = await h.api('get', '/me/defaults');
      expect(mine.status).toBe(200);
      expect(mine.body).toHaveProperty('defaults');
      const op = await call(
        platform,
        'get',
        '/me/defaults',
        undefined,
        company(),
      );
      expect(op.body).toEqual({ groupName: null, defaults: {} });
    });

    it('bounds checklist template steps', async () => {
      const bad = [
        { title: 'Too late', daysFromStart: 5000 },
        { title: 'x'.repeat(201) },
        { title: '' },
      ];
      for (const item of bad) {
        const res = await h.api('post', '/administration/checklist-templates', {
          name: `S1 checklist ${stamp}`,
          items: [item],
        });
        expect(res.status).toBe(400);
      }
      const ok = await h.api('post', '/administration/checklist-templates', {
        name: `S1 checklist ${stamp}`,
        items: [{ title: 'Day one', daysFromStart: 0, category: 'IT' }],
      });
      expect(ok.status).toBeLessThan(300);
      expect(
        (
          await h.api(
            'delete',
            `/administration/checklist-templates/${ok.body.id}`,
          )
        ).status,
      ).toBe(200);
    });

    it('refuses an out-of-range numbering series instead of failing in the database', async () => {
      const res = await h.api('post', '/administration/numbering-series', {
        documentType: 'journal_entry',
        name: `S1 huge ${stamp}`,
        firstNumber: 3_000_000_000,
      });
      expect(res.status).toBe(400);
      const long = await h.api('post', '/administration/numbering-series', {
        documentType: 'journal_entry',
        name: `S1 ${'x'.repeat(200)}`,
      });
      expect(long.status).toBe(400);
    });

    describe('print layouts and additional authorizations', () => {
      let definition: Record<string, unknown>;
      const layouts: string[] = [];

      beforeAll(async () => {
        definition = (
          await h.api('get', '/administration/print-layouts/format')
        ).body.defaultLayout;
      });

      afterAll(async () => {
        await prisma.printLayout.deleteMany({ where: { id: { in: layouts } } });
      });

      it('escapes values in a preview and allows no script', async () => {
        const res = await h.api(
          'post',
          '/administration/print-layouts/preview',
          {
            definition: {
              ...definition,
              blocks: [{ type: 'text', text: '<script>alert(1)</script>' }],
            },
          },
        );
        expect(res.status).toBeLessThan(300);
        expect(res.body.html).not.toMatch(/<script/i);
        expect(res.body.html).toContain('&lt;script&gt;');
        expect(res.body.html).toMatch(/Content-Security-Policy/);
        const unknown = await h.api(
          'post',
          '/administration/print-layouts/preview',
          {
            definition: {
              ...definition,
              blocks: [{ type: 'html', html: '<b>x</b>' }],
            },
          },
        );
        expect(unknown.status).toBe(400);
      });

      it('duplicates a layout to another document type', async () => {
        const created = await h.api('post', '/administration/print-layouts', {
          documentType: 'journal_entry',
          name: `S1 layout ${stamp}`,
          definition,
        });
        expect(created.status).toBeLessThan(300);
        layouts.push(created.body.id);
        const copy = await h.api(
          'post',
          `/administration/print-layouts/${created.body.id}/duplicate`,
          {
            name: `S1 layout copy ${stamp}`,
            documentType: 'ar_invoice',
          },
        );
        expect(copy.status).toBeLessThan(300);
        layouts.push(copy.body.id);
        expect(copy.body.documentType).toBe('ar_invoice');
        expect(copy.body.definition).toEqual(created.body.definition);
      });

      it('will not delete an additional authorization a layout still requires', async () => {
        const code = `s1_print_${String(stamp).slice(-8)}`;
        expect(
          (
            await h.api('post', '/administration/authorizations/custom', {
              code,
              name: 'Stage 1 print',
              parentKey: 'module:nosuchmodule',
            })
          ).status,
        ).toBe(400);
        const custom = await h.api(
          'post',
          '/administration/authorizations/custom',
          {
            code,
            name: 'Stage 1 print',
            parentKey: 'module:financials',
          },
        );
        expect(custom.status).toBeLessThan(300);

        const layout = await h.api('post', '/administration/print-layouts', {
          documentType: 'journal_entry',
          name: `S1 guarded ${stamp}`,
          definition,
          requiredAuthorization: code,
        });
        expect(layout.status).toBeLessThan(300);
        layouts.push(layout.body.id);

        const refused = await h.api(
          'delete',
          `/administration/authorizations/custom/${custom.body.id}`,
        );
        expect(refused.status).toBe(409);
        expect(refused.body.message).toContain(`S1 guarded ${stamp}`);

        await h.api(
          'delete',
          `/administration/print-layouts/${layout.body.id}`,
        );
        expect(
          (
            await h.api(
              'delete',
              `/administration/authorizations/custom/${custom.body.id}`,
            )
          ).status,
        ).toBe(200);
      });
    });
  });

  // Last: changing expiry asks every open session in the company to refresh,
  // the harness's own included.
  describe('password policy and expiry', () => {
    let saved: { key: string; value: unknown }[] = [];

    beforeAll(async () => {
      saved = await prisma.companySetting.findMany({
        where: { companyId: h.companyId, group: 'security' },
        select: { key: true, value: true },
      });
    });

    afterAll(async () => {
      await prisma.companySetting.deleteMany({
        where: { companyId: h.companyId, group: 'security' },
      });
      for (const s of saved) {
        await prisma.companySetting.create({
          data: {
            companyId: h.companyId,
            group: 'security',
            key: s.key,
            value: s.value as object,
          },
        });
      }
    });

    it('refuses a minimum length below 8', async () => {
      const res = await call(
        platform,
        'put',
        '/administration/password-administration/policy',
        { passwordMinLength: 6 },
        company(),
      );
      expect(res.status).toBe(400);
    });

    it('switching expiry on expires nobody on the spot', async () => {
      const u = await makeUser('expiry-on', 'EMPLOYEE', {
        passwordChangedAt: new Date(Date.now() - 400 * 86_400_000),
      });
      const res = await call(
        platform,
        'put',
        '/administration/password-administration/policy',
        { passwordExpiryDays: 30 },
        company(),
      );
      expect(res.status).toBe(200);
      expect(res.body.expiryStartedAt).toBeTruthy();
      expect((await session(u.email)).user.passwordExpired).toBe(false);
    });

    it('an expired password blocks everything except change-password, profile and logout', async () => {
      const u = await makeUser('expired', 'EMPLOYEE', {
        passwordChangedAt: new Date(Date.now() - 400 * 86_400_000),
      });
      // As if expiry had been switched on a year ago.
      await prisma.companySetting.updateMany({
        where: {
          companyId: h.companyId,
          group: 'security',
          key: 'passwordExpiryStartedAt',
        },
        data: { value: new Date(Date.now() - 365 * 86_400_000).toISOString() },
      });

      const s = await session(u.email);
      expect(s.user.passwordExpired).toBe(true);
      expect((await call(s.accessToken, 'get', '/auth/profile')).status).toBe(
        200,
      );
      for (const path of ['/administration/alerts/inbox', '/me/defaults']) {
        const res = await call(s.accessToken, 'get', path);
        expect(res.status).toBe(403);
        expect(res.body.code).toBe('PASSWORD_EXPIRED');
      }
      // A refresh does not clear it; only a change does.
      const renewed = await refresh(s.refreshToken);
      expect(renewed.body.user.passwordExpired).toBe(true);
      expect(
        (await call(renewed.body.accessToken, 'get', '/me/defaults')).status,
      ).toBe(403);

      const changed = await call(
        renewed.body.accessToken,
        'post',
        '/auth/change-password',
        {
          currentPassword: PASSWORD,
          newPassword: 'Fresh-Pass9',
        },
      );
      expect(changed.status).toBeLessThan(300);
      expect(changed.body.user.passwordExpired).toBe(false);
      expect(
        (await call(changed.body.accessToken, 'get', '/me/defaults')).status,
      ).toBe(200);
    });
  });
});
