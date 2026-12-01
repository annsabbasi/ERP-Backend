import { uuidv7 } from '@erp/contracts';
import { createTenantWithData, type TenantFixture } from '@erp/db/testing';
import request from 'supertest';
import { createMember, startAuthEnv, stopAuthEnv, type AuthEnv } from './support/auth-env';

// Budget scenarios, distribution methods and the budget end to end: methods whose twelve
// percentages must add up to 100; scenarios per fiscal year with one main one; the budget lines
// spread over the months; changing a method re-spreads its lines; copying a scenario with a
// percentage; filling one from the approved annual budget; versions, permissions, other tenants.

let env: AuthEnv;
let a: TenantFixture;
let b: TenantFixture;
let ip = 0;
const server = () => env.app.getHttpServer();
const from = () => `10.11.${Math.floor(++ip / 250)}.${ip % 250}`;
const LONG = 'a long passphrase for tests';
const YEAR = 2030; // the test company already holds a 2026 scenario and annual budget

type Member = { membershipId: string; token: string; email: string };

async function member(tenantId: string, grants: string[]): Promise<Member> {
  const email = `s-${uuidv7().slice(-8)}@example.com`;
  const { membershipIds } = await createMember(env.owner, email, LONG, [tenantId]);
  const membershipId = membershipIds[0]!;
  const roleId = uuidv7();
  await env.owner.query(
    `INSERT INTO app.roles (id, tenant_id, key, name, origin) VALUES ($1, $2, $3, $3, 'custom')`,
    [roleId, tenantId, `role-${roleId.slice(-8)}`],
  );
  for (const permission of grants) {
    await env.owner.query(
      `INSERT INTO app.role_grants (tenant_id, role_id, permission_key, scope_type) VALUES ($1, $2, $3, 'company')`,
      [tenantId, roleId, permission],
    );
  }
  await env.owner.query(
    `INSERT INTO app.membership_roles (tenant_id, membership_id, role_id) VALUES ($1, $2, $3)`,
    [tenantId, membershipId, roleId],
  );
  const response = await request(server())
    .post('/api/v1/auth/login')
    .set('X-Forwarded-For', from())
    .send({ email, password: LONG })
    .expect(200);
  return { membershipId, email, token: response.body.access_token as string };
}

const api = (m: Member) => {
  const auth = (r: request.Test, ifMatch?: string) => {
    r.set('Authorization', `Bearer ${m.token}`);
    return ifMatch ? r.set('If-Match', ifMatch) : r;
  };
  return {
    get: (path: string) => auth(request(server()).get(`/api/v1${path}`)),
    post: (path: string, body: object = {}, ifMatch?: string) =>
      auth(request(server()).post(`/api/v1${path}`), ifMatch).send(body),
    put: (path: string, body: object, ifMatch?: string) =>
      auth(request(server()).put(`/api/v1${path}`), ifMatch).send(body),
  };
};

const all = (resource: string) =>
  ['view', 'create', 'update', 'delete'].map((x) => `finance.${resource}.${x}`);

const EID = ['8', '8', '8', '8', '8', '8', '8', '8', '8', '8', '10', '10'];

let planner: Member;
let viewer: Member;
let other: Member;
let eid: { id: string };
let main: { id: string };
let alternative: { id: string };
let etag: string;

beforeAll(async () => {
  env = await startAuthEnv('erp_test_budget_scenarios');
  a = await createTenantWithData(env.owner, 'alpha');
  b = await createTenantWithData(env.owner, 'bravo');
  for (const t of [a, b]) {
    await env.owner.query(
      `INSERT INTO platform.tenant_entitlements (tenant_id, feature_key, state, source, changed_by)
       VALUES ($1, 'finance.core', 'on', 'template', $2), ($1, 'finance.budgets', 'on', 'template', $2)`,
      [t.tenantId, uuidv7()],
    );
  }
  planner = await member(a.tenantId, [...all('budget_scenarios'), ...all('distribution_methods')]);
  viewer = await member(a.tenantId, [
    'finance.budget_scenarios.view',
    'finance.distribution_methods.view',
  ]);
  other = await member(b.tenantId, [...all('budget_scenarios'), ...all('distribution_methods')]);
}, 180_000);

