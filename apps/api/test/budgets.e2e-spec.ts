import { uuidv7 } from '@erp/contracts';
import { createTenantWithData, type TenantFixture } from '@erp/db/testing';
import request from 'supertest';
import { createMember, startAuthEnv, stopAuthEnv, type AuthEnv } from './support/auth-env';

// Budget setup end to end: departments with their head, cost centres, budget heads, a
// department's proposal prepared and submitted by its head, approved or returned by finance,
// and the annual budget that totals the approved proposals and freezes the year once submitted.

let env: AuthEnv;
let a: TenantFixture;
let b: TenantFixture;
let ip = 0;
const server = () => env.app.getHttpServer();
const from = () => `10.8.${Math.floor(++ip / 250)}.${ip % 250}`;
const LONG = 'a long passphrase for tests';
// The fixture company already holds an approved 2026 budget, so these run in 2030.
const YEAR = 2030;

type Member = { membershipId: string; token: string; email: string };

async function member(tenantId: string, grants: [string, string][]): Promise<Member> {
  const email = `b-${uuidv7().slice(-8)}@example.com`;
  const { membershipIds } = await createMember(env.owner, email, LONG, [tenantId]);
  const membershipId = membershipIds[0]!;
  if (grants.length) {
    const roleId = uuidv7();
    await env.owner.query(
      `INSERT INTO app.roles (id, tenant_id, key, name, origin) VALUES ($1, $2, $3, $3, 'custom')`,
      [roleId, tenantId, `role-${roleId.slice(-8)}`],
    );
    for (const [permission, scope] of grants) {
      await env.owner.query(
        `INSERT INTO app.role_grants (tenant_id, role_id, permission_key, scope_type) VALUES ($1, $2, $3, $4)`,
        [tenantId, roleId, permission, scope],
      );
    }
    await env.owner.query(
      `INSERT INTO app.membership_roles (tenant_id, membership_id, role_id) VALUES ($1, $2, $3)`,
      [tenantId, membershipId, roleId],
    );
  }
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
    delete: (path: string, ifMatch?: string) =>
      auth(request(server()).delete(`/api/v1${path}`), ifMatch),
  };
};

const company = (...keys: string[]) => keys.map((k): [string, string] => [k, 'company']);
const own = (...keys: string[]) => keys.map((k): [string, string] => [k, 'own']);

const ORG = ['view', 'create', 'update', 'delete'].flatMap((x) => [
  `core.departments.${x}`,
  `core.cost_centres.${x}`,
]);
const PROPOSE = ['view', 'create', 'update', 'delete', 'submit'].map(
  (x) => `finance.budget_proposals.${x}`,
);

let admin: Member; // sets up departments, cost centres and budget heads
let head: Member; // head of Sales, prepares and submits its proposal
let preparer: Member; // may prepare and submit, but heads no department
let finance: Member; // decides on proposals and the annual budget
let other: Member; // another company

let sales: { id: string };
let itDept: { id: string };
let travel: { id: string };
let salaries: { id: string };
let centre: { id: string };

beforeAll(async () => {
  env = await startAuthEnv('erp_test_budgets');
  a = await createTenantWithData(env.owner, 'alpha');
  b = await createTenantWithData(env.owner, 'bravo');
  for (const t of [a, b]) {
    await env.owner.query(
      `INSERT INTO platform.tenant_entitlements (tenant_id, feature_key, state, source, changed_by)
       VALUES ($1, 'finance.core', 'on', 'template', $2), ($1, 'finance.budgets', 'on', 'template', $2)`,
      [t.tenantId, uuidv7()],
    );
  }
  admin = await member(
    a.tenantId,
    company(
      ...ORG,
      'finance.budget_heads.view',
      'finance.budget_heads.create',
      'finance.budget_heads.update',
      'finance.budget_heads.delete',
    ),
  );
  head = await member(a.tenantId, own(...PROPOSE));
  preparer = await member(a.tenantId, own(...PROPOSE));
  finance = await member(
    a.tenantId,
    company(
      'finance.budget_proposals.view',
      'finance.budget_proposals.approve',
      'finance.budget_proposals.reject',
      'finance.annual_budgets.view',
      'finance.annual_budgets.create',
      'finance.annual_budgets.submit',
      'finance.annual_budgets.approve',
      'finance.annual_budgets.reject',
    ),
  );
  other = await member(
    b.tenantId,
    company(...ORG, 'finance.budget_heads.view', 'finance.budget_proposals.view'),
  );
}, 180_000);

afterAll(async () => {
  await stopAuthEnv(env);
});

