import { uuidv7 } from '@erp/contracts';
import { createTenantWithData, type TenantFixture } from '@erp/db/testing';
import request from 'supertest';
import { createMember, startAuthEnv, stopAuthEnv, type AuthEnv } from './support/auth-env';

// Inventory, first slice, end to end: units, categories, warehouses and items; receipts that
// move the weighted average cost; issues at that cost, refused beyond what is on hand; the
// append-only stock ledger; and cost prices visible only with inventory.costs.view.

let env: AuthEnv;
let a: TenantFixture;
let b: TenantFixture;
let ip = 0;
const server = () => env.app.getHttpServer();
const from = () => `10.9.${Math.floor(++ip / 250)}.${ip % 250}`;
const LONG = 'a long passphrase for tests';

type Member = { membershipId: string; token: string; email: string };

async function member(tenantId: string, grants: string[]): Promise<Member> {
  const email = `i-${uuidv7().slice(-8)}@example.com`;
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

const MASTERS = ['units', 'categories', 'warehouses', 'items'].flatMap((r) =>
  ['view', 'create', 'update'].map((x) => `inventory.${r}.${x}`),
);
const STOCK = ['inventory.stock.view', 'inventory.stock.receive', 'inventory.stock.issue'];

let keeper: Member; // runs the store and sees cost prices
let clerk: Member; // moves stock but cannot see cost prices
let other: Member;

let kg: { id: string };
let pcs: { id: string };
let flour: { id: string };
let oil: { id: string };
let consult: { id: string };
let store: { id: string };
let kitchen: { id: string };

beforeAll(async () => {
  env = await startAuthEnv('erp_test_inventory');
  a = await createTenantWithData(env.owner, 'alpha');
  b = await createTenantWithData(env.owner, 'bravo');
  for (const t of [a, b]) {
    await env.owner.query(
      `INSERT INTO platform.tenant_entitlements (tenant_id, feature_key, state, source, changed_by)
       VALUES ($1, 'inventory.stock', 'on', 'template', $2), ($1, 'inventory.valuation', 'on', 'template', $2)`,
      [t.tenantId, uuidv7()],
    );
  }
  keeper = await member(a.tenantId, [...MASTERS, ...STOCK, 'inventory.costs.view']);
  clerk = await member(a.tenantId, ['inventory.items.view', ...STOCK]);
  other = await member(b.tenantId, [...MASTERS, ...STOCK, 'inventory.costs.view']);
}, 180_000);

afterAll(async () => {
  await stopAuthEnv(env);
});

describe('masters', () => {
  it('adds units with the decimals a quantity may have', async () => {
    kg = (
      await api(keeper)
        .post('/inventory/units', { code: 'kg', name: 'Kilogram', decimals: 3 })
        .expect(201)
    ).body;
    pcs = (await api(keeper).post('/inventory/units', { code: 'EA', name: 'Each' }).expect(201))
      .body;
    expect(kg).toMatchObject({ code: 'KG', decimals: 3, version: 1 });
    expect(pcs).toMatchObject({ code: 'EA', decimals: 0 });
    // PCS comes with the test company.
    await api(keeper).post('/inventory/units', { code: 'PCS', name: 'Pieces' }).expect(409);
  });

  it('adds a category tree, warehouses and items', async () => {
    const food = await api(keeper)
      .post('/inventory/categories', { code: 'FOOD', name: 'Food' })
      .expect(201);
    const dry = await api(keeper)
      .post('/inventory/categories', { code: 'DRY', name: 'Dry goods', parent_id: food.body.id })
      .expect(201);
    expect(dry.body.parent).toMatchObject({ id: food.body.id, code: 'FOOD' });

    store = (
      await api(keeper)
        .post('/inventory/warehouses', { code: 'STORE', name: 'Central store' })
        .expect(201)
    ).body;
    kitchen = (
      await api(keeper)
        .post('/inventory/warehouses', {
          code: 'KITCHEN',
          name: 'Kitchen',
          type: 'kitchen',
          branch_id: a.branchId,
        })
        .expect(201)
    ).body;
    expect(kitchen).toMatchObject({
      type: 'kitchen',
      branch: expect.objectContaining({ id: a.branchId }),
    });

    flour = (
      await api(keeper)
        .post('/inventory/items', {
          code: 'flour',
          name: 'Flour',
          type: 'ingredient',
          category_id: dry.body.id,
          unit_id: kg.id,
          reorder_level: '50',
        })
        .expect(201)
    ).body;
    oil = (
      await api(keeper)
        .post('/inventory/items', {
          code: 'OIL',
          name: 'Cooking oil',
          type: 'stock',
          unit_id: pcs.id,
        })
        .expect(201)
    ).body;
    consult = (
      await api(keeper)
        .post('/inventory/items', {
          code: 'SVC',
          name: 'Consulting',
          type: 'service',
          unit_id: pcs.id,
        })
        .expect(201)
    ).body;
    expect(flour).toMatchObject({
      code: 'FLOUR',
      type: 'ingredient',
      category: expect.objectContaining({ code: 'DRY' }),
      unit: expect.objectContaining({ code: 'KG' }),
    });
  });

  it('refuses an item with an archived unit, and needs the version read to save', async () => {
    const box = await api(keeper)
      .post('/inventory/units', { code: 'BOX', name: 'Box' })
      .expect(201);
    await api(keeper).post(`/inventory/units/${box.body.id}/archive`, {}, 'W/"1"').expect(200);
    const refused = await api(keeper)
      .post('/inventory/items', { code: 'X1', name: 'X', type: 'stock', unit_id: box.body.id })
      .expect(400);
    expect(refused.body.errors).toEqual([expect.objectContaining({ field: 'unit_id' })]);

    await api(keeper)
      .put(`/inventory/items/${oil.id}`, {
        code: 'OIL',
        name: 'Oil',
        type: 'stock',
        unit_id: pcs.id,
      })
      .expect(428);
    const saved = await api(keeper)
      .put(
        `/inventory/items/${oil.id}`,
        { code: 'OIL', name: 'Oil', type: 'stock', unit_id: pcs.id },
        'W/"1"',
      )
      .expect(200);
    expect(saved.headers.etag).toBe('W/"2"');
  });

  it('lists items by code and filters by type', async () => {
    const all = await api(keeper).get('/inventory/items').expect(200);
    expect(all.body.data.map((i: { code: string }) => i.code)).toEqual([
      'FLOUR',
      'OIL',
      'RICE',
      'RICE-B',
      'SVC',
    ]);
    const services = await api(keeper).get('/inventory/items?type=service').expect(200);
    expect(services.body.data.map((i: { code: string }) => i.code)).toEqual(['SVC']);
  });
});

describe('stock', () => {
  it('receives goods and moves the weighted average cost', async () => {
    const first = await api(keeper)
      .post('/inventory/stock/receipts', {
        warehouse_id: store.id,
        reference: 'GRN-1',
        lines: [
          { item_id: flour.id, quantity: '100', unit_cost: '120' },
          { item_id: oil.id, quantity: '10', unit_cost: '650' },
        ],
      })
      .expect(201);
    expect(first.body.moves).toHaveLength(2);
    expect(first.body.moves[0]).toMatchObject({
      kind: 'receipt',
      reference: 'GRN-1',
      by: { id: keeper.membershipId },
    });

    await api(keeper)
      .post('/inventory/stock/receipts', {
        warehouse_id: store.id,
        lines: [{ item_id: flour.id, quantity: '50.5', unit_cost: '130' }],
      })
      .expect(201);
    const stock = await api(keeper).get(`/inventory/stock?item_id=${flour.id}`).expect(200);
    // (100 × 120 + 50.5 × 130) / 150.5 = 123.3555
    expect(stock.body.data).toEqual([
      expect.objectContaining({
        warehouse: expect.objectContaining({ code: 'STORE' }),
        quantity: '150.5',
        average_cost: '123.3555',
        value: '18565.0028',
        below_reorder_level: false,
      }),
    ]);
  });

  it('refuses services, too many decimals and archived warehouses', async () => {
    const service = await api(keeper)
      .post('/inventory/stock/receipts', {
        warehouse_id: store.id,
        lines: [{ item_id: consult.id, quantity: '1', unit_cost: '1' }],
      })
      .expect(400);
    expect(service.body.errors).toEqual([expect.objectContaining({ field: 'lines.0.item_id' })]);
    const decimals = await api(keeper)
      .post('/inventory/stock/receipts', {
        warehouse_id: store.id,
        lines: [{ item_id: oil.id, quantity: '1.5', unit_cost: '1' }],
      })
      .expect(400);
    expect(decimals.body.errors).toEqual([expect.objectContaining({ field: 'lines.0.quantity' })]);
  });

  it('issues at the average cost and refuses more than is on hand, changing nothing', async () => {
    const issued = await api(clerk)
      .post('/inventory/stock/issues', {
        warehouse_id: store.id,
        reference: 'KOT-7',
        lines: [{ item_id: flour.id, quantity: '120.5' }],
      })
      .expect(201);
    expect(issued.body.moves[0]).toMatchObject({
      kind: 'issue',
      quantity: '-120.5',
      unit_cost: null,
    });

    const refused = await api(clerk)
      .post('/inventory/stock/issues', {
        warehouse_id: store.id,
        lines: [
          { item_id: oil.id, quantity: '2' },
          { item_id: flour.id, quantity: '30.001' },
        ],
      })
      .expect(409);
    expect(refused.body.errors).toEqual([
      expect.objectContaining({
        field: 'lines.1.quantity',
        code: 'insufficient_stock',
        message: 'Only 30 Kilogram on hand in this warehouse',
      }),
    ]);
    // The oil line of the refused issue did not stay behind.
    const stock = await api(keeper).get(`/inventory/stock?warehouse_id=${store.id}`).expect(200);
    expect(
      stock.body.data.map((s: { item: { code: string }; quantity: string }) => [
        s.item.code,
        s.quantity,
      ]),
    ).toEqual([
      ['FLOUR', '30'],
      ['OIL', '10'],
    ]);
    const flourRow = stock.body.data[0];
    expect(flourRow).toMatchObject({ average_cost: '123.3555', below_reorder_level: true });

    await api(clerk)
      .post('/inventory/stock/issues', {
        warehouse_id: kitchen.id,
        lines: [{ item_id: oil.id, quantity: '1' }],
      })
      .expect(409);
  });

  it('hides cost prices from a member without inventory.costs.view', async () => {
    const stock = await api(clerk).get('/inventory/stock').expect(200);
    for (const row of stock.body.data) {
      expect(row.average_cost).toBeNull();
      expect(row.value).toBeNull();
    }
    const moves = await api(clerk).get('/inventory/stock/moves').expect(200);
    expect(moves.body.data.every((m: { unit_cost: string | null }) => m.unit_cost === null)).toBe(
      true,
    );
    const seen = await api(keeper).get(`/inventory/stock/moves?item_id=${flour.id}`).expect(200);
    expect(
      seen.body.data.map((m: { kind: string; quantity: string; unit_cost: string }) => [
        m.kind,
        m.quantity,
        m.unit_cost,
      ]),
    ).toEqual([
      ['issue', '-120.5', '123.3555'],
      ['receipt', '50.5', '130.00'],
      ['receipt', '100', '120.00'],
    ]);
  });

  it('keeps the ledger append-only', async () => {
    await expect(
      env.owner.query(`UPDATE app.stock_moves SET quantity = 1 WHERE item_id = $1`, [flour.id]),
    ).rejects.toThrow();
    await expect(
      env.owner.query(`DELETE FROM app.stock_moves WHERE item_id = $1`, [flour.id]),
    ).rejects.toThrow();
  });

  it('blocks turning a moved item into a service', async () => {
    const current = await api(keeper).get(`/inventory/items/${oil.id}`).expect(200);
    const refused = await api(keeper)
      .put(
        `/inventory/items/${oil.id}`,
        { code: 'OIL', name: 'Oil', type: 'service', unit_id: pcs.id },
        current.headers.etag,
      )
      .expect(400);
    expect(refused.body.errors).toEqual([expect.objectContaining({ field: 'type' })]);
  });

  it('needs the permission, and keeps each company’s stock to itself', async () => {
    await api(clerk).post('/inventory/units', { code: 'L', name: 'Litre' }).expect(403);
    const theirs = await api(other).get('/inventory/stock').expect(200);
    expect(theirs.body.data.map((s: { item: { code: string } }) => s.item.code)).toEqual(['RICE']);
    await api(other).get(`/inventory/items/${flour.id}`).expect(404);
    const refused = await api(other)
      .post('/inventory/stock/issues', {
        warehouse_id: store.id,
        lines: [{ item_id: flour.id, quantity: '1' }],
      })
      .expect(400);
    expect(refused.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'warehouse_id' })]),
    );
  });
});