afterAll(async () => {
  await stopAuthEnv(env);
});

describe('distribution methods', () => {
  it('need twelve percentages that add up to exactly 100', async () => {
    const short = await api(planner)
      .post('/finance/budget-distribution-methods', {
        code: 'eid-heavy',
        name: 'Eid heavy',
        ratios: [...EID.slice(0, 11), '9.5'],
      })
      .expect(400);
    expect(short.body.errors).toEqual([
      expect.objectContaining({
        field: 'ratios',
        message: 'The months add up to 99.50%; they must add up to 100%',
      }),
    ]);
    const created = await api(planner)
      .post('/finance/budget-distribution-methods', {
        code: 'eid-heavy',
        name: 'Eid heavy',
        ratios: EID,
      })
      .expect(201);
    eid = created.body;
    expect(created.body).toMatchObject({
      code: 'EID-HEAVY',
      ratios: [
        '8.00',
        '8.00',
        '8.00',
        '8.00',
        '8.00',
        '8.00',
        '8.00',
        '8.00',
        '8.00',
        '8.00',
        '10.00',
        '10.00',
      ],
      used_by: 0,
      version: 1,
    });
    await api(planner)
      .post('/finance/budget-distribution-methods', { code: 'EID', name: 'Taken', ratios: EID })
      .expect(409); // EID comes with the test company
  });

  it('are read-only without the permission', async () => {
    await api(viewer).get('/finance/budget-distribution-methods').expect(200);
    await api(viewer)
      .post('/finance/budget-distribution-methods', { code: 'X', name: 'X', ratios: EID })
      .expect(403);
  });
});