describe('departments and their head', () => {
  it('lists the active members who can head a department', async () => {
    const response = await api(admin).get('/admin/departments/members').expect(200);
    const ids = response.body.data.map((m: { id: string }) => m.id);
    expect(ids).toEqual(expect.arrayContaining([head.membershipId, finance.membershipId]));
    expect(ids).not.toContain(other.membershipId);
  });

  it('adds a department with its head and answers with its version', async () => {
    const response = await api(admin)
      .post('/admin/departments', {
        code: 'sales',
        name: 'Sales',
        head_membership_id: head.membershipId,
      })
      .expect(201);
    sales = response.body;
    expect(response.headers.etag).toBe('W/"1"');
    expect(response.body).toMatchObject({
      code: 'SALES',
      name: 'Sales',
      parent: null,
      head: { id: head.membershipId, name: head.email },
      archived_at: null,
      version: 1,
    });
    itDept = (
      await api(admin)
        .post('/admin/departments', { code: 'IT', name: 'Information Technology' })
        .expect(201)
    ).body;
  });

  it('refuses a duplicate code, a head from another company and a parent cycle', async () => {
    const dup = await api(admin)
      .post('/admin/departments', { code: 'SALES', name: 'Sales again' })
      .expect(409);
    expect(dup.body.errors).toEqual([expect.objectContaining({ field: 'code', code: 'unique' })]);

    const stranger = await api(admin)
      .post('/admin/departments', {
        code: 'OPS',
        name: 'Operations',
        head_membership_id: other.membershipId,
      })
      .expect(400);
    expect(stranger.body.errors).toEqual([
      expect.objectContaining({ field: 'head_membership_id' }),
    ]);

    const child = await api(admin)
      .post('/admin/departments', { code: 'SALES-N', name: 'Sales North', parent_id: sales.id })
      .expect(201);
    const cycle = await api(admin)
      .put(
        `/admin/departments/${sales.id}`,
        { code: 'SALES', name: 'Sales', parent_id: child.body.id },
        'W/"1"',
      )
      .expect(400);
    expect(cycle.body.errors).toEqual([expect.objectContaining({ field: 'parent_id' })]);
  });

  it('needs the version read to save, and archives instead of deleting', async () => {
    await api(admin).put(`/admin/departments/${itDept.id}`, { code: 'IT', name: 'IT' }).expect(428);
    await api(admin)
      .put(`/admin/departments/${itDept.id}`, { code: 'IT', name: 'IT' }, 'W/"7"')
      .expect(412);
    const saved = await api(admin)
      .put(`/admin/departments/${itDept.id}`, { code: 'IT', name: 'IT' }, 'W/"1"')
      .expect(200);
    expect(saved.headers.etag).toBe('W/"2"');
    await api(admin).post(`/admin/departments/${itDept.id}/archive`, {}, 'W/"2"').expect(200);
    const active = await api(admin).get('/admin/departments').expect(200);
    expect(active.body.data.map((d: { code: string }) => d.code)).not.toContain('IT');
    const archived = await api(admin).get('/admin/departments?archived=true').expect(200);
    expect(archived.body.data.map((d: { code: string }) => d.code)).toEqual(['IT']);
    await api(admin).post(`/admin/departments/${itDept.id}/restore`, {}, 'W/"3"').expect(200);
  });

  it('keeps each company’s departments to itself', async () => {
    const response = await api(other).get('/admin/departments').expect(200);
    expect(response.body.data.map((d: { code: string }) => d.code)).toEqual(['KIT']);
    await api(other)
      .put(`/admin/departments/${sales.id}`, { code: 'X', name: 'X' }, 'W/"1"')
      .expect(404);
  });

  it('adds a cost centre that belongs to a department', async () => {
    const response = await api(admin)
      .post('/admin/cost-centres', {
        code: 'cc-100',
        name: 'Lahore showroom',
        department_id: sales.id,
      })
      .expect(201);
    centre = response.body;
    expect(response.body).toMatchObject({
      code: 'CC-100',
      department: { id: sales.id, code: 'SALES', name: 'Sales' },
    });
  });
});

