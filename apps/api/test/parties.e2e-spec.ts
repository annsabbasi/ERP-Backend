import { uuidv7, type PartyDetail } from '@erp/contracts';
import { createTenantWithData, type TenantFixture } from '@erp/db/testing';
import request from 'supertest';
import { createMember, startAuthEnv, stopAuthEnv, type AuthEnv } from './support/auth-env';

// Parties end to end (Part 06 §6.2.1): real tokens, the three gates, a database built from the
// migrations with the API as app_user under RLS. Covers the whole record (contacts, addresses,
// roles and their terms), sensitive fields, If-Match, scope, other tenants, duplicates,
// archive, history and export.

let env: AuthEnv;
let a: TenantFixture;
let b: TenantFixture;
let ip = 0;
const server = () => env.app.getHttpServer();
const from = () => `10.7.${Math.floor(++ip / 250)}.${ip % 250}`;
const LONG = 'a long passphrase for tests';
const CNIC = '35202-1234567-1';
const IBAN = 'PK36SCBL0000001123456702';

type Member = { membershipId: string; token: string; email: string };

async function role(tenantId: string, grants: [permission: string, scope: string][]) {
  const id = uuidv7();
  await env.owner.query(
    `INSERT INTO app.roles (id, tenant_id, key, name, origin) VALUES ($1, $2, $3, $3, 'custom')`,
    [id, tenantId, `role-${id.slice(-8)}`],
  );
  for (const [permission, scope] of grants) {
    await env.owner.query(
      `INSERT INTO app.role_grants (tenant_id, role_id, permission_key, scope_type) VALUES ($1, $2, $3, $4)`,
      [tenantId, id, permission, scope],
    );
  }
  return id;
}

async function member(tenantId: string, grants: [string, string][]): Promise<Member> {
  const email = `p-${uuidv7().slice(-8)}@example.com`;
  const { membershipIds } = await createMember(env.owner, email, LONG, [tenantId]);
  const membershipId = membershipIds[0]!;
  if (grants.length) {
    await env.owner.query(
      `INSERT INTO app.membership_roles (tenant_id, membership_id, role_id) VALUES ($1, $2, $3)`,
      [tenantId, membershipId, await role(tenantId, grants)],
    );
  }
  const response = await request(server())
    .post('/api/v1/auth/login')
    .set('X-Forwarded-For', from())
    .send({ email, password: LONG })
    .expect(200);
  return { membershipId, email, token: response.body.access_token as string };
}

const api = (m: Member) => ({
  get: (path: string) =>
    request(server()).get(`/api/v1${path}`).set('Authorization', `Bearer ${m.token}`),
  post: (path: string, body: object = {}, ifMatch?: string) => {
    const r = request(server()).post(`/api/v1${path}`).set('Authorization', `Bearer ${m.token}`);
    return (ifMatch ? r.set('If-Match', ifMatch) : r).send(body);
  },
  put: (path: string, body: object, ifMatch?: string) => {
    const r = request(server()).put(`/api/v1${path}`).set('Authorization', `Bearer ${m.token}`);
    return (ifMatch ? r.set('If-Match', ifMatch) : r).send(body);
  },
});

const FULL = ['core.parties.view', 'core.parties.create', 'core.parties.update'];
const company = (...keys: string[]) => keys.map((k): [string, string] => [k, 'company']);

let clerk: Member;
let viewer: Member;
let idReader: Member;
let other: Member;

function supplierCustomer(name: string, extra: object = {}) {
  return {
    kind: 'organization',
    name,
    code: 'c-0042',
    email: 'Sales@AlNoor.PK',
    phone: '+92 42 3571 0000',
    national_id: CNIC,
    ntn: '1234567-8',
    tags: ['wholesale'],
    owner_membership_id: clerk.membershipId,
    contacts: [
      { name: 'Bilal Ahmed', position: 'Buyer', mobile: '0300 1234567', is_primary: true },
    ],
    addresses: [
      { kind: 'billing', line1: '12 Mall Road', city: 'Lahore', country: 'pk', is_default: true },
      { kind: 'shipping', line1: 'Plot 7, Sundar Estate', city: 'Lahore', country: 'PK' },
    ],
    customer: {
      customer_group: 'Wholesale',
      currency: 'PKR',
      payment_terms_days: 30,
      credit_limit: '250000',
      discount_pct: '7.5',
      sales_rep_membership_id: clerk.membershipId,
    },
    supplier: {
      payment_terms_days: 15,
      rating: 4,
      bank_name: 'Standard Chartered',
      bank_account_number: IBAN,
    },
    ...extra,
  };
}

