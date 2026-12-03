import { uuidv7 } from '@erp/contracts';
import { createTenantWithData, type TenantFixture } from '@erp/db/testing';
import request from 'supertest';
import { createMember, startAuthEnv, stopAuthEnv, type AuthEnv } from './support/auth-env';

// Price lists end to end: lists with a default, prices per item and unit with quantity breaks and
// date ranges, derived lists (base × factor, rounded), the customer's own list and discount,
// special prices (a price or a discount), the quote that applies all of it, and bulk updates.

let env: AuthEnv;
let a: TenantFixture;
let b: TenantFixture;
let ip = 0;
const server = () => env.app.getHttpServer();
const from = () => `10.13.${Math.floor(++ip / 250)}.${ip % 250}`;
const LONG = 'a long passphrase for tests';

type Member = { membershipId: string; token: string; email: string };

async function member(tenantId: string, grants: string[]): Promise<Member> {
  const email = `p-${uuidv7().slice(-8)}@example.com`;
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

const PRICER = [
  ...['view', 'create', 'update', 'delete'].map((x) => `sales.price_lists.${x}`),
  'sales.special_prices.view',
  'sales.special_prices.update',
  'inventory.units.view',
  'inventory.units.create',
  'inventory.items.view',
  'inventory.items.create',
  'core.parties.view',
  'core.parties.create',
];

let pricer: Member;
let other: Member;
let ea: { id: string };
let box: { id: string };
let soap: { id: string };
let oil: { id: string };
let wholesale: { id: string };
let dealer: { id: string };
let customer: { id: string };
let etag: string;

const quote = (params: Record<string, string>) =>
  api(pricer).get(`/sales/prices/quote?${new URLSearchParams(params).toString()}`);

beforeAll(async () => {
  env = await startAuthEnv('erp_test_pricing');
  a = await createTenantWithData(env.owner, 'alpha');
  b = await createTenantWithData(env.owner, 'bravo');
  for (const t of [a, b]) {
    await env.owner.query(
      `INSERT INTO platform.tenant_entitlements (tenant_id, feature_key, state, source, changed_by)
       SELECT $1, f, 'on', 'template', $2
       FROM unnest(ARRAY['finance.core', 'sales.pricing', 'inventory.stock']) AS f`,
      [t.tenantId, uuidv7()],
    );
  }
  pricer = await member(a.tenantId, PRICER);
  other = await member(b.tenantId, PRICER);
  ea = (await api(pricer).post('/inventory/units', { code: 'EA', name: 'Each' }).expect(201)).body;
  box = (await api(pricer).post('/inventory/units', { code: 'BOX', name: 'Box' }).expect(201)).body;
  soap = (
    await api(pricer)
      .post('/inventory/items', {
        code: 'SOAP',
        name: 'Soap',
        type: 'stock',
        unit_id: ea.id,
        units: [{ unit_id: box.id, factor: '12' }],
      })
      .expect(201)
  ).body;
  oil = (
    await api(pricer)
      .post('/inventory/items', { code: 'OIL', name: 'Oil', type: 'stock', unit_id: ea.id })
      .expect(201)
  ).body;
}, 180_000);

afterAll(async () => {
  await stopAuthEnv(env);
});

describe('price lists', () => {
  it('have one default, which cannot be archived', async () => {
    const created = await api(pricer)
      .post('/sales/price-lists', { code: 'wholesale', name: 'Wholesale', rounding: '1' })
      .expect(201);
    wholesale = created.body;
    // The test company already has RETAIL as its default.
    expect(created.body).toMatchObject({
      code: 'WHOLESALE',
      currency: 'PKR',
      is_default: false,
      prices: 0,
    });
    const made = await api(pricer)
      .post(`/sales/price-lists/${wholesale.id}/default`, {}, created.headers.etag as string)
      .expect(200);
    etag = made.headers.etag as string;
    expect(made.body.is_default).toBe(true);
    const lists = await api(pricer).get('/sales/price-lists').expect(200);
    expect(
      lists.body.data.map((l: { code: string; is_default: boolean }) => [l.code, l.is_default]),
    ).toEqual([
      ['WHOLESALE', true],
      ['RETAIL', false],
    ]);
    const refused = await api(pricer)
      .post(`/sales/price-lists/${wholesale.id}/archive`, {}, etag)
      .expect(409);
    expect(refused.body.detail).toMatch(/default price list/);
  });

  it('take prices per unit, from a quantity on and within dates', async () => {
    const bad = await api(pricer)
      .put(
        `/sales/price-lists/${wholesale.id}/items`,
        {
          prices: [
            { item_id: soap.id, price: '60' },
            { item_id: soap.id, unit_id: a.unitId, price: '1' },
          ],
        },
        etag,
      )
      .expect(400);
    expect(bad.body.errors).toEqual([expect.objectContaining({ field: 'prices.1.unit_id' })]);
    await api(pricer)
      .put(
        `/sales/price-lists/${wholesale.id}/items`,
        {
          prices: [
            { item_id: soap.id, price: '60' },
            { item_id: soap.id, unit_id: ea.id, price: '61' },
          ],
        },
        etag,
      )
      .expect(400);
    const saved = await api(pricer)
      .put(
        `/sales/price-lists/${wholesale.id}/items`,
        {
          prices: [
            { item_id: soap.id, price: '60' },
            { item_id: soap.id, min_quantity: '100', price: '55' },
            { item_id: soap.id, unit_id: box.id, price: '650' },
            { item_id: soap.id, price: '50', valid_from: '2026-12-20', valid_to: '2026-12-31' },
          ],
        },
        etag,
      )
      .expect(200);
    expect(saved.body.data).toHaveLength(4);
    // Saving the prices moved the list on a version: the old ETag is refused.
    await api(pricer)
      .put(`/sales/price-lists/${wholesale.id}/items`, { prices: [] }, etag)
      .expect(412);
    etag = (await api(pricer).get(`/sales/price-lists/${wholesale.id}`).expect(200)).headers
      .etag as string;
  });

  it('quote the best quantity break and period price that apply', async () => {
    const day = { item_id: soap.id, date: '2026-12-03' };
    expect((await quote({ ...day, quantity: '1' }).expect(200)).body).toMatchObject({
      price_list: { code: 'WHOLESALE' },
      source: 'price_list',
      list_price: '60.00',
      discount_pct: '0',
      unit_price: '60.00',
      line_total: '60.00',
      currency: 'PKR',
    });
    expect((await quote({ ...day, quantity: '120' }).expect(200)).body).toMatchObject({
      unit_price: '55.00',
      line_total: '6600.00',
    });
    expect(
      (await quote({ ...day, quantity: '1', date: '2026-12-25' }).expect(200)).body.unit_price,
    ).toBe('50.00');
    expect(
      (await quote({ ...day, unit_id: box.id, quantity: '2' }).expect(200)).body,
    ).toMatchObject({
      unit: { code: 'BOX' },
      unit_price: '650.00',
      line_total: '1300.00',
    });
    expect((await quote({ item_id: oil.id }).expect(200)).body).toMatchObject({
      source: 'none',
      unit_price: null,
      line_total: null,
    });
  });

  it('derive prices from a base list, times a factor and rounded', async () => {
    const created = await api(pricer)
      .post('/sales/price-lists', {
        code: 'DEALER',
        name: 'Dealers',
        base_price_list_id: wholesale.id,
        factor: '0.9',
        rounding: '5',
      })
      .expect(201);
    dealer = created.body;
    expect(created.body).toMatchObject({
      base_price_list: { code: 'WHOLESALE' },
      factor: '0.9',
      rounding: '5',
    });
    expect(
      (await quote({ item_id: soap.id, date: '2026-12-03', price_list_id: dealer.id }).expect(200))
        .body,
    ).toMatchObject({
      price_list: { code: 'DEALER' },
      source: 'base_price_list',
      unit_price: '55.00',
    });
    const cycle = await api(pricer)
      .put(
        `/sales/price-lists/${wholesale.id}`,
        { code: 'WHOLESALE', name: 'Wholesale', rounding: '1', base_price_list_id: dealer.id },
        etag,
      )
      .expect(400);
    expect(cycle.body.errors[0]).toMatchObject({
      field: 'base_price_list_id',
      message: 'That list is derived from this one',
    });
  });
});

describe('customers', () => {
  it('get their own price list and discount on the customer record', async () => {
    const archived = await api(pricer)
      .post('/sales/price-lists', { code: 'OLD', name: 'Old list' })
      .expect(201);
    await api(pricer)
      .post(`/sales/price-lists/${archived.body.id}/archive`, {}, archived.headers.etag as string)
      .expect(200);
    const refused = await api(pricer)
      .post('/parties', {
        kind: 'organization',
        name: 'Al-Noor Stores',
        customer: { price_list_id: archived.body.id },
      })
      .expect(400);
    expect(refused.body.errors[0]).toMatchObject({ field: 'customer.price_list_id' });
    const created = await api(pricer)
      .post('/parties', {
        kind: 'organization',
        name: 'Al-Noor Stores',
        customer: { price_list_id: dealer.id, discount_pct: '10' },
      })
      .expect(201);
    customer = created.body;
    expect(created.body.customer).toMatchObject({
      price_list: { id: dealer.id, code: 'DEALER', name: 'Dealers' },
      discount_pct: '10.00',
    });
    expect(
      (
        await quote({
          item_id: soap.id,
          date: '2026-12-03',
          customer_id: customer.id,
          quantity: '2',
        }).expect(200)
      ).body,
    ).toMatchObject({
      price_list: { code: 'DEALER' },
      list_price: '55.00',
      discount_pct: '10',
      unit_price: '49.50',
      line_total: '99.00',
    });
  });

  it('special prices come first: a price replaces the list and discount, a discount replaces theirs', async () => {
    const supplierOnly = await api(pricer)
      .post('/parties', { kind: 'organization', name: 'A supplier', supplier: {} })
      .expect(201);
    await api(pricer)
      .put(`/sales/special-prices/customers/${supplierOnly.body.id}`, { prices: [] })
      .expect(404);
    const both = await api(pricer)
      .put(`/sales/special-prices/customers/${customer.id}`, {
        prices: [{ item_id: soap.id, price: '40', discount_pct: '5' }],
      })
      .expect(400);
    expect(both.body.errors[0]).toMatchObject({ message: 'Give either a price or a discount' });
    const saved = await api(pricer)
      .put(`/sales/special-prices/customers/${customer.id}`, {
        prices: [
          { item_id: soap.id, price: '40' },
          { item_id: soap.id, unit_id: box.id, discount_pct: '20' },
        ],
      })
      .expect(200);
    expect(saved.body.data).toHaveLength(2);
    const each = { item_id: soap.id, date: '2026-12-03', customer_id: customer.id };
    expect((await quote(each).expect(200)).body).toMatchObject({
      source: 'special_price',
      list_price: '40.00',
      discount_pct: '0',
      unit_price: '40.00',
    });
    // A box: the dealer list's 650 × 0.9 = 585, then the special 20% off.
    expect((await quote({ ...each, unit_id: box.id }).expect(200)).body).toMatchObject({
      source: 'special_price',
      list_price: '585.00',
      discount_pct: '20',
      unit_price: '468.00',
    });
    const listed = await api(pricer).get(`/sales/special-prices?item_id=${soap.id}`).expect(200);
    expect(listed.body.data.map((s: { customer: { name: string } }) => s.customer.name)).toEqual([
      'Al-Noor Stores',
      'Al-Noor Stores',
    ]);
  });
});

describe('bulk updates and other companies', () => {
  it('raise a list’s own prices by a percentage, rounded', async () => {
    await api(pricer)
      .post(`/sales/price-lists/${wholesale.id}/update-prices`, { change_pct: '10' })
      .expect(428);
    const done = await api(pricer)
      .post(`/sales/price-lists/${wholesale.id}/update-prices`, { change_pct: '10' }, etag)
      .expect(200);
    expect(done.body.updated).toBe(4);
    const items = await api(pricer).get(`/sales/price-lists/${wholesale.id}/items`).expect(200);
    expect(items.body.data.map((p: { price: string }) => p.price).sort()).toEqual([
      '55.00',
      '61.00',
      '66.00',
      '715.00',
    ]);
  });

  it('keep each company’s prices to itself', async () => {
    const theirs = await api(other).get('/sales/price-lists').expect(200);
    expect(theirs.body.data.map((l: { code: string }) => l.code)).toEqual(['RETAIL']);
    await api(other).get(`/sales/price-lists/${wholesale.id}/items`).expect(404);
    await api(other).get(`/sales/prices/quote?item_id=${soap.id}`).expect(400);
  });
});