describe('budget heads', () => {
  it('adds heads by kind and refuses a duplicate code', async () => {
    travel = (
      await api(admin)
        .post('/finance/budget-heads', { code: 'TRAVEL', name: 'Travel', kind: 'expense' })
        .expect(201)
    ).body;
    salaries = (
      await api(admin)
        .post('/finance/budget-heads', { code: 'SALARY', name: 'Salaries', kind: 'expense' })
        .expect(201)
    ).body;
    await api(admin)
      .post('/finance/budget-heads', { code: 'travel', name: 'Travel 2', kind: 'expense' })
      .expect(409);
    await api(admin)
      .post('/finance/budget-heads', { code: 'X', name: 'X', kind: 'bonus' })
      .expect(400);
    const list = await api(admin).get('/finance/budget-heads').expect(200);
    // SAL comes with the test company.
    expect(list.body.data.map((h: { code: string }) => h.code)).toEqual([
      'SAL',
      'SALARY',
      'TRAVEL',
    ]);
  });

  it('is not reachable without the permission', async () => {
    await api(head).get('/finance/budget-heads').expect(403);
  });
});

describe('a department’s proposal', () => {
  let id: string;

  it('is prepared as a draft with its lines and total', async () => {
    const response = await api(head)
      .post('/finance/budget-proposals', {
        fiscal_year: YEAR,
        department_id: sales.id,
        title: 'Sales budget',
        lines: [
          {
            budget_head_id: travel.id,
            cost_centre_id: centre.id,
            amount: '150000.50',
            justification: 'Dealer visits',
          },
          { budget_head_id: salaries.id, amount: 1200000 },
        ],
      })
      .expect(201);
    id = response.body.id;
    expect(response.headers.etag).toBe('W/"1"');
    expect(response.body).toMatchObject({
      fiscal_year: YEAR,
      fiscal_year_label: '2030-31',
      department: { id: sales.id, code: 'SALES' },
      status: 'draft',
      total: '1350000.50',
      lines: 2,
      department_head: { id: head.membershipId },
      locked: false,
      version: 1,
    });
    expect(response.body.lines_detail).toEqual([
      expect.objectContaining({
        budget_head: expect.objectContaining({ code: 'TRAVEL' }),
        cost_centre: expect.objectContaining({ code: 'CC-100' }),
        amount: '150000.50',
        justification: 'Dealer visits',
      }),
      expect.objectContaining({
        budget_head: expect.objectContaining({ code: 'SALARY' }),
        amount: '1200000.00',
      }),
    ]);
  });

  it('allows one proposal per department and year, and active heads only', async () => {
    const twice = await api(head)
      .post('/finance/budget-proposals', {
        fiscal_year: YEAR,
        department_id: sales.id,
        title: 'Again',
      })
      .expect(409);
    expect(twice.body.errors).toEqual([expect.objectContaining({ field: 'department_id' })]);
    const bad = await api(head)
      .post('/finance/budget-proposals', {
        fiscal_year: YEAR,
        department_id: itDept.id,
        title: 'IT',
        lines: [{ budget_head_id: uuidv7(), amount: '10' }],
      })
      .expect(400);
    expect(bad.body.errors).toEqual([expect.objectContaining({ field: 'lines.0.budget_head_id' })]);
    await api(head)
      .post('/finance/budget-proposals', {
        fiscal_year: YEAR,
        department_id: itDept.id,
        title: 'IT',
        lines: [{ budget_head_id: travel.id, amount: '0' }],
      })
      .expect(400);
  });

  it('replaces its lines on save and recomputes the total', async () => {
    const response = await api(head)
      .put(
        `/finance/budget-proposals/${id}`,
        {
          fiscal_year: YEAR,
          department_id: sales.id,
          title: 'Sales budget 2030-31',
          lines: [
            { budget_head_id: travel.id, cost_centre_id: centre.id, amount: '200000' },
            { budget_head_id: salaries.id, amount: '1200000' },
          ],
        },
        'W/"1"',
      )
      .expect(200);
    expect(response.headers.etag).toBe('W/"2"');
    expect(response.body).toMatchObject({ total: '1400000.00', lines: 2, version: 2 });
  });

  it('is submitted only by the head of its department', async () => {
    // The preparer reaches only what they created, so the head's proposal is not even visible.
    await api(preparer).post(`/finance/budget-proposals/${id}/submit`, {}, 'W/"2"').expect(404);
    const mine = await api(preparer)
      .post('/finance/budget-proposals', {
        fiscal_year: YEAR,
        department_id: itDept.id,
        title: 'IT budget',
        lines: [{ budget_head_id: travel.id, amount: '50000' }],
      })
      .expect(201);
    const refused = await api(preparer)
      .post(`/finance/budget-proposals/${mine.body.id}/submit`, {}, 'W/"1"')
      .expect(403);
    expect(refused.body.detail).toMatch(/no head/);

    const sent = await api(head)
      .post(`/finance/budget-proposals/${id}/submit`, {}, 'W/"2"')
      .expect(200);
    expect(sent.body).toMatchObject({
      status: 'submitted',
      submitted_by: { id: head.membershipId },
      version: 3,
    });
    expect(sent.body.submitted_at).toEqual(expect.any(String));
  });

  it('cannot change while it waits for a decision', async () => {
    await api(head)
      .put(
        `/finance/budget-proposals/${id}`,
        { fiscal_year: YEAR, department_id: sales.id, title: 'Late change', lines: [] },
        'W/"3"',
      )
      .expect(409);
    await api(head).delete(`/finance/budget-proposals/${id}`, 'W/"3"').expect(409);
  });

  it('goes back to the department with the reason, and the head can resubmit', async () => {
    await api(finance).post(`/finance/budget-proposals/${id}/return`, {}, 'W/"3"').expect(400);
    const back = await api(finance)
      .post(`/finance/budget-proposals/${id}/return`, { remark: 'Cut travel to 150k' }, 'W/"3"')
      .expect(200);
    expect(back.body).toMatchObject({
      status: 'returned',
      decision_remark: 'Cut travel to 150k',
      decided_by: { id: finance.membershipId },
    });
    const revised = await api(head)
      .put(
        `/finance/budget-proposals/${id}`,
        {
          fiscal_year: YEAR,
          department_id: sales.id,
          title: 'Sales budget 2030-31',
          lines: [
            { budget_head_id: travel.id, cost_centre_id: centre.id, amount: '150000' },
            { budget_head_id: salaries.id, amount: '1200000' },
          ],
        },
        'W/"4"',
      )
      .expect(200);
    expect(revised.body.total).toBe('1350000.00');
    await api(head).post(`/finance/budget-proposals/${id}/submit`, {}, 'W/"5"').expect(200);
  });

  it('is approved by finance, which sees every department', async () => {
    const list = await api(finance)
      .get(`/finance/budget-proposals?fiscal_year=${YEAR}`)
      .expect(200);
    expect(list.body.data.map((p: { department: { code: string } }) => p.department.code)).toEqual([
      'IT',
      'SALES',
    ]);
    const theirs = await api(head).get('/finance/budget-proposals').expect(200);
    expect(theirs.body.data.map((p: { id: string }) => p.id)).toEqual([id]);

    await api(head).post(`/finance/budget-proposals/${id}/approve`, {}, 'W/"6"').expect(403);
    const approved = await api(finance)
      .post(`/finance/budget-proposals/${id}/approve`, { remark: 'OK' }, 'W/"6"')
      .expect(200);
    expect(approved.body).toMatchObject({ status: 'approved', decision_remark: 'OK', version: 7 });
    await api(finance).post(`/finance/budget-proposals/${id}/approve`, {}, 'W/"7"').expect(409);
  });

  it('is invisible to another company', async () => {
    await api(other).get(`/finance/budget-proposals/${id}`).expect(404);
    const list = await api(other).get(`/finance/budget-proposals?fiscal_year=${YEAR}`).expect(200);
    expect(list.body.data).toEqual([]);
  });

  it('leaves an audit trail', async () => {
    const { rows } = await env.owner.query(
      `SELECT action FROM app.audit_log WHERE record_id = $1 ORDER BY at, id`,
      [id],
    );
    expect(rows.map((r: { action: string }) => r.action)).toEqual([
      'budget_proposal.created',
      'budget_proposal.updated',
      'budget_proposal.submitted',
      'budget_proposal.returned',
      'budget_proposal.updated',
      'budget_proposal.submitted',
      'budget_proposal.approved',
    ]);
  });
});