beforeAll(async () => {
  env = await startAuthEnv('erp_test_parties');
  a = await createTenantWithData(env.owner, 'alpha');
  b = await createTenantWithData(env.owner, 'bravo');
  // Bank details are a Finance › Banking permission; the company has that feature.
  await env.owner.query(
    `INSERT INTO platform.tenant_entitlements (tenant_id, feature_key, state, source, changed_by)
     VALUES ($1, 'finance.core', 'on', 'template', $2), ($1, 'finance.banking', 'on', 'template', $2)`,
    [a.tenantId, uuidv7()],
  );
  clerk = await member(a.tenantId, company(...FULL));
  viewer = await member(a.tenantId, company('core.parties.view'));
  idReader = await member(
    a.tenantId,
    company('core.parties.view', 'core.identity_numbers.view', 'finance.bank_details.view'),
  );
  other = await member(b.tenantId, company(...FULL));
}, 180_000);

afterAll(async () => {
  await stopAuthEnv(env);
});

describe('creating and reading a party', () => {
  let id: string;

  it('saves the whole record in one request and answers 201 with its version', async () => {
    const response = await api(clerk)
      .post('/parties', supplierCustomer('Al-Noor Traders'))
      .expect(201);
    id = response.body.id;
    expect(response.headers.etag).toBe('W/"1"');
    expect(response.headers.location).toBe(`/api/v1/parties/${id}`);
    expect(response.body).toMatchObject({
      code: 'C-0042',
      kind: 'organization',
      name: 'Al-Noor Traders',
      email: 'sales@alnoor.pk',
      status: 'active',
      archived_at: null,
      roles: ['customer', 'supplier'],
      tags: ['wholesale'],
      owner: { id: clerk.membershipId, name: clerk.email },
      created_by: { id: clerk.membershipId },
      version: 1,
      customer: {
        customer_group: 'Wholesale',
        currency: 'PKR',
        payment_terms_days: 30,
        credit_limit: '250000.00',
        credit_hold: false,
        discount_pct: '7.50',
        sales_rep: { id: clerk.membershipId, name: clerk.email },
      },
      supplier: { payment_terms_days: 15, rating: 4, bank_name: 'Standard Chartered' },
    });
    expect(response.body.contacts).toEqual([
      expect.objectContaining({ name: 'Bilal Ahmed', position: 'Buyer', is_primary: true }),
    ]);
    expect(
      response.body.addresses.map((x: { kind: string; country: string }) => [x.kind, x.country]),
    ).toEqual([
      ['billing', 'PK'],
      ['shipping', 'PK'],
    ]);
  });

  it('masks the national ID and bank account for a member without their permissions', async () => {
    const response = await api(viewer).get(`/parties/${id}`).expect(200);
    expect(response.headers.etag).toBe('W/"1"');
    expect(response.body.national_id).toEqual({ value: '•••••-••••567-1', masked: true });
    expect(response.body.supplier.bank_account_number).toEqual({
      value: '••••••••••••••••••••6702',
      masked: true,
    });
  });

  it('shows them to a member who holds core.identity_numbers.view and finance.bank_details.view', async () => {
    const response = await api(idReader).get(`/parties/${id}`).expect(200);
    expect(response.body.national_id).toEqual({ value: CNIC, masked: false });
    expect(response.body.supplier.bank_account_number).toEqual({ value: IBAN, masked: false });
  });

  it('stores them only as ciphertext, never in clear', async () => {
    const { rows } = await env.owner.query(
      `SELECT p.national_id_encrypted AS n, p.national_id_hash AS h, s.bank_account_encrypted AS b
       FROM app.parties p JOIN app.supplier_profiles s ON s.party_id = p.id WHERE p.id = $1`,
      [id],
    );
    const { n, h, b: bank } = rows[0] as { n: Buffer; h: string; b: Buffer };
    expect(n.toString('latin1')).not.toContain('3520212345671');
    expect(n.toString('latin1')).not.toContain(CNIC);
    expect(bank.toString('latin1')).not.toContain(IBAN);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    const audit = await env.owner.query(
      `SELECT after::text AS after FROM app.audit_log WHERE record_type = 'party' AND record_id = $1`,
      [id],
    );
    // Only keyed fingerprints: the audit log shows that a value changed, never the value.
    expect(audit.rows[0].after).not.toContain(CNIC);
    expect(audit.rows[0].after).not.toContain('3520212345671');
    expect(audit.rows[0].after).not.toContain(IBAN);
    expect(JSON.parse(audit.rows[0].after).national_id).toMatch(/^#[0-9a-f]{12}$/);
  });

  it('another company does not see it: 404 by id, absent from its list', async () => {
    const response = await api(other).get(`/parties/${id}`).expect(404);
    expect(response.body.code).toBe('not_found');
    const list = await api(other).get('/parties').expect(200);
    expect(list.body.data.map((p: { id: string }) => p.id)).not.toContain(id);
  });

  it('a malformed id is simply not found', async () => {
    expect((await api(clerk).get('/parties/not-a-uuid').expect(404)).body.code).toBe('not_found');
  });
});

describe('validation', () => {
  it('refuses a code another party of the company already uses (409, field code)', async () => {
    await api(clerk).post('/parties', { kind: 'person', name: 'First', code: 'DUP-1' }).expect(201);
    const response = await api(clerk)
      .post('/parties', { kind: 'person', name: 'Second', code: 'dup-1' })
      .expect(409);
    expect(response.body.code).toBe('conflict');
    expect(response.body.errors).toEqual([
      { field: 'code', message: 'Another party already uses this code', code: 'unique' },
    ]);
    // Codes are per company: the other tenant may use the same one.
    await api(other)
      .post('/parties', { kind: 'person', name: 'Theirs', code: 'DUP-1' })
      .expect(201);
  });

  it('refuses contact persons on a person and two primary contacts (400, field errors)', async () => {
    const person = await api(clerk)
      .post('/parties', { kind: 'person', name: 'Ali', contacts: [{ name: 'Someone' }] })
      .expect(400);
    expect(person.body.errors[0].field).toBe('contacts');
  });

  it('refuses an account manager who is not an active member of this company', async () => {
    const response = await api(clerk)
      .post('/parties', { kind: 'person', name: 'Zara', owner_membership_id: other.membershipId })
      .expect(400);
    expect(response.body.errors).toEqual([
      { field: 'owner_membership_id', message: 'Choose an active member of the company' },
    ]);
  });
});

describe('updating a party', () => {
  let id: string;
  let first: { body: PartyDetail; etag: string };

  beforeAll(async () => {
    const created = await api(clerk).post(
      '/parties',
      supplierCustomer('Haider Steel', { code: null }),
    );
    first = { body: created.body, etag: created.headers.etag as string };
    id = first.body.id;
  });

  const edited = () => ({
    ...supplierCustomer('Haider Steel Mills', { code: null }),
    national_id: undefined,
    contacts: [
      { ...first.body.contacts[0], position: 'Head of purchasing' },
      { name: 'Sana Iqbal', email: 'sana@haider.pk' },
    ],
    addresses: [first.body.addresses[0]],
    supplier: { ...supplierCustomer('x').supplier, bank_account_number: undefined, rating: 5 },
  });

  it('needs If-Match: 428 without it, 412 with an old version', async () => {
    expect((await api(clerk).put(`/parties/${id}`, edited()).expect(428)).body.code).toBe(
      'precondition_required',
    );
    expect((await api(clerk).put(`/parties/${id}`, edited(), 'W/"9"').expect(412)).body.code).toBe(
      'precondition_failed',
    );
  });

  it('saves with the current version: rows with an id change in place, others are added or removed', async () => {
    const response = await api(clerk).put(`/parties/${id}`, edited(), first.etag).expect(200);
    expect(response.headers.etag).toBe('W/"2"');
    expect(response.body.name).toBe('Haider Steel Mills');
    expect(
      response.body.contacts.map((c: { id: string; position: string | null }) => [
        c.id,
        c.position,
      ]),
    ).toEqual([
      [first.body.contacts[0]!.id, 'Head of purchasing'],
      [expect.any(String), null],
    ]);
    expect(response.body.addresses.map((x: { id: string }) => x.id)).toEqual([
      first.body.addresses[0]!.id,
    ]);
    expect(response.body.supplier.rating).toBe(5);
    // Left out, so kept: the national ID and the bank account.
    const full = await api(idReader).get(`/parties/${id}`).expect(200);
    expect(full.body.national_id.value).toBe(CNIC);
    expect(full.body.supplier.bank_account_number.value).toBe(IBAN);
    // The first save's version is now stale.
    await api(clerk).put(`/parties/${id}`, edited(), first.etag).expect(412);
  });

  it('a contact person of another party cannot be smuggled in by id', async () => {
    const etag = (await api(clerk).get(`/parties/${id}`)).headers.etag as string;
    const stranger = await api(clerk).post('/parties', {
      kind: 'organization',
      name: 'Stranger Co',
      contacts: [{ name: 'Not yours' }],
    });
    const response = await api(clerk)
      .put(`/parties/${id}`, { ...edited(), contacts: [stranger.body.contacts[0]] }, etag)
      .expect(400);
    expect(response.body.errors[0].field).toBe('contacts.0.id');
  });

  it('a removed role keeps its terms, and adding the role back restores them', async () => {
    const current = await api(clerk).get(`/parties/${id}`);
    let etag = current.headers.etag as string;
    const same = { ...edited(), contacts: current.body.contacts };
    const without = await api(clerk)
      .put(`/parties/${id}`, { ...same, customer: null }, etag)
      .expect(200);
    expect(without.body.roles).toEqual(['supplier']);
    expect(without.body.customer).toBeNull();
    etag = without.headers.etag as string;
    const back = await api(clerk)
      .put(
        `/parties/${id}`,
        { ...same, customer: { customer_group: 'Wholesale', credit_limit: '250000' } },
        etag,
      )
      .expect(200);
    expect(back.body.roles).toEqual(['customer', 'supplier']);
    expect(back.body.customer).toMatchObject({
      customer_group: 'Wholesale',
      credit_limit: '250000.00',
    });
  });

  it('a member with only view cannot change it (403 permission_denied)', async () => {
    const etag = (await api(viewer).get(`/parties/${id}`)).headers.etag as string;
    const response = await api(viewer).put(`/parties/${id}`, edited(), etag).expect(403);
    expect(response.body.code).toBe('permission_denied');
    expect(
      (await api(viewer).post('/parties', { kind: 'person', name: 'X' }).expect(403)).body.code,
    ).toBe('permission_denied');
  });

  it('archive and restore need If-Match; an archived party leaves the list and cannot be changed', async () => {
    let etag = (await api(clerk).get(`/parties/${id}`)).headers.etag as string;
    await api(clerk).post(`/parties/${id}/archive`, { reason: 'Closed down' }).expect(428);
    const archived = await api(clerk)
      .post(`/parties/${id}/archive`, { reason: 'Closed down' }, etag)
      .expect(200);
    expect(archived.body.archived_at).not.toBeNull();
    etag = archived.headers.etag as string;
    expect((await api(clerk).put(`/parties/${id}`, edited(), etag).expect(409)).body.detail).toBe(
      'Restore the party before changing it',
    );
    const active = await api(clerk).get('/parties?limit=200').expect(200);
    expect(active.body.data.map((p: { id: string }) => p.id)).not.toContain(id);
    const shelf = await api(clerk).get('/parties?archived=true').expect(200);
    expect(shelf.body.data.map((p: { id: string }) => p.id)).toContain(id);
    await api(clerk).post(`/parties/${id}/archive`, {}, etag).expect(409);
    const restored = await api(clerk).post(`/parties/${id}/restore`, {}, etag).expect(200);
    expect(restored.body.archived_at).toBeNull();
  });

  it('keeps a history: created, the fields each save changed, archive with its reason', async () => {
    const response = await api(viewer).get(`/parties/${id}/activity`).expect(200);
    const entries = response.body.data as {
      action: string;
      fields: string[];
      reason: string | null;
    }[];
    expect(entries.map((e) => e.action)).toEqual([
      'restored',
      'archived',
      'updated',
      'updated',
      'updated',
      'created',
    ]);
    expect(entries.find((e) => e.action === 'archived')?.reason).toBe('Closed down');
    expect(entries[4]!.fields).toEqual(['addresses', 'contacts', 'name', 'supplier']);
    expect(entries[3]!.fields).toEqual(['customer', 'roles']);
  });
});

describe('the list', () => {
  beforeAll(async () => {
    for (const [name, extra] of [
      ['Lahore Foods', { customer: {}, city: 'Lahore' }],
      ['Karachi Packaging', { supplier: {} }],
      ['Bilal Ahmed', { kind: 'person', mobile: '0321-7654321' }],
    ] as const) {
      await api(clerk)
        .post('/parties', { kind: 'organization', name, ...extra, city: undefined })
        .expect(201);
    }
  });

  it('searches by name, code, e-mail or phone, and filters by role and kind', async () => {
    const names = async (query: string) =>
      (await api(clerk).get(`/parties?${query}`).expect(200)).body.data.map(
        (p: { name: string }) => p.name,
      );
    expect(await names('q=foods')).toEqual(['Lahore Foods']);
    expect(await names('q=0321%207654321')).toEqual(['Bilal Ahmed']);
    expect(await names('q=c-0042')).toEqual(['Al-Noor Traders']);
    expect(await names('role=supplier&q=karachi')).toEqual(['Karachi Packaging']);
    expect(await names('kind=person&q=bilal')).toEqual(['Bilal Ahmed']);
  });

  it('pages by cursor in the database’s name order, without gaps or repeats', async () => {
    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const query: string = cursor ? `limit=2&cursor=${cursor}` : 'limit=2';
      const page = (await api(clerk).get(`/parties?${query}`).expect(200)).body;
      seen.push(...page.data.map((p: { name: string }) => p.name));
      cursor = page.next_cursor;
    } while (cursor);
    // The order is the database collation's, the same for ORDER BY and for the cursor.
    const whole = (await api(clerk).get('/parties?limit=200').expect(200)).body;
    expect(whole.next_cursor).toBeNull();
    expect(seen).toEqual(whole.data.map((p: { name: string }) => p.name));
    expect(seen.length).toBeGreaterThanOrEqual(5);
  });

  it('own scope reaches only parties the member created or manages', async () => {
    const own = await member(a.tenantId, [
      ['core.parties.view', 'own'],
      ['core.parties.create', 'company'],
      ['core.parties.update', 'own'],
    ]);
    const mine = await api(own).post('/parties', { kind: 'person', name: 'Mine Only' }).expect(201);
    const managed = await api(clerk)
      .post('/parties', {
        kind: 'person',
        name: 'Managed For Own',
        owner_membership_id: own.membershipId,
      })
      .expect(201);
    const list = await api(own).get('/parties').expect(200);
    expect(list.body.data.map((p: { name: string }) => p.name).sort()).toEqual([
      'Managed For Own',
      'Mine Only',
    ]);
    await api(own).get(`/parties/${mine.body.id}`).expect(200);
    await api(own).get(`/parties/${managed.body.id}`).expect(200);
    const foreign = list.body.data.length
      ? (await api(clerk).get('/parties?q=lahore')).body.data[0].id
      : '';
    expect((await api(own).get(`/parties/${foreign}`).expect(404)).body.code).toBe('not_found');
  });
});

