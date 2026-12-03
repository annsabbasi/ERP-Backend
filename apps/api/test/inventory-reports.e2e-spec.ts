import { uuidv7 } from '@erp/contracts';
import { createTenantWithData, type TenantFixture } from '@erp/db/testing';
import request from 'supertest';
import { createMember, startAuthEnv, stopAuthEnv, type AuthEnv } from './support/auth-env';

// Inventory reports end to end, over a small day of stock: a receipt, an issue, a transfer still
// on the road, a wastage adjustment and a stock count. Values only with inventory.costs.view;
// CSV only with inventory.reports.export.

let env: AuthEnv;
let a: TenantFixture;
let b: TenantFixture;
let ip = 0;
const server = () => env.app.getHttpServer();
const from = () => `10.14.${Math.floor(++ip / 250)}.${ip % 250}`;
const LONG = 'a long passphrase for tests';
const today = new Date().toISOString().slice(0, 10);
const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

type Member = { membershipId: string; token: string; email: string };

async function member(tenantId: string, grants: string[]): Promise<Member> {
  const email = `r-${uuidv7().slice(-8)}@example.com`;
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
    get: (path: string, accept?: string) => {
      const r = auth(request(server()).get(`/api/v1${path}`));
      return accept ? r.set('Accept', accept) : r;
    },
    post: (path: string, body: object = {}, ifMatch?: string) =>
      auth(request(server()).post(`/api/v1${path}`), ifMatch).send(body),
    put: (path: string, body: object, ifMatch?: string) =>
      auth(request(server()).put(`/api/v1${path}`), ifMatch).send(body),
  };
};

const all = (resource: string, list: string[]) => list.map((x) => `inventory.${resource}.${x}`);
const KEEPER = [
  ...all('units', ['view', 'create', 'update']),
  ...all('warehouses', ['view', 'create', 'update']),
  ...all('items', ['view', 'create', 'update']),
  ...all('stock', ['view', 'receive', 'issue']),
  ...all('transfers', ['view', 'create', 'dispatch']),
  ...all('adjustments', ['view', 'create', 'update', 'post']),
  ...all('counts', ['view', 'create', 'update', 'post']),
  ...all('reports', ['view', 'export']),
  'inventory.costs.view',
];

let keeper: Member;
let viewer: Member;
let store: { id: string };
let shop: { id: string };
let soap: { id: string };
let oil: { id: string };

beforeAll(async () => {
  env = await startAuthEnv('erp_test_inventory_reports');
  a = await createTenantWithData(env.owner, 'alpha');
  b = await createTenantWithData(env.owner, 'bravo');
  await env.owner.query(
    `INSERT INTO platform.tenant_entitlements (tenant_id, feature_key, state, source, changed_by)
     SELECT $1, f, 'on', 'template', $2
     FROM unnest(ARRAY['inventory.stock', 'inventory.valuation', 'inventory.transfers',
                       'inventory.adjustments', 'inventory.counts']) AS f`,
    [a.tenantId, uuidv7()],
  );
  await env.owner.query(
    `INSERT INTO platform.tenant_entitlements (tenant_id, feature_key, state, source, changed_by)
     VALUES ($1, 'inventory.stock', 'on', 'template', $2)`,
    [b.tenantId, uuidv7()],
  );
  keeper = await member(a.tenantId, KEEPER);
  viewer = await member(a.tenantId, ['inventory.reports.view']);
  const k = api(keeper);
  const ea = (await k.post('/inventory/units', { code: 'EA', name: 'Each' }).expect(201)).body;
  store = (await k.post('/inventory/warehouses', { code: 'STORE', name: 'Store' }).expect(201))
    .body;
  shop = (await k.post('/inventory/warehouses', { code: 'SHOP', name: 'Shop' }).expect(201)).body;
  soap = (
    await k
      .post('/inventory/items', { code: 'SOAP', name: 'Soap', type: 'stock', unit_id: ea.id })
      .expect(201)
  ).body;
  oil = (
    await k
      .post('/inventory/items', { code: 'OIL', name: 'Oil', type: 'stock', unit_id: ea.id })
      .expect(201)
  ).body;

  // The day: 100 soap and 10 oil in at 10 and 30, 30 soap sold, 20 sent to the shop (on the
  // road), 5 wasted, and a count that finds 43 where 45 were expected.
  await k
    .post('/inventory/stock/receipts', {
      warehouse_id: store.id,
      lines: [
        { item_id: soap.id, quantity: '100', unit_cost: '10' },
        { item_id: oil.id, quantity: '10', unit_cost: '30' },
      ],
    })
    .expect(201);
  await k
    .post('/inventory/stock/issues', {
      warehouse_id: store.id,
      lines: [{ item_id: soap.id, quantity: '30' }],
    })
    .expect(201);
  const tr = await k
    .post('/inventory/transfers', {
      from_warehouse_id: store.id,
      to_warehouse_id: shop.id,
      lines: [{ item_id: soap.id, quantity: '20' }],
    })
    .expect(201);
  await k
    .post(`/inventory/transfers/${tr.body.id}/dispatch`, {}, tr.headers.etag as string)
    .expect(200);
  const adj = await k
    .post('/inventory/adjustments', {
      warehouse_id: store.id,
      reason: 'wastage',
      lines: [{ item_id: soap.id, quantity: '-5' }],
    })
    .expect(201);
  const sent = await k
    .post(`/inventory/adjustments/${adj.body.id}/submit`, {}, adj.headers.etag as string)
    .expect(200);
  await k
    .post(`/inventory/adjustments/${adj.body.id}/post`, {}, sent.headers.etag as string)
    .expect(200);
  const count = await k
    .post('/inventory/counts', {
      warehouse_id: store.id,
      scope: 'partial',
      item_ids: [soap.id],
      blind: false,
    })
    .expect(201);
  const entered = await k
    .put(
      `/inventory/counts/${count.body.id}/entries`,
      { lines: [{ item_id: soap.id, counted_quantity: '43' }] },
      count.headers.etag as string,
    )
    .expect(200);
  const finished = await k
    .post(`/inventory/counts/${count.body.id}/finish`, {}, entered.headers.etag as string)
    .expect(200);
  await k
    .post(`/inventory/counts/${count.body.id}/post`, {}, finished.headers.etag as string)
    .expect(200);
}, 180_000);

