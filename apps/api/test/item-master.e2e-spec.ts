import { uuidv7 } from '@erp/contracts';
import { createTenantWithData, type TenantFixture } from '@erp/db/testing';
import request from 'supertest';
import { createMember, startAuthEnv, stopAuthEnv, type AuthEnv } from './support/auth-env';

// Item master data and item management end to end: the whole item record (names, base and other
// units, barcodes, purchasing and sales data, stock levels per warehouse) saved with If-Match;
// receipts and issues in another unit; inactive items; barcode look-up; alternative items;
// supplier catalog numbers; reorder suggestions; cost prices only with inventory.costs.view.

let env: AuthEnv;
let a: TenantFixture;
let b: TenantFixture;
let ip = 0;
const server = () => env.app.getHttpServer();
const from = () => `10.10.${Math.floor(++ip / 250)}.${ip % 250}`;
const LONG = 'a long passphrase for tests';

type Member = { membershipId: string; token: string; email: string };

async function member(tenantId: string, grants: string[]): Promise<Member> {
  const email = `m-${uuidv7().slice(-8)}@example.com`;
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

async function party(tenantId: string, name: string, roles: string[]): Promise<string> {
  const id = uuidv7();
  await env.owner.query(
    `INSERT INTO app.parties (id, tenant_id, kind, name) VALUES ($1, $2, 'organization', $3)`,
    [id, tenantId, name],
  );
  for (const role of roles) {
    await env.owner.query(
      `INSERT INTO app.party_roles (tenant_id, party_id, role) VALUES ($1, $2, $3)`,
      [tenantId, id, role],
    );
  }
  return id;
}

const ITEMS = ['view', 'create', 'update'].map((x) => `inventory.items.${x}`);
const MASTERS = ['units', 'warehouses'].flatMap((r) =>
  ['view', 'create', 'update'].map((x) => `inventory.${r}.${x}`),
);
const STOCK = ['inventory.stock.view', 'inventory.stock.receive', 'inventory.stock.issue'];
const MANAGE = [
  'inventory.alternative_items.view',
  'inventory.alternative_items.update',
  'inventory.catalog_numbers.view',
  'inventory.catalog_numbers.update',
  'inventory.reorder.view',
];

let buyer: Member; // everything, cost prices included
let clerk: Member; // items and stock, no cost prices
let other: Member;

let pcs: { id: string };
let box: { id: string };
let store: { id: string };
let noor: string; // a supplier
let walkIn: string; // a customer only
let soap: { id: string };
let soapBlue: { id: string };
let etag: string;

beforeAll(async () => {
  env = await startAuthEnv('erp_test_item_master');
  a = await createTenantWithData(env.owner, 'alpha');
  b = await createTenantWithData(env.owner, 'bravo');
  for (const t of [a, b]) {
    await env.owner.query(
      `INSERT INTO platform.tenant_entitlements (tenant_id, feature_key, state, source, changed_by)
       SELECT $1, f, 'on', 'template', $2
       FROM unnest(ARRAY['inventory.stock', 'inventory.valuation', 'inventory.reorder']) AS f`,
      [t.tenantId, uuidv7()],
    );
  }
  buyer = await member(a.tenantId, [
    ...ITEMS,
    ...MASTERS,
    ...STOCK,
    ...MANAGE,
    'inventory.costs.view',
  ]);
  clerk = await member(a.tenantId, [...ITEMS, ...STOCK, 'inventory.reorder.view']);
  other = await member(b.tenantId, [...ITEMS, ...MANAGE]);
  pcs = (await api(buyer).post('/inventory/units', { code: 'EA', name: 'Each' }).expect(201)).body;
  box = (await api(buyer).post('/inventory/units', { code: 'BOX', name: 'Box' }).expect(201)).body;
  store = (
    await api(buyer).post('/inventory/warehouses', { code: 'STORE', name: 'Store' }).expect(201)
  ).body;
  noor = await party(a.tenantId, 'Al-Noor Traders', ['supplier']);
  walkIn = await party(a.tenantId, 'Walk-in customer', ['customer']);
}, 180_000);

afterAll(async () => {
  await stopAuthEnv(env);
});

const soapRecord = (extra: object = {}) => ({
  code: 'soap-100',
  name: 'Bath soap 100 g',
  other_name: 'نہانے کا صابن',
  type: 'stock',
  unit_id: pcs.id,
  manufacturer: 'Lever',
  purchase_unit_id: box.id,
  preferred_supplier_id: noor,
  purchase_price: '50',
  sales_unit_id: pcs.id,
  sales_price: '65.5',
  weight_kg: '0.1',
  units: [{ unit_id: box.id, factor: '12' }],
  barcodes: [
    { barcode: '8964000100011', unit_id: null },
    { barcode: '18964000100018', unit_id: box.id },
  ],
  warehouses: [{ warehouse_id: store.id, min_qty: '12', max_qty: '120', reorder_point: '30' }],
  ...extra,
});

describe('item master data', () => {
  it('saves the whole record at once and answers with its version', async () => {
    const response = await api(buyer).post('/inventory/items', soapRecord()).expect(201);
    soap = response.body;
    etag = response.headers.etag as string;
    expect(etag).toBe('W/"1"');
    expect(response.body).toMatchObject({
      code: 'SOAP-100',
      other_name: 'نہانے کا صابن',
      status: 'active',
      unit: { code: 'EA' },
      manufacturer: 'Lever',
      purchase_unit: { code: 'BOX' },
      sales_unit: { code: 'EA' },
      preferred_supplier: { id: noor, name: 'Al-Noor Traders' },
      purchase_price: '50.00',
      sales_price: '65.50',
      weight_kg: '0.1',
      units: [{ unit: { code: 'BOX' }, factor: '12' }],
      barcodes: [
        { barcode: '18964000100018', unit: { code: 'BOX' } },
        { barcode: '8964000100011', unit: null },
      ],
      warehouses: [
        {
          warehouse: { code: 'STORE' },
          on_hand: '0',
          min_qty: '12',
          max_qty: '120',
          reorder_point: '30',
        },
      ],
      on_hand: '0',
      alternatives: 0,
    });
  });

  it('refuses units the item is not counted in, other suppliers and taken barcodes', async () => {
    const bad = await api(buyer)
      .post(
        '/inventory/items',
        soapRecord({
          code: 'SOAP-X',
          units: [],
          barcodes: [{ barcode: '8964000100011', unit_id: null }],
          preferred_supplier_id: walkIn,
        }),
      )
      .expect(400);
    expect(bad.body.errors.map((e: { field: string }) => e.field).sort()).toEqual([
      'barcodes.0.barcode',
      'preferred_supplier_id',
      'purchase_unit_id',
    ]);
    const taken = await api(buyer)
      .post('/inventory/items', soapRecord({ code: 'SOAP-Y' }))
      .expect(409);
    expect(taken.body.errors).toEqual([
      expect.objectContaining({
        field: 'barcodes.0.barcode',
        code: 'unique',
        message: 'Item SOAP-100 already has this barcode',
      }),
      expect.objectContaining({ field: 'barcodes.1.barcode', code: 'unique' }),
    ]);
    const twice = await api(buyer)
      .post(
        '/inventory/items',
        soapRecord({ code: 'SOAP-Z', units: [{ unit_id: pcs.id, factor: '1' }], barcodes: [] }),
      )
      .expect(400);
    expect(twice.body.errors).toEqual([
      expect.objectContaining({
        field: 'units.0.unit_id',
        message: 'The base unit needs no conversion',
      }),
    ]);
  });

  it('hides the purchase price without inventory.costs.view, and keeps it when such a member saves', async () => {
    const seen = await api(clerk).get(`/inventory/items/${soap.id}`).expect(200);
    expect(seen.body).toMatchObject({ purchase_price: null, sales_price: '65.50' });
    const saved = await api(clerk)
      .put(
        `/inventory/items/${soap.id}`,
        soapRecord({ name: 'Bath soap 100g', purchase_price: null }),
        etag,
      )
      .expect(200);
    etag = saved.headers.etag as string;
    expect(etag).toBe('W/"2"');
    const full = await api(buyer).get(`/inventory/items/${soap.id}`).expect(200);
    expect(full.body).toMatchObject({ name: 'Bath soap 100g', purchase_price: '50.00' });
  });

  it('finds an item by any of its barcodes, with the pack unit', async () => {
    const boxed = await api(clerk).get('/inventory/items/barcode/18964000100018').expect(200);
    expect(boxed.body).toMatchObject({
      item: { id: soap.id, code: 'SOAP-100' },
      unit: { code: 'BOX' },
      factor: '12',
    });
    const single = await api(clerk).get('/inventory/items/barcode/8964000100011').expect(200);
    expect(single.body).toMatchObject({ unit: { code: 'EA' }, factor: '1' });
    const search = await api(clerk).get('/inventory/items?q=8964000100011').expect(200);
    expect(search.body.data.map((i: { code: string }) => i.code)).toEqual(['SOAP-100']);
    await api(clerk).get('/inventory/items/barcode/0000').expect(404);
    await api(other).get('/inventory/items/barcode/8964000100011').expect(404);
  });
});

describe('stock in another unit', () => {
  it('receives boxes as pieces, at the cost per piece', async () => {
    const received = await api(clerk)
      .post('/inventory/stock/receipts', {
        warehouse_id: store.id,
        lines: [{ item_id: soap.id, unit_id: box.id, quantity: '2', unit_cost: '600' }],
      })
      .expect(201);
    expect(received.body.moves[0]).toMatchObject({ quantity: '24', unit_cost: null });
    const item = await api(buyer).get(`/inventory/items/${soap.id}`).expect(200);
    expect(item.body.warehouses[0]).toMatchObject({ on_hand: '24', average_cost: '50.00' });
  });

  it('issues part of a box when it comes to whole pieces, and not otherwise', async () => {
    await api(clerk)
      .post('/inventory/stock/issues', {
        warehouse_id: store.id,
        lines: [{ item_id: soap.id, unit_id: box.id, quantity: '0.5' }],
      })
      .expect(400); // Box allows 0 decimal places
    await api(buyer)
      .put('/inventory/units/' + box.id, { code: 'BOX', name: 'Box', decimals: 2 }, 'W/"1"')
      .expect(200);
    await api(clerk)
      .post('/inventory/stock/issues', {
        warehouse_id: store.id,
        lines: [{ item_id: soap.id, unit_id: box.id, quantity: '0.5' }],
      })
      .expect(201);
    const odd = await api(clerk)
      .post('/inventory/stock/issues', {
        warehouse_id: store.id,
        lines: [{ item_id: soap.id, unit_id: box.id, quantity: '0.1' }],
      })
      .expect(400);
    expect(odd.body.errors[0]).toMatchObject({
      field: 'lines.0.quantity',
      message: 'That is 1.2 Each, which allows 0 decimal place(s)',
    });
    const stranger = await api(clerk)
      .post('/inventory/stock/issues', {
        warehouse_id: store.id,
        lines: [{ item_id: soap.id, unit_id: a.unitId, quantity: '1' }],
      })
      .expect(400);
    expect(stranger.body.errors[0]).toMatchObject({
      field: 'lines.0.unit_id',
      message: 'This unit is not set up for the item',
    });
  });

  it('keeps the base unit once stock has moved, and refuses an inactive item', async () => {
    const base = await api(buyer)
      .put(
        `/inventory/items/${soap.id}`,
        soapRecord({ unit_id: box.id, sales_unit_id: box.id, units: [] }),
        etag,
      )
      .expect(400);
    expect(base.body.errors[0]).toMatchObject({ field: 'unit_id' });
    const inactive = await api(buyer)
      .put(`/inventory/items/${soap.id}`, soapRecord({ status: 'inactive' }), etag)
      .expect(200);
    etag = inactive.headers.etag as string;
    const refused = await api(clerk)
      .post('/inventory/stock/issues', {
        warehouse_id: store.id,
        lines: [{ item_id: soap.id, quantity: '1' }],
      })
      .expect(400);
    expect(refused.body.errors[0]).toMatchObject({ message: 'This item is inactive' });
    const listed = await api(clerk).get('/inventory/items?status=inactive').expect(200);
    expect(listed.body.data.map((i: { code: string }) => i.code)).toEqual(['SOAP-100']);
    etag = (await api(buyer).put(`/inventory/items/${soap.id}`, soapRecord(), etag).expect(200))
      .headers.etag as string;
  });
});

describe('item management', () => {
  it('lists the items that can stand in for one, with their stock', async () => {
    soapBlue = (
      await api(buyer)
        .post('/inventory/items', {
          code: 'SOAP-BLUE',
          name: 'Bath soap blue',
          type: 'stock',
          unit_id: pcs.id,
        })
        .expect(201)
    ).body;
    const saved = await api(buyer)
      .put(`/inventory/items/${soap.id}/alternatives`, {
        alternatives: [
          { item_id: soapBlue.id, match_pct: 90, remarks: 'Same size' },
          { item_id: a.itemId, match_pct: 10 },
        ],
      })
      .expect(200);
    expect(saved.body).toMatchObject({
      item: { code: 'SOAP-100' },
      alternatives: [
        { item: { code: 'SOAP-BLUE' }, match_pct: 90, remarks: 'Same size', on_hand: '0' },
        { item: { code: 'RICE' }, match_pct: 10, on_hand: '5' },
      ],
    });
    const item = await api(buyer).get(`/inventory/items/${soap.id}`).expect(200);
    expect(item.body.alternatives).toBe(2);
    const self = await api(buyer)
      .put(`/inventory/items/${soap.id}/alternatives`, {
        alternatives: [{ item_id: soap.id }, { item_id: b.itemId }],
      })
      .expect(400);
    expect(self.body.errors.map((e: { message: string }) => e.message)).toEqual([
      'An item is not its own alternative',
      'Choose an item in use',
    ]);
    await api(clerk).get(`/inventory/items/${soap.id}/alternatives`).expect(403);
  });

  it('keeps each supplier’s own numbers for items', async () => {
    const saved = await api(buyer)
      .put(`/inventory/catalog-numbers/suppliers/${noor}`, {
        items: [
          { item_id: soap.id, catalog_number: 'LV-SOAP-100', description: 'Carton of 12' },
          { item_id: soapBlue.id, catalog_number: 'LV-SOAP-BL' },
        ],
      })
      .expect(200);
    expect(saved.body.data.map((c: { catalog_number: string }) => c.catalog_number)).toEqual([
      'LV-SOAP-100',
      'LV-SOAP-BL',
    ]);
    const byItem = await api(buyer)
      .get(`/inventory/catalog-numbers?item_id=${soap.id}`)
      .expect(200);
    expect(byItem.body.data).toEqual([
      expect.objectContaining({
        supplier: { id: noor, name: 'Al-Noor Traders' },
        catalog_number: 'LV-SOAP-100',
        description: 'Carton of 12',
      }),
    ]);
    const twice = await api(buyer)
      .put(`/inventory/catalog-numbers/suppliers/${noor}`, {
        items: [
          { item_id: soap.id, catalog_number: 'X1' },
          { item_id: soapBlue.id, catalog_number: 'x1' },
        ],
      })
      .expect(400);
    expect(twice.body.errors[0]).toMatchObject({ field: 'items.1.catalog_number' });
    await api(buyer)
      .put(`/inventory/catalog-numbers/suppliers/${walkIn}`, { items: [] })
      .expect(404);
    // The other company sees only its own (its test data has one).
    const theirs = await api(other).get('/inventory/catalog-numbers').expect(200);
    expect(theirs.body.data.map((c: { catalog_number: string }) => c.catalog_number)).toEqual([
      'NOOR-RICE-25',
    ]);
  });

  it('suggests reordering what is at or below its reorder point, up to its maximum', async () => {
    // 24 received, 6 issued: 18 on hand against a reorder point of 30 and a maximum of 120.
    const response = await api(clerk)
      .get(`/inventory/reorder?warehouse_id=${store.id}`)
      .expect(200);
    expect(response.body.data).toEqual([
      expect.objectContaining({
        item: expect.objectContaining({ code: 'SOAP-100' }),
        warehouse: expect.objectContaining({ code: 'STORE' }),
        unit: expect.objectContaining({ code: 'EA' }),
        on_hand: '18',
        reorder_point: '30',
        max_qty: '120',
        suggested_quantity: '102',
        preferred_supplier: { id: noor, name: 'Al-Noor Traders' },
      }),
    ]);
    await api(clerk)
      .post('/inventory/stock/receipts', {
        warehouse_id: store.id,
        lines: [{ item_id: soap.id, quantity: '20', unit_cost: '50' }],
      })
      .expect(201);
    const after = await api(clerk).get(`/inventory/reorder?warehouse_id=${store.id}`).expect(200);
    expect(after.body.data).toEqual([]);
    // The other company's own fixture item is above its reorder point; ours never shows there.
    const theirs = await api(other).get('/inventory/reorder').expect(200);
    expect(theirs.body.data).toEqual([]);
  });

  it('keeps each company’s items to itself', async () => {
    await api(other).get(`/inventory/items/${soap.id}`).expect(404);
    await api(other)
      .put(`/inventory/items/${soap.id}/alternatives`, { alternatives: [] })
      .expect(404);
  });

  it('leaves an audit trail without the purchase price', async () => {
    const { rows } = await env.owner.query(
      `SELECT action, after FROM app.audit_log WHERE record_id = $1 ORDER BY at, id`,
      [soap.id],
    );
    expect(rows.map((r: { action: string }) => r.action)).toEqual([
      'item.created',
      'item.updated',
      'item.updated',
      'item.updated',
      'item.alternatives_saved',
    ]);
    expect(JSON.stringify(rows)).not.toContain('"purchase_price":');
  });
});