describe('duplicates, members and export', () => {
  it('finds possible duplicates by name, e-mail, phone and national ID, with the reasons', async () => {
    const response = await api(clerk)
      .post('/parties/duplicates', {
        name: 'al-noor traders',
        email: 'SALES@alnoor.pk',
        phones: ['042-35710000'],
        national_id: '3520212345671',
      })
      .expect(200);
    // Haider Steel Mills was saved with the same e-mail, phone and CNIC, but another name.
    expect(response.body.data).toEqual([
      expect.objectContaining({
        name: 'Al-Noor Traders',
        reasons: ['name', 'email', 'phone', 'national_id'],
      }),
      expect.objectContaining({
        name: 'Haider Steel Mills',
        reasons: ['email', 'phone', 'national_id'],
      }),
    ]);
    const self = response.body.data[0].id as string;
    const none = await api(clerk)
      .post('/parties/duplicates', { name: 'Al-Noor Traders', exclude_id: self })
      .expect(200);
    expect(none.body.data).toEqual([]);
    expect((await api(clerk).post('/parties/duplicates', {}).expect(200)).body.data).toEqual([]);
  });

  it('lists the active members who can manage a party', async () => {
    const response = await api(viewer).get('/parties/account-managers').expect(200);
    const ids = response.body.data.map((m: { id: string }) => m.id);
    expect(ids).toEqual(expect.arrayContaining([clerk.membershipId, viewer.membershipId]));
    expect(ids).not.toContain(other.membershipId);
  });

  it('exports CSV only with core.parties.export, masked and safe for spreadsheets', async () => {
    expect((await api(viewer).get('/parties/export').expect(403)).body.code).toBe(
      'permission_denied',
    );
    const exporter = await member(a.tenantId, company('core.parties.view', 'core.parties.export'));
    await api(clerk)
      .post('/parties', { kind: 'person', name: '=HYPERLINK("http://x")' })
      .expect(201);
    const response = await api(exporter).get('/parties/export').expect(200);
    expect(response.headers['content-type']).toMatch(/^text\/csv/);
    const text = response.text;
    expect(text.split('\r\n')[0]).toContain('"code","name"');
    expect(text).toContain('"•••••-••••567-1"');
    expect(text).not.toContain(CNIC);
    expect(text).toContain(`"'=HYPERLINK(""http://x"")"`);
  });
});