describe('scenarios and the budget', () => {
  it('makes the first scenario of a year its main one', async () => {
    const first = await api(planner)
      .post('/finance/budget-scenarios', {
        code: 'main-30',
        name: 'Main budget',
        fiscal_year: YEAR,
      })
      .expect(201);
    main = first.body;
    etag = first.headers.etag as string;
    expect(first.body).toMatchObject({
      code: 'MAIN-30',
      fiscal_year_label: '2030-31',
      is_main: true,
      total: '0.00',
      months: Array(12).fill('0.00'),
      budget_lines: [],
      annual_budget: null,
    });
    const second = await api(planner)
      .post('/finance/budget-scenarios', { code: 'LEAN-30', name: 'Lean year', fiscal_year: YEAR })
      .expect(201);
    alternative = second.body;
    expect(second.body.is_main).toBe(false);
  });

  it('saves the budget lines and spreads each over the months by its method', async () => {
    const saved = await api(planner)
      .put(
        `/finance/budget-scenarios/${main.id}/lines`,
        {
          lines: [
            {
              budget_head_id: a.budgetHeadId,
              department_id: a.departmentId,
              amount: '1200000',
              notes: 'Kitchen salaries',
            },
            {
              budget_head_id: a.budgetHeadId,
              department_id: a.departmentId,
              cost_centre_id: a.costCentreId,
              distribution_method_id: eid.id,
              amount: '1000.50',
            },
          ],
        },
        etag,
      )
      .expect(200);
    etag = saved.headers.etag as string;
    expect(etag).toBe('W/"2"');
    expect(saved.body).toMatchObject({ total: '1201000.50', lines: 2 });
    const [salaries, kitchen] = saved.body.budget_lines;
    expect(salaries).toMatchObject({
      budget_head: { code: 'SAL', kind: 'expense' },
      department: { code: 'KIT' },
      cost_centre: null,
      distribution_method: null,
      amount: '1200000.00',
      months: Array(12).fill('100000.00'),
      notes: 'Kitchen salaries',
    });
    expect(kitchen).toMatchObject({
      cost_centre: { code: 'CC-1' },
      distribution_method: { code: 'EID-HEAVY' },
      months: [...Array(10).fill('80.04'), '100.05', '100.05'],
    });
    expect(saved.body.months[0]).toBe('100080.04');
    expect(saved.body.months[11]).toBe('100100.05');
  });

  it('refuses a line twice, an unknown head, an archived method and a stale version', async () => {
    const twice = await api(planner)
      .put(
        `/finance/budget-scenarios/${main.id}/lines`,
        {
          lines: [
            { budget_head_id: a.budgetHeadId, amount: '1' },
            { budget_head_id: a.budgetHeadId, amount: '2' },
          ],
        },
        etag,
      )
      .expect(400);
    expect(twice.body.errors[0]).toMatchObject({ field: 'lines.1.budget_head_id' });
    const unknown = await api(planner)
      .put(
        `/finance/budget-scenarios/${main.id}/lines`,
        { lines: [{ budget_head_id: b.budgetHeadId, amount: '1' }] },
        etag,
      )
      .expect(400);
    expect(unknown.body.errors).toEqual([
      expect.objectContaining({ field: 'lines.0.budget_head_id' }),
    ]);
    const spare = await api(planner)
      .post('/finance/budget-distribution-methods', {
        code: 'SPARE',
        name: 'Spare',
        ratios: EID,
      })
      .expect(201);
    await api(planner)
      .post(`/finance/budget-distribution-methods/${spare.body.id}/archive`, {}, 'W/"1"')
      .expect(200);
    const archived = await api(planner)
      .put(
        `/finance/budget-scenarios/${main.id}/lines`,
        {
          lines: [
            { budget_head_id: a.budgetHeadId, distribution_method_id: spare.body.id, amount: '1' },
          ],
        },
        etag,
      )
      .expect(400);
    expect(archived.body.errors[0]).toMatchObject({
      field: 'lines.0.distribution_method_id',
    });
    await api(planner)
      .put(`/finance/budget-scenarios/${main.id}/lines`, { lines: [] }, 'W/"1"')
      .expect(412);
    await api(planner).put(`/finance/budget-scenarios/${main.id}/lines`, { lines: [] }).expect(428);
  });

  it('re-spreads every line of a method when its percentages change', async () => {
    const changed = await api(planner)
      .put(
        `/finance/budget-distribution-methods/${eid.id}`,
        { code: 'EID-HEAVY', name: 'Eid heavy', ratios: [...Array(11).fill('0'), '100'] },
        'W/"1"',
      )
      .expect(200);
    expect(changed.body.used_by).toBe(1);
    // The scenario moved on a version, so an edit based on the old one is refused.
    await api(planner)
      .put(`/finance/budget-scenarios/${main.id}/lines`, { lines: [] }, etag)
      .expect(412);
    const scenario = await api(planner).get(`/finance/budget-scenarios/${main.id}`).expect(200);
    etag = scenario.headers.etag as string;
    expect(etag).toBe('W/"3"');
    expect(scenario.body.budget_lines[1].months).toEqual([...Array(11).fill('0.00'), '1000.50']);
  });

  it('copies a scenario with a percentage into another year', async () => {
    const copy = await api(planner)
      .post(`/finance/budget-scenarios/${main.id}/copy`, {
        code: 'MAIN-31',
        name: 'Next year +10%',
        fiscal_year: YEAR + 1,
        ratio: '110',
      })
      .expect(201);
    expect(copy.body).toMatchObject({
      fiscal_year_label: '2031-32',
      is_main: true,
      based_on: { id: main.id, code: 'MAIN-30' },
      ratio: '110.00',
      total: '1321100.55',
      lines: 2,
    });
    expect(copy.body.budget_lines.map((l: { amount: string }) => l.amount)).toEqual([
      '1320000.00',
      '1100.55',
    ]);
  });

  it('has one main scenario per year, which cannot be archived', async () => {
    const refused = await api(planner)
      .post(`/finance/budget-scenarios/${main.id}/archive`, {}, etag)
      .expect(409);
    expect(refused.body.detail).toMatch(/main scenario of 2030-31/);
    const made = await api(planner)
      .post(`/finance/budget-scenarios/${alternative.id}/main`, {}, 'W/"1"')
      .expect(200);
    expect(made.body.is_main).toBe(true);
    const list = await api(planner)
      .get(`/finance/budget-scenarios?fiscal_year=${YEAR}`)
      .expect(200);
    expect(
      list.body.data.map((s: { code: string; is_main: boolean }) => [s.code, s.is_main]),
    ).toEqual([
      ['LEAN-30', true],
      ['MAIN-30', false],
    ]);
    const old = await api(planner).get(`/finance/budget-scenarios/${main.id}`).expect(200);
    await api(planner)
      .post(`/finance/budget-scenarios/${main.id}/archive`, {}, old.headers.etag)
      .expect(200);
  });

  it('fills a scenario from the year’s approved annual budget', async () => {
    const notYet = await api(planner)
      .post(`/finance/budget-scenarios/${alternative.id}/load-annual-budget`, {}, 'W/"2"')
      .expect(409);
    expect(notYet.body.detail).toBe('The annual budget for 2030-31 is not approved yet');
    // An approved 2030 annual budget with two lines for the same department and head.
    const annual = uuidv7();
    const proposal = uuidv7();
    await env.owner.query(
      `INSERT INTO app.budget_proposals (id, tenant_id, fiscal_year, department_id, status, total)
       VALUES ($1, $2, ${YEAR}, $3, 'approved', 900)`,
      [proposal, a.tenantId, a.departmentId],
    );
    await env.owner.query(
      `INSERT INTO app.annual_budgets (id, tenant_id, fiscal_year, status, total) VALUES ($1, $2, ${YEAR}, 'approved', 900)`,
      [annual, a.tenantId],
    );
    for (const amount of [600, 300]) {
      await env.owner.query(
        `INSERT INTO app.annual_budget_lines (id, tenant_id, annual_budget_id, proposal_id, department_id, budget_head_id, amount)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [uuidv7(), a.tenantId, annual, proposal, a.departmentId, a.budgetHeadId, amount],
      );
    }
    const loaded = await api(planner)
      .post(
        `/finance/budget-scenarios/${alternative.id}/load-annual-budget`,
        { distribution_method_id: eid.id },
        'W/"2"',
      )
      .expect(200);
    expect(loaded.body).toMatchObject({
      total: '900.00',
      annual_budget: { id: annual, status: 'approved', total: '900.00' },
      budget_lines: [
        expect.objectContaining({
          department: expect.objectContaining({ code: 'KIT' }),
          distribution_method: expect.objectContaining({ code: 'EID-HEAVY' }),
          amount: '900.00',
        }),
      ],
    });
  });

  it('is read-only without the permission and invisible to another company', async () => {
    await api(viewer).get(`/finance/budget-scenarios/${alternative.id}`).expect(200);
    await api(viewer)
      .put(`/finance/budget-scenarios/${alternative.id}/lines`, { lines: [] }, 'W/"3"')
      .expect(403);
    await api(other).get(`/finance/budget-scenarios/${alternative.id}`).expect(404);
    const theirs = await api(other).get('/finance/budget-scenarios').expect(200);
    expect(theirs.body.data.map((s: { code: string }) => s.code)).toEqual(['MAIN-2026']);
  });

  it('leaves an audit trail', async () => {
    const { rows } = await env.owner.query(
      `SELECT action FROM app.audit_log WHERE record_id = $1 ORDER BY at, id`,
      [main.id],
    );
    expect(rows.map((r: { action: string }) => r.action)).toEqual([
      'budget_scenario.created',
      'budget_scenario.lines_saved',
      'budget_scenario.archived',
    ]);
  });
});
