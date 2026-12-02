import { uuidv7 } from '@erp/contracts';
import { createTenantWithData, type TenantFixture } from '@erp/db/testing';
import request from 'supertest';
import { createMember, startAuthEnv, stopAuthEnv, type AuthEnv } from './support/auth-env';

// Inventory transactions end to end: numbered documents for receipts and issues; transfers that
// leave on dispatch and arrive on receipt with shortfalls recorded; adjustments with reasons,
// approval above the company's value by someone else, and posting; stock counts that freeze the
// expected quantity, hide it from blind counters, and post differences against today's stock.

let env: AuthEnv;
let a: TenantFixture;
let b: TenantFixture;
let ip = 0;
const server = () => env.app.getHttpServer();
const from = () => `10.12.${Math.floor(++ip / 250)}.${ip % 250}`;
const LONG = 'a long passphrase for tests';

type Member = { membershipId: string; token: string; email: string };

async function member(tenantId: string, grants: string[]): Promise<Member> {
  const email = `t-${uuidv7().slice(-8)}@example.com`;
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

const actions = (resource: string, list: string[]) => list.map((x) => `inventory.${resource}.${x}`);
const KEEPER = [
  ...actions('units', ['view', 'create', 'update']),
  ...actions('warehouses', ['view', 'create', 'update']),
  ...actions('items', ['view', 'create', 'update']),
  ...actions('stock', ['view', 'receive', 'issue']),
  ...actions('transfers', ['view', 'create', 'update', 'delete', 'dispatch', 'receive']),
  ...actions('adjustments', ['view', 'create', 'update', 'delete', 'post']),
  ...actions('counts', ['view', 'create', 'update', 'delete', 'post']),
  'inventory.costs.view',
];

let keeper: Member;
let approver: Member;
let counter: Member;
let other: Member;
let store: { id: string };
let shop: { id: string };
let ea: { id: string };
let box: { id: string };
let soap: { id: string };

const onHand = async (warehouseId: string) => {
  const r = await api(keeper).get(
    `/inventory/stock?item_id=${soap.id}&warehouse_id=${warehouseId}`,
  );
  return r.body.data[0]
    ? { qty: r.body.data[0].quantity, cost: r.body.data[0].average_cost }
    : null;
};

beforeAll(async () => {
  env = await startAuthEnv('erp_test_inventory_transactions');
  a = await createTenantWithData(env.owner, 'alpha');
  b = await createTenantWithData(env.owner, 'bravo');
  for (const t of [a, b]) {
    await env.owner.query(
      `INSERT INTO platform.tenant_entitlements (tenant_id, feature_key, state, source, changed_by)
       SELECT $1, f, 'on', 'template', $2
       FROM unnest(ARRAY['inventory.stock', 'inventory.valuation', 'inventory.transfers',
                         'inventory.adjustments', 'inventory.counts']) AS f`,
      [t.tenantId, uuidv7()],
    );
  }
  keeper = await member(a.tenantId, KEEPER);
  approver = await member(a.tenantId, [
    ...actions('adjustments', ['view', 'approve']),
    'inventory.costs.view',
  ]);
  counter = await member(a.tenantId, actions('counts', ['view', 'update']));
  other = await member(b.tenantId, KEEPER);
  ea = (await api(keeper).post('/inventory/units', { code: 'EA', name: 'Each' }).expect(201)).body;
  box = (await api(keeper).post('/inventory/units', { code: 'BOX', name: 'Box' }).expect(201)).body;
  store = (
    await api(keeper).post('/inventory/warehouses', { code: 'STORE', name: 'Store' }).expect(201)
  ).body;
  shop = (
    await api(keeper)
      .post('/inventory/warehouses', { code: 'SHOP', name: 'Shop', type: 'shop' })
      .expect(201)
  ).body;
  soap = (
    await api(keeper)
      .post('/inventory/items', {
        code: 'SOAP',
        name: 'Soap',
        type: 'stock',
        unit_id: ea.id,
        purchase_price: '45',
        units: [{ unit_id: box.id, factor: '12' }],
      })
      .expect(201)
  ).body;
}, 180_000);

afterAll(async () => {
  await stopAuthEnv(env);
});

describe('goods receipts and issues', () => {
  it('are numbered documents with their lines, and the ledger shows the number', async () => {
    const received = await api(keeper)
      .post('/inventory/stock/receipts', {
        warehouse_id: store.id,
        reference: 'DC-77',
        lines: [{ item_id: soap.id, unit_id: box.id, quantity: '10', unit_cost: '600' }],
      })
      .expect(201);
    // The test company's own data already holds GR-000001.
    expect(received.body).toMatchObject({ number: 'GR-000002' });
    expect(received.body.moves[0]).toMatchObject({ document_number: 'GR-000002', quantity: '120' });
    const doc = await api(keeper)
      .get(`/inventory/documents/${received.body.document_id}`)
      .expect(200);
    expect(doc.body).toMatchObject({
      number: 'GR-000002',
      kind: 'receipt',
      status: 'posted',
      warehouse: { code: 'STORE' },
      reference: 'DC-77',
      value: '6000.00',
      document_lines: [
        {
          item: { code: 'SOAP' },
          unit: { code: 'BOX' },
          factor: '12',
          base_unit: { code: 'EA' },
          quantity: '10',
          base_quantity: '120',
          unit_cost: '50.00',
        },
      ],
    });
    const issued = await api(keeper)
      .post('/inventory/stock/issues', {
        warehouse_id: store.id,
        lines: [{ item_id: soap.id, quantity: '10' }],
      })
      .expect(201);
    expect(issued.body.number).toBe('GI-000001');
    expect(await onHand(store.id)).toEqual({ qty: '110', cost: '50.00' });
  });
});

describe('transfers', () => {
  let tr: { id: string; document_lines: { id: string }[] };
  let etag: string;

  it('are prepared as drafts between two different warehouses', async () => {
    await api(keeper)
      .post('/inventory/transfers', {
        from_warehouse_id: store.id,
        to_warehouse_id: store.id,
        lines: [{ item_id: soap.id, quantity: '1' }],
      })
      .expect(400);
    const created = await api(keeper)
      .post('/inventory/transfers', {
        from_warehouse_id: store.id,
        to_warehouse_id: shop.id,
        reference: 'SHOP-REFILL',
        lines: [
          { item_id: soap.id, unit_id: box.id, quantity: '2' },
          { item_id: soap.id, quantity: '6' },
        ],
      })
      .expect(201);
    tr = created.body;
    etag = created.headers.etag as string;
    expect(created.body).toMatchObject({
      number: 'TR-000001',
      status: 'draft',
      warehouse: { code: 'STORE' },
      to_warehouse: { code: 'SHOP' },
      value: '0.00',
    });
    expect(await onHand(store.id)).toEqual({ qty: '110', cost: '50.00' });
  });

  it('take the stock out of the source on dispatch, at its average cost', async () => {
    const dispatched = await api(keeper)
      .post(`/inventory/transfers/${tr.id}/dispatch`, {}, etag)
      .expect(200);
    etag = dispatched.headers.etag as string;
    expect(dispatched.body).toMatchObject({
      status: 'dispatched',
      value: '1500.00',
      dispatched_by: { id: keeper.membershipId },
    });
    expect(await onHand(store.id)).toEqual({ qty: '80', cost: '50.00' });
    const transit = await api(keeper).get('/inventory/transfers?status=dispatched').expect(200);
    expect(transit.body.data.map((d: { number: string }) => d.number)).toEqual(['TR-000001']);
    await api(keeper).post(`/inventory/transfers/${tr.id}/cancel`, {}, etag).expect(409);
  });

  it('put what arrived into the destination and record what was short', async () => {
    const [boxes] = tr.document_lines;
    const tooMuch = await api(keeper)
      .post(
        `/inventory/transfers/${tr.id}/receive`,
        { lines: [{ line_id: boxes!.id, received_quantity: '3' }] },
        etag,
      )
      .expect(400);
    expect(tooMuch.body.errors[0]).toMatchObject({ field: 'lines.0.received_quantity' });
    const received = await api(keeper)
      .post(
        `/inventory/transfers/${tr.id}/receive`,
        {
          lines: [{ line_id: boxes!.id, received_quantity: '1' }],
          note: 'One box broken on the way',
        },
        etag,
      )
      .expect(200);
    expect(received.body).toMatchObject({ status: 'received', note: 'One box broken on the way' });
    expect(
      received.body.document_lines.map(
        (l: { received_quantity: string; short_quantity: string }) => [
          l.received_quantity,
          l.short_quantity,
        ],
      ),
    ).toEqual([
      ['12', '12'],
      ['6', '0'],
    ]);
    expect(await onHand(shop.id)).toEqual({ qty: '18', cost: '50.00' });
    await api(keeper)
      .post(`/inventory/transfers/${tr.id}/receive`, {}, received.headers.etag as string)
      .expect(409);
  });

  it('refuse to dispatch more than the source holds', async () => {
    const big = await api(keeper)
      .post('/inventory/transfers', {
        from_warehouse_id: shop.id,
        to_warehouse_id: store.id,
        lines: [{ item_id: soap.id, quantity: '19' }],
      })
      .expect(201);
    const refused = await api(keeper)
      .post(`/inventory/transfers/${big.body.id}/dispatch`, {}, big.headers.etag as string)
      .expect(409);
    expect(refused.body.errors[0]).toMatchObject({
      code: 'insufficient_stock',
      field: 'lines.0.quantity',
    });
    const cancelled = await api(keeper)
      .post(`/inventory/transfers/${big.body.id}/cancel`, {}, big.headers.etag as string)
      .expect(200);
    expect(cancelled.body.status).toBe('cancelled');
  });
});

describe('adjustments', () => {
  it('check that the reason fits the direction', async () => {
    const wrong = await api(keeper)
      .post('/inventory/adjustments', {
        warehouse_id: store.id,
        reason: 'wastage',
        lines: [{ item_id: soap.id, quantity: '5' }],
      })
      .expect(400);
    expect(wrong.body.errors[0]).toMatchObject({
      field: 'lines.0.quantity',
      message: 'A loss takes stock away: enter a negative quantity',
    });
  });

  it('are approved at once at or below the approval value, then posted', async () => {
    const draft = await api(keeper)
      .post('/inventory/adjustments', {
        warehouse_id: store.id,
        reason: 'wastage',
        note: 'Wet stock',
        lines: [{ item_id: soap.id, quantity: '-5' }],
      })
      .expect(201);
    expect(draft.body).toMatchObject({
      number: 'ADJ-000001',
      status: 'draft',
      approval_threshold: '25000.00',
    });
    const sent = await api(keeper)
      .post(`/inventory/adjustments/${draft.body.id}/submit`, {}, draft.headers.etag as string)
      .expect(200);
    expect(sent.body).toMatchObject({ status: 'approved', value: '250.00', approved_by: null });
    const posted = await api(keeper)
      .post(`/inventory/adjustments/${draft.body.id}/post`, {}, sent.headers.etag as string)
      .expect(200);
    expect(posted.body).toMatchObject({ status: 'posted', posted_by: { id: keeper.membershipId } });
    expect(await onHand(store.id)).toEqual({ qty: '75', cost: '50.00' });
  });

  it('above the value, need someone else to approve; returning needs a reason', async () => {
    await env.owner.query(
      `INSERT INTO app.settings (id, tenant_id, scope_type, scope_id, module_key, key, value)
       VALUES (gen_random_uuid(), $1, 'company', $1, 'inventory', 'adjustment_approval_value', '100')`,
      [a.tenantId],
    );
    const draft = await api(keeper)
      .post('/inventory/adjustments', {
        warehouse_id: store.id,
        reason: 'damage',
        lines: [{ item_id: soap.id, quantity: '-5' }],
      })
      .expect(201);
    const sent = await api(keeper)
      .post(`/inventory/adjustments/${draft.body.id}/submit`, {}, draft.headers.etag as string)
      .expect(200);
    expect(sent.body).toMatchObject({ status: 'submitted', approval_threshold: '100.00' });
    await api(keeper)
      .post(`/inventory/adjustments/${draft.body.id}/post`, {}, sent.headers.etag as string)
      .expect(409);
    await api(approver)
      .post(`/inventory/adjustments/${draft.body.id}/return`, {}, sent.headers.etag as string)
      .expect(400);
    const approved = await api(approver)
      .post(
        `/inventory/adjustments/${draft.body.id}/approve`,
        { remark: 'Seen the photos' },
        sent.headers.etag as string,
      )
      .expect(200);
    expect(approved.body).toMatchObject({
      status: 'approved',
      approved_by: { id: approver.membershipId },
      decision_remark: 'Seen the photos',
    });
    await api(keeper)
      .post(`/inventory/adjustments/${draft.body.id}/post`, {}, approved.headers.etag as string)
      .expect(200);
    expect(await onHand(store.id)).toEqual({ qty: '70', cost: '50.00' });
  });

  it('cannot be approved by the person who sent it', async () => {
    const both = await member(a.tenantId, [
      ...actions('adjustments', ['view', 'create', 'update', 'approve']),
    ]);
    const draft = await api(both)
      .post('/inventory/adjustments', {
        warehouse_id: store.id,
        reason: 'theft',
        lines: [{ item_id: soap.id, quantity: '-3' }],
      })
      .expect(201);
    const sent = await api(both)
      .post(`/inventory/adjustments/${draft.body.id}/submit`, {}, draft.headers.etag as string)
      .expect(200);
    const refused = await api(both)
      .post(`/inventory/adjustments/${draft.body.id}/approve`, {}, sent.headers.etag as string)
      .expect(403);
    expect(refused.body.detail).toMatch(/someone else approves it/);
  });

  it('add found stock at the cost given, which a warehouse that never held the item needs', async () => {
    await env.owner.query(
      `UPDATE app.settings SET value = '100000' WHERE tenant_id = $1 AND key = 'adjustment_approval_value'`,
      [a.tenantId],
    );
    // Approved at once (worth nothing yet, or little), so each goes straight to posting.
    const approvedFound = async (cost: string | null) => {
      const draft = await api(keeper)
        .post('/inventory/adjustments', {
          warehouse_id: (await newWarehouse()).id,
          reason: 'found',
          lines: [{ item_id: soap.id, quantity: '4', unit_cost: cost }],
        })
        .expect(201);
      const sent = await api(keeper)
        .post(`/inventory/adjustments/${draft.body.id}/submit`, {}, draft.headers.etag as string)
        .expect(200);
      return { id: draft.body.id as string, etag: sent.headers.etag as string };
    };
    const first = await approvedFound(null);
    const noCost = await api(keeper)
      .post(`/inventory/adjustments/${first.id}/post`, {}, first.etag)
      .expect(400);
    expect(noCost.body.errors[0]).toMatchObject({ field: 'lines.0.unit_cost' });
    const second = await approvedFound('48');
    const withCost = await api(keeper)
      .post(`/inventory/adjustments/${second.id}/post`, {}, second.etag)
      .expect(200);
    expect(withCost.body.document_lines[0]).toMatchObject({
      base_quantity: '4',
      unit_cost: '48.00',
    });
  });
});

let spare = 0;
async function newWarehouse() {
  return (
    await api(keeper)
      .post('/inventory/warehouses', { code: `SPARE-${++spare}`, name: `Spare ${spare}` })
      .expect(201)
  ).body as { id: string };
}

describe('stock counts', () => {
  let count: { id: string };
  let etag: string;

  it('freeze what the system expects and hide it from blind counters', async () => {
    const created = await api(keeper)
      .post('/inventory/counts', { warehouse_id: store.id, scope: 'full', blind: true })
      .expect(201);
    count = created.body;
    etag = created.headers.etag as string;
    expect(created.body).toMatchObject({
      number: 'CNT-000001',
      status: 'counting',
      blind: true,
      count_scope: 'full',
    });
    expect(created.body.document_lines).toEqual([
      expect.objectContaining({
        item: expect.objectContaining({ code: 'SOAP' }),
        expected_quantity: '70',
      }),
    ]);
    const entered = await api(counter)
      .put(
        `/inventory/counts/${count.id}/entries`,
        { lines: [{ item_id: soap.id, counted_quantity: '68' }] },
        etag,
      )
      .expect(200);
    etag = entered.headers.etag as string;
    expect(entered.body.document_lines[0]).toMatchObject({
      counted_quantity: '68',
      expected_quantity: null,
      variance: null,
    });
    const reviewer = await api(keeper).get(`/inventory/counts/${count.id}`).expect(200);
    expect(reviewer.body.document_lines[0]).toMatchObject({
      expected_quantity: '70',
      variance: '-2',
    });
    await api(counter).post(`/inventory/counts/${count.id}/post`, {}, etag).expect(403);
    await api(keeper).post(`/inventory/counts/${count.id}/post`, {}, etag).expect(409);
  });

  it('post the differences against today’s stock, keeping what moved while counting', async () => {
    // Ten are sold while the count is under way: 60 on hand, and the count found 2 fewer than expected.
    await api(keeper)
      .post('/inventory/stock/issues', {
        warehouse_id: store.id,
        lines: [{ item_id: soap.id, quantity: '10' }],
      })
      .expect(201);
    const finished = await api(counter)
      .post(`/inventory/counts/${count.id}/finish`, {}, etag)
      .expect(200);
    const posted = await api(keeper)
      .post(`/inventory/counts/${count.id}/post`, {}, finished.headers.etag as string)
      .expect(200);
    expect(posted.body).toMatchObject({ status: 'posted', value: '100.00' });
    expect(posted.body.document_lines[0]).toMatchObject({
      quantity: '-2',
      variance: '-2',
      unit_cost: '50.00',
    });
    expect(await onHand(store.id)).toEqual({ qty: '58', cost: '50.00' });
  });

  it('add an item that turns up but was not on the count', async () => {
    const created = await api(keeper)
      .post('/inventory/counts', {
        warehouse_id: shop.id,
        scope: 'partial',
        item_ids: [a.itemId],
        blind: false,
      })
      .expect(201);
    const entered = await api(keeper)
      .put(
        `/inventory/counts/${created.body.id}/entries`,
        {
          lines: [
            { item_id: a.itemId, counted_quantity: '0' },
            { item_id: soap.id, counted_quantity: '20' },
          ],
        },
        created.headers.etag as string,
      )
      .expect(200);
    expect(entered.body.document_lines.map((l: { item: { code: string } }) => l.item.code)).toEqual(
      ['RICE', 'SOAP'],
    );
    expect(entered.body.document_lines[1]).toMatchObject({
      expected_quantity: '18',
      variance: '2',
    });
  });
});

describe('the ledger and the documents', () => {
  it('show every movement with its document', async () => {
    const moves = await api(keeper)
      .get(`/inventory/stock/moves?item_id=${soap.id}&warehouse_id=${store.id}`)
      .expect(200);
    expect(
      moves.body.data.map((m: { kind: string; document_number: string; quantity: string }) => [
        m.kind,
        m.document_number,
        m.quantity,
      ]),
    ).toEqual([
      ['count', 'CNT-000001', '-2'],
      ['issue', 'GI-000002', '-10'],
      ['adjustment', 'ADJ-000002', '-5'],
      ['adjustment', 'ADJ-000001', '-5'],
      ['transfer_out', 'TR-000001', '-6'],
      ['transfer_out', 'TR-000001', '-24'],
      ['issue', 'GI-000001', '-10'],
      ['receipt', 'GR-000002', '120'],
    ]);
    const adjustments = await api(keeper)
      .get('/inventory/documents?kind=adjustment&status=posted')
      .expect(200);
    expect(adjustments.body.data.map((d: { number: string }) => d.number)).toEqual([
      'ADJ-000005',
      'ADJ-000002',
      'ADJ-000001',
    ]);
  });

  it('are invisible to another company and hide values without inventory.costs.view', async () => {
    const theirs = await api(other).get('/inventory/documents?kind=transfer').expect(200);
    expect(theirs.body.data).toEqual([]);
    await api(other)
      .get(
        `/inventory/counts/${(await api(keeper).get('/inventory/counts').expect(200)).body.data[0].id}`,
      )
      .expect(404);
    const counts = await api(counter).get('/inventory/counts').expect(200);
    expect(counts.body.data.every((d: { value: string | null }) => d.value === null)).toBe(true);
  });

  it('leave an audit trail per step', async () => {
    const { rows } = await env.owner.query(
      `SELECT action FROM app.audit_log WHERE tenant_id = $1 AND action LIKE 'stock_transfer.%' ORDER BY at, id`,
      [a.tenantId],
    );
    expect(rows.map((r: { action: string }) => r.action)).toEqual([
      'stock_transfer.created',
      'stock_transfer.dispatched',
      'stock_transfer.received',
      'stock_transfer.created',
      'stock_transfer.cancelled',
    ]);
  });
});
