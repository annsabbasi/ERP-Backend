"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TESTER_FEATURES = void 0;
exports.testerSeedAllowed = testerSeedAllowed;
exports.slugOf = slugOf;
exports.generatedPassword = generatedPassword;
exports.seedTester = seedTester;
// Test accounts for the hosted test server (docs/adr/0011-hosted-test-server.md): a company with
// an Owner, so a tester can sign in from the desktop app before onboarding exists (Stage 5).
//
//   ERP_ENVIRONMENT=staging pnpm --filter @erp/api staging:seed-tester \
//     --email adil@example.com --name "Adil" --out testers.txt [--company "ERP Test Company"]
//
// Refused outside local-only mode unless ERP_ENVIRONMENT=staging, so it can never run against
// production. The password is generated, at least 15 characters (single-factor, Part 05 §5.4),
// and appended to --out; it is never printed. Running it again for the same e-mail gives a new
// password.
const node_fs_1 = require("node:fs");
const node_crypto_1 = require("node:crypto");
const contracts_1 = require("@erp/contracts");
const db_1 = require("@erp/db");
const passwords_1 = require("../modules/auth/passwords");
const sign_in_service_1 = require("../modules/auth/sign-in.service");
const cli_support_1 = require("./cli-support");
/** Where the command may run: a local database, or a server marked as the test server. */
function testerSeedAllowed(env) {
    return (0, db_1.isLocalOnly)(env) || env.ERP_ENVIRONMENT === 'staging';
}
/** A company's web-address name from its display name: a-z, 0-9 and hyphens, 3–40 characters. */
function slugOf(name) {
    const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40)
        .replace(/-+$/g, '');
    if (slug.length < 3)
        throw new Error('--company needs at least three letters or digits');
    return slug;
}
/** A random password of 24 characters from a URL-safe alphabet. */
function generatedPassword() {
    return (0, node_crypto_1.randomBytes)(18).toString('base64url');
}
/** The test company with this name and its protected Owner role, created on first use. */
async function company(db, name) {
    const slug = slugOf(name);
    const found = await db.tenant.findUnique({ where: { slug } });
    const tenantId = found?.id ?? (0, contracts_1.uuidv7)();
    if (!found) {
        const code = await (0, contracts_1.generateTenantCode)(async (candidate) => Boolean(await db.tenant.findUnique({ where: { code: candidate } })));
        await db.tenant.create({
            data: {
                id: tenantId,
                code,
                slug,
                displayName: name,
                legalName: `${name} (Pvt) Ltd`,
                country: 'PK',
                baseCurrency: 'PKR',
                timezone: 'Asia/Karachi',
                industryKey: 'general',
                status: 'active',
                region: 'ap-southeast-1',
            },
        });
    }
    return db.$transaction(async (tx) => {
        await tx.$executeRaw `SELECT set_config('app.tenant_id', ${tenantId}, true)`;
        if (!found) {
            const legalEntity = (0, contracts_1.uuidv7)();
            await tx.$executeRaw `
        INSERT INTO app.legal_entities (id, tenant_id, legal_name, base_currency)
        VALUES (${legalEntity}::uuid, ${tenantId}::uuid, ${`${name} (Pvt) Ltd`}, 'PKR')`;
            await tx.$executeRaw `
        INSERT INTO app.branches (id, tenant_id, legal_entity_id, name, code, type)
        VALUES (${(0, contracts_1.uuidv7)()}::uuid, ${tenantId}::uuid, ${legalEntity}::uuid, 'Head Office', 'HQ', 'office')`;
        }
        await tx.$executeRaw `
      INSERT INTO app.roles (id, tenant_id, key, name, description, origin, is_protected)
      VALUES (${(0, contracts_1.uuidv7)()}::uuid, ${tenantId}::uuid, 'owner', 'Owner',
              'The company’s owner: everything the company is entitled to (Part 04 §4.1).',
              'template', true)
      ON CONFLICT (tenant_id, key) DO NOTHING`;
        const [role] = await tx.$queryRaw `
      SELECT id FROM app.roles
      WHERE tenant_id = ${tenantId}::uuid AND key = 'owner' AND is_protected AND archived_at IS NULL`;
        if (!role)
            throw new Error(`${name} has an "owner" role that is not the protected Owner`);
        return { tenantId, ownerRole: role.id };
    });
}
/**
 * Business features the test company has so testers can try them: Budget setup (with the
 * General Ledger it needs), Inventory stock with its cost prices, reorder suggestions, transfers,
 * adjustments and stock counts, and price lists. Core services are always on.
 */