describe('the annual budget', () => {
  let annual: string;

  it('is created once per fiscal year and totals the approved proposals', async () => {
    const response = await api(finance)
      .post('/finance/annual-budgets', { fiscal_year: YEAR, title: 'Budget 2030-31' })
      .expect(201);
    annual = response.body.id;
    expect(response.body).toMatchObject({
      fiscal_year_label: '2030-31',
      status: 'draft',
      total: '1350000.00',
      departments: [
        expect.objectContaining({
          department: expect.objectContaining({ code: 'SALES' }),
          total: '1350000.00',
        }),
      ],
      heads: expect.arrayContaining([
        expect.objectContaining({
          budget_head: expect.objectContaining({ code: 'TRAVEL' }),
          total: '150000.00',
        }),
        expect.objectContaining({
          budget_head: expect.objectContaining({ code: 'SALARY' }),
          total: '1200000.00',
        }),
      ]),
      not_included: [expect.objectContaining({ status: 'draft', total: '50000.00' })],
    });
    await api(finance)
      .post('/finance/annual-budgets', { fiscal_year: YEAR, title: 'Again' })
      .expect(409);
  });

  it('cannot be submitted while a department’s proposal waits for a decision', async () => {
    const pending = await api(admin)
      .post('/admin/departments', {
        code: 'HR',
        name: 'Human Resources',
        head_membership_id: head.membershipId,
      })
      .expect(201);
    const hr = await api(head)
      .post('/finance/budget-proposals', {
        fiscal_year: YEAR,
        department_id: pending.body.id,
        title: 'HR',
        lines: [{ budget_head_id: salaries.id, amount: '300000' }],
      })
      .expect(201);
    await api(head).post(`/finance/budget-proposals/${hr.body.id}/submit`, {}, 'W/"1"').expect(200);
    const refused = await api(finance)
      .post(`/finance/annual-budgets/${annual}/submit`, {}, 'W/"1"')
      .expect(409);
    expect(refused.body.detail).toMatch(/wait for a decision/);
    await api(finance)
      .post(`/finance/budget-proposals/${hr.body.id}/return`, { remark: 'Next year' }, 'W/"2"')
      .expect(200);
  });

  it('locks the year’s proposals once submitted, and unlocks them when returned', async () => {
    const sent = await api(finance)
      .post(`/finance/annual-budgets/${annual}/submit`, {}, 'W/"1"')
      .expect(200);
    expect(sent.body).toMatchObject({ status: 'submitted', version: 2 });

    const list = await api(head).get(`/finance/budget-proposals?status=draft`).expect(200);
    expect(list.body.data).toEqual([]);
    const mine = await api(preparer).get('/finance/budget-proposals').expect(200);
    const draft = mine.body.data[0];
    const locked = await api(preparer).get(`/finance/budget-proposals/${draft.id}`).expect(200);
    expect(locked.body.locked).toBe(true);
    await api(preparer)
      .put(
        `/finance/budget-proposals/${draft.id}`,
        { fiscal_year: YEAR, department_id: itDept.id, title: 'Too late', lines: [] },
        'W/"1"',
      )
      .expect(409);

    await api(finance).post(`/finance/annual-budgets/${annual}/return`, {}, 'W/"2"').expect(400);
    const back = await api(finance)
      .post(`/finance/annual-budgets/${annual}/return`, { remark: 'Wait for IT' }, 'W/"2"')
      .expect(200);
    expect(back.body).toMatchObject({ status: 'draft', remark: 'Wait for IT' });
    const open = await api(preparer).get(`/finance/budget-proposals/${draft.id}`).expect(200);
    expect(open.body.locked).toBe(false);
  });

  it('is approved and frozen: later changes to proposals cannot move it', async () => {
    await api(finance).post(`/finance/annual-budgets/${annual}/approve`, {}, 'W/"3"').expect(409);
    await api(finance).post(`/finance/annual-budgets/${annual}/submit`, {}, 'W/"3"').expect(200);
    const approved = await api(finance)
      .post(`/finance/annual-budgets/${annual}/approve`, { remark: 'Board approved' }, 'W/"4"')
      .expect(200);
    expect(approved.body).toMatchObject({
      status: 'approved',
      total: '1350000.00',
      approved_by: { id: finance.membershipId },
      remark: 'Board approved',
    });
    const { rows } = await env.owner.query(
      `SELECT count(*)::int AS n, sum(amount)::text AS total FROM app.annual_budget_lines WHERE annual_budget_id = $1`,
      [annual],
    );
    expect(rows[0]).toEqual({ n: 2, total: '1350000.0000' });

    const sales26 = await api(finance)
      .get(`/finance/budget-proposals?department_id=${sales.id}`)
      .expect(200);
    await api(finance)
      .post(
        `/finance/budget-proposals/${sales26.body.data[0].id}/return`,
        { remark: 'Reopen' },
        'W/"7"',
      )
      .expect(409);
    const years = await api(finance).get('/finance/annual-budgets').expect(200);
    expect(years.body.data[0]).toEqual(
      expect.objectContaining({ fiscal_year: YEAR, status: 'approved', total: '1350000.00' }),
    );
  });

  it('a new year starts open', async () => {
    const response = await api(head)
      .post('/finance/budget-proposals', {
        fiscal_year: YEAR + 1,
        department_id: sales.id,
        title: 'Sales 2031-32',
        lines: [{ budget_head_id: travel.id, amount: '10' }],
      })
      .expect(201);
    expect(response.body).toMatchObject({ fiscal_year_label: '2031-32', locked: false });
  });
});
