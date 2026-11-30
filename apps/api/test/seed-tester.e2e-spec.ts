import { createPrismaClient, type PrismaClient } from '@erp/db';
import request from 'supertest';
import {
  generatedPassword,
  seedTester,
  slugOf,
  TESTER_FEATURES,
  testerSeedAllowed,
} from '../src/cli/seed-tester';
import { singleFactorOk } from '../src/modules/auth/passwords';
import { startAuthEnv, stopAuthEnv, type AuthEnv } from './support/auth-env';

// staging:seed-tester (ADR 0011): a tester gets a company where they are the Owner, signs in with
// the generated password and reaches Parties; running it again replaces the password and adds
// nothing twice. Refused on anything but a local database or the marked test server.

let env: AuthEnv;
let db: PrismaClient;
let ip = 0;
const from = () => `10.9.0.${++ip}`;

const login = (email: string, password: string) =>
  request(env.app.getHttpServer())
    .post('/api/v1/auth/login')
    .set('X-Forwarded-For', from())
    .send({ email, password });

beforeAll(async () => {
  env = await startAuthEnv('erp_test_seed_tester');
  db = createPrismaClient(env.db.ownerUrl, { max: 2 });
}, 120_000);

afterAll(async () => {
  await db?.$disconnect();
  await stopAuthEnv(env);
});

describe('where it may run', () => {
  it('locally, or on the server marked as the test server; never in production', () => {
    expect(testerSeedAllowed({ LOCAL_ONLY: '1' })).toBe(true);
    expect(testerSeedAllowed({ LOCAL_ONLY: '0', ERP_ENVIRONMENT: 'staging' })).toBe(true);
    expect(testerSeedAllowed({ NODE_ENV: 'production', ERP_ENVIRONMENT: 'staging' })).toBe(true);
    expect(testerSeedAllowed({ NODE_ENV: 'production' })).toBe(false);
    expect(testerSeedAllowed({ LOCAL_ONLY: '0', ERP_ENVIRONMENT: 'production' })).toBe(false);
  });

  it('makes web-address names and long random passwords', () => {
    expect(slugOf('ERP Test Company')).toBe('erp-test-company');
    expect(slugOf('  Al-Noor & Sons (Pvt) Ltd ')).toBe('al-noor-sons-pvt-ltd');
    expect(() => slugOf('!!')).toThrow('at least three');
    const password = generatedPassword();
    expect(password).toHaveLength(24);
    expect(singleFactorOk(password)).toBe(true);
    expect(generatedPassword()).not.toBe(password);
  });
});

describe('a tester', () => {
  const email = 'Tester@Example.com';

  it('signs in with the generated password as the Owner of the test company and sees Parties', async () => {
    const first = await seedTester(db, { email, name: 'Adil', company: 'ERP Test Company' });
    const signedIn = await login('tester@example.com', first.password).expect(200);
    const token = signedIn.body.access_token as string;
    const access = await request(env.app.getHttpServer())
      .get('/api/v1/me/access')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(access.body).toMatchObject({ is_owner: true, tenant: { status: 'active' } });
    expect(access.body.permissions['core.parties.create']).toBeDefined();
    // Budget setup and Inventory are on for the test company, so the Owner holds them.
    expect(access.body.permissions['finance.budget_proposals.submit']).toBeDefined();
    expect(access.body.permissions['inventory.stock.receive']).toBeDefined();
    expect(access.body.permissions['inventory.costs.view']).toBeDefined();
    await request(env.app.getHttpServer())
      .post('/api/v1/parties')
      .set('Authorization', `Bearer ${token}`)
      .send({ kind: 'organization', name: 'First Customer', customer: {} })
      .expect(201);
  }, 30_000);

  it('gets a new password when run again; nothing is created twice', async () => {
    const before = await db.$queryRaw<{ n: bigint }[]>`
      SELECT count(*) AS n FROM platform.tenants WHERE slug = 'erp-test-company'`;
    const again = await seedTester(db, { email, name: 'Adil', company: 'ERP Test Company' });
    const second = await seedTester(db, { email, name: 'Adil', company: 'ERP Test Company' });
    expect((await login(email, again.password).expect(401)).body.code).toBe('invalid_credentials');
    await login(email, second.password).expect(200);
    expect(second.tenantId).toBe(again.tenantId);
    const counts = await db.$queryRaw<
      { tenants: bigint; roles: bigint; memberships: bigint; features: bigint }[]
    >`
      SELECT (SELECT count(*) FROM platform.tenants WHERE slug = 'erp-test-company') AS tenants,
             (SELECT count(*) FROM app.roles WHERE tenant_id = ${second.tenantId}::uuid AND key = 'owner') AS roles,
             (SELECT count(*) FROM app.memberships WHERE tenant_id = ${second.tenantId}::uuid) AS memberships,
             (SELECT count(*) FROM platform.tenant_entitlements WHERE tenant_id = ${second.tenantId}::uuid) AS features`;
    expect(counts[0]).toEqual({
      tenants: before[0]!.n,
      roles: 1n,
      memberships: 1n,
      features: BigInt(TESTER_FEATURES.length),
    });
  }, 30_000);
});