exports.TESTER_FEATURES = [
    'finance.core',
    'finance.budgets',
    'inventory.stock',
    'inventory.valuation',
    'inventory.reorder',
    'inventory.transfers',
    'inventory.adjustments',
    'inventory.counts',
    'sales.pricing',
];
/**
 * Creates the tester (or gives them a new password), the company on first use, and makes them
 * its Owner. Returns the new password; the caller decides where it goes.
 */
async function seedTester(db, input) {
    const email = input.email.trim();
    const name = input.name?.trim() || email.split('@')[0];
    const companyName = input.company?.trim() || 'ERP Test Company';
    const normalized = (0, sign_in_service_1.normalizeEmail)(email);
    const user = (await db.user.findUnique({
        where: {
            emailNormalized_accountKind: { emailNormalized: normalized, accountKind: 'member' },
        },
    })) ??
        (await db.user.create({
            data: { id: (0, contracts_1.uuidv7)(), email, emailNormalized: normalized, name, status: 'active' },
        }));
    const password = generatedPassword();
    const credential = {
        hash: await (0, passwords_1.hashPassword)(password),
        algorithm: passwords_1.ARGON2_ALGORITHM,
        params: passwords_1.ARGON2_PARAMS,
        singleFactorOk: true,
        changedAt: new Date(),
    };
    const existing = await db.credential.findUnique({
        where: { userId_kind: { userId: user.id, kind: 'password' } },
    });
    if (existing)
        await db.credential.update({ where: { id: existing.id }, data: credential });
    else
        await db.credential.create({
            data: { id: (0, contracts_1.uuidv7)(), userId: user.id, kind: 'password', ...credential },
        });
    const { tenantId, ownerRole } = await company(db, companyName);
    await db.tenantEntitlement.createMany({
        data: exports.TESTER_FEATURES.map((featureKey) => ({
            tenantId,
            featureKey,
            state: 'on',
            source: 'template',
            reason: 'Test server company',
            changedBy: user.id,
        })),
        skipDuplicates: true,
    });
    await db.$transaction(async (tx) => {
        await tx.$executeRaw `SELECT set_config('app.tenant_id', ${tenantId}, true)`;
        await tx.$executeRaw `
      INSERT INTO app.memberships (id, tenant_id, user_id, kind, display_name, status)
      VALUES (${(0, contracts_1.uuidv7)()}::uuid, ${tenantId}::uuid, ${user.id}::uuid, 'member', ${name}, 'active')
      ON CONFLICT (tenant_id, user_id) DO UPDATE SET status = 'active'`;
        await tx.$executeRaw `
      INSERT INTO app.membership_roles (tenant_id, membership_id, role_id)
      SELECT ${tenantId}::uuid, m.id, ${ownerRole}::uuid FROM app.memberships m
      WHERE m.tenant_id = ${tenantId}::uuid AND m.user_id = ${user.id}::uuid
      ON CONFLICT DO NOTHING`;
    });
    return { password, tenantId, company: companyName };
}
if (require.main === module) {
    const { values, db } = (0, cli_support_1.startCli)('staging:seed-tester', {
        email: { type: 'string' },
        name: { type: 'string' },
        company: { type: 'string' },
        out: { type: 'string' },
    });
    void (0, cli_support_1.finish)(db, async () => {
        if (!testerSeedAllowed(process.env)) {
            throw new Error('staging:seed-tester runs only locally or with ERP_ENVIRONMENT=staging');
        }
        const email = values.email?.trim();
        const out = values.out?.trim();
        if (!email || !out) {
            throw new Error('Give --email and --out (the file that receives the password)');
        }
        const result = await seedTester(db, { email, name: values.name, company: values.company });
        (0, node_fs_1.appendFileSync)(out, `${[email, result.password, result.company].join('\t')}\n`, {
            encoding: 'utf8',
            mode: 0o600,
        });
        console.log(`Tester ${email} is the Owner of ${result.company}; the password was added to ${out}.`);
    });
}
//# sourceMappingURL=seed-tester.js.map