afterAll(async () => {
  await stopAuthEnv(env);
});

describe('inventory reports', () => {
  it('the stock ledger runs the balance from the opening of the period', async () => {
    const r = await api(keeper)
      .get(`/inventory/reports/ledger?item_id=${soap.id}&warehouse_id=${store.id}`)
      .expect(200);
    expect(r.body).toMatchObject({
      item: { code: 'SOAP' },
      unit: { code: 'EA' },
      warehouse: { code: 'STORE' },
      to: today,
      opening: '0',
      closing: '43',
    });
    expect(
      r.body.rows.map((x: { kind: string; quantity: string; balance: string }) => [
        x.kind,
        x.quantity,
        x.balance,
      ]),
    ).toEqual([
      ['receipt', '100', '100'],
      ['issue', '-30', '70'],
      ['transfer_out', '-20', '50'],
      ['adjustment', '-5', '45'],
      ['count', '-2', '43'],
    ]);
    expect(r.body.rows[0]).toMatchObject({
      document_number: expect.stringMatching(/^GR-/),
      unit_cost: '10.00',
    });
    const later = await api(keeper)
      .get(
        `/inventory/reports/ledger?item_id=${soap.id}&warehouse_id=${store.id}&from=${tomorrow}&to=${tomorrow}`,
      )
      .expect(200);
    expect(later.body).toMatchObject({ opening: '43', closing: '43', rows: [] });
    const hidden = await api(viewer)
      .get(`/inventory/reports/ledger?item_id=${soap.id}`)
      .expect(200);
    expect(hidden.body.rows.every((x: { unit_cost: string | null }) => x.unit_cost === null)).toBe(
      true,
    );
    await api(keeper)
      .get(`/inventory/reports/ledger?item_id=${soap.id}&from=${tomorrow}&to=${today}`)
      .expect(400);
  });

  it('valuation totals stock at cost by item or warehouse, and needs inventory.costs.view', async () => {
    const byItem = await api(keeper).get('/inventory/reports/valuation').expect(200);
    // Store: 43 soap × 10 + 10 oil × 30 (+ the test company's own rice); nothing has reached the shop.
    expect(
      byItem.body.rows.filter((x: { key: { code: string } }) =>
        ['SOAP', 'OIL'].includes(x.key.code),
      ),
    ).toEqual([
      expect.objectContaining({
        key: expect.objectContaining({ code: 'SOAP' }),
        quantity: '43',
        average_cost: '10.00',
        value: '430.00',
      }),
      expect.objectContaining({
        key: expect.objectContaining({ code: 'OIL' }),
        quantity: '10',
        value: '300.00',
      }),
    ]);
    const byWarehouse = await api(keeper)
      .get(`/inventory/reports/valuation?group_by=warehouse&warehouse_id=${store.id}`)
      .expect(200);
    expect(byWarehouse.body).toMatchObject({
      rows: [
        expect.objectContaining({
          key: expect.objectContaining({ code: 'STORE' }),
          value: '730.00',
          share_pct: '100.00',
        }),
      ],
      total_value: '730.00',
    });
    const refused = await api(viewer).get('/inventory/reports/valuation').expect(403);
    expect(refused.body.detail).toMatch(/inventory.costs.view/);
  });

  it('movement analysis marks what was issued lately as fast and the rest as non-moving', async () => {
    const r = await api(keeper)
      .get(`/inventory/reports/movement?warehouse_id=${store.id}`)
      .expect(200);
    const soapRow = r.body.rows.find((x: { item: { code: string } }) => x.item.code === 'SOAP');
    const oilRow = r.body.rows.find((x: { item: { code: string } }) => x.item.code === 'OIL');
    expect(soapRow).toMatchObject({
      quantity_in: '100',
      quantity_out: '57',
      on_hand: '43',
      last_issue: today,
      days_since_issue: 0,
      class: 'fast',
    });
    expect(oilRow).toMatchObject({
      quantity_in: '10',
      quantity_out: '0',
      last_issue: null,
      class: 'non_moving',
    });
    expect(r.body.counts.fast).toBe(1);
    await api(keeper).get('/inventory/reports/movement?fast_days=40&slow_days=30').expect(400);
  });

  it('adjustments are totalled by reason', async () => {
    const r = await api(keeper).get('/inventory/reports/adjustments').expect(200);
    expect(r.body.by_reason).toEqual([
      {
        reason: 'wastage',
        documents: 1,
        quantity_added: '0',
        quantity_removed: '5',
        value: '50.00',
      },
    ]);
    expect(r.body.rows).toEqual([
      expect.objectContaining({
        reason: 'wastage',
        item: expect.objectContaining({ code: 'SOAP' }),
        quantity: '-5',
        value: '50.00',
      }),
    ]);
    const hidden = await api(viewer).get('/inventory/reports/adjustments').expect(200);
    expect(hidden.body.by_reason[0].value).toBeNull();
  });

  it('in transit lists what was dispatched and not received', async () => {
    const r = await api(keeper).get('/inventory/reports/in-transit').expect(200);
    expect(r.body).toMatchObject({
      rows: [
        expect.objectContaining({
          document_number: 'TR-000001',
          days_in_transit: 0,
          from_warehouse: expect.objectContaining({ code: 'STORE' }),
          to_warehouse: expect.objectContaining({ code: 'SHOP' }),
          quantity: '20',
          value: '200.00',
        }),
      ],
      total_value: '200.00',
    });
  });

  it('count variances show what counts found different', async () => {
    const r = await api(keeper).get('/inventory/reports/count-variances').expect(200);
    expect(r.body).toMatchObject({
      rows: [
        expect.objectContaining({
          document_number: 'CNT-000001',
          expected: '45',
          counted: '43',
          variance: '-2',
          value: '-20.00',
        }),
      ],
      total_variance_value: '-20.00',
    });
  });

  it('come as CSV for members who may export, and only for them', async () => {
    const csv = await api(keeper).get('/inventory/reports/adjustments', 'text/csv').expect(200);
    expect(csv.headers['content-type']).toMatch(/^text\/csv/);
    expect(csv.headers['content-disposition']).toBe('attachment; filename="stock-adjustments.csv"');
    const lines = csv.text.trim().split('\r\n');
    expect(lines[0]).toBe('Document,Posted,Reason,Warehouse,Item,Quantity,Value');
    expect(lines[1]).toMatch(/^ADJ-000001,.*,wastage,STORE,SOAP,-5,50\.00$/);
    const refused = await api(viewer).get('/inventory/reports/in-transit', 'text/csv').expect(403);
    expect(refused.body.detail).toMatch(/inventory.reports.export/);
  });

  it('stay within the company', async () => {
    const theirs = await member(b.tenantId, ['inventory.reports.view']);
    const r = await api(theirs).get('/inventory/reports/in-transit').expect(200);
    expect(r.body.rows).toEqual([]);
    await api(theirs).get(`/inventory/reports/ledger?item_id=${soap.id}`).expect(400);
  });
});
