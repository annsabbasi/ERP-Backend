"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Local development only: a demo member who works for one or two demo companies, to try
// sign-in before onboarding exists (Stage 5):
//   pnpm --filter @erp/api dev:seed-member --email demo@erp.local --name "Demo User" [--two-companies]
// The member chooses their password from a link e-mailed to Mailpit (http://localhost:8025).
const contracts_1 = require("@erp/contracts");
const db_1 = require("@erp/db");
const account_store_1 = require("../modules/auth/account-store");
const auth_config_1 = require("../modules/auth/auth.config");
const links_service_1 = require("../modules/auth/links.service");
const mailer_service_1 = require("../modules/auth/mailer.service");
const sign_in_service_1 = require("../modules/auth/sign-in.service");
const cli_support_1 = require("./cli-support");
const SETUP_HOURS = 72;
const COMPANIES = [
    { slug: 'demo-restaurant', name: 'Demo Restaurant', industry: 'restaurant', branch: 'Gulberg' },
    { slug: 'demo-school', name: 'Demo School', industry: 'school', branch: 'Main Campus' },
];
const { values, db } = (0, cli_support_1.startCli)('dev:seed-member', {
    email: { type: 'string' },
    name: { type: 'string' },
    'two-companies': { type: 'boolean' },
});
/** The demo company with this slug, created on first use. */
async function company(db, c) {
    const found = await db.tenant.findUnique({ where: { slug: c.slug } });
    if (found)
        return found.id;
    const id = (0, contracts_1.uuidv7)();
    const code = await (0, contracts_1.generateTenantCode)(async (candidate) => Boolean(await db.tenant.findUnique({ where: { code: candidate } })));
    await db.$transaction(async (tx) => {
        await tx.tenant.create({
            data: {
                id,
                code,
                slug: c.slug,
                displayName: c.name,
                legalName: `${c.name} (Pvt) Ltd`,
                country: 'PK',
                baseCurrency: 'PKR',
                timezone: 'Asia/Karachi',
                industryKey: c.industry,
                status: 'active',
                region: 'ap-southeast-1',
            },
        });
        await tx.$executeRaw `SELECT set_config('app.tenant_id', ${id}, true)`;
        const legalEntity = (0, contracts_1.uuidv7)();
        await tx.$executeRaw `
      INSERT INTO app.legal_entities (id, tenant_id, legal_name, base_currency)
      VALUES (${legalEntity}::uuid, ${id}::uuid, ${`${c.name} (Pvt) Ltd`}, 'PKR')`;
        await tx.$executeRaw `
      INSERT INTO app.branches (id, tenant_id, legal_entity_id, name, code, type)
      VALUES (${(0, contracts_1.uuidv7)()}::uuid, ${id}::uuid, ${legalEntity}::uuid, ${c.branch}, 'MAIN',
              ${c.industry === 'school' ? 'campus' : 'outlet'})`;
    });
    return id;
}
void (0, cli_support_1.finish)(db, async () => {
    if (!(0, db_1.isLocalOnly)(process.env))
        throw new Error('dev:seed-member runs only in local-only mode');
    const email = values.email?.trim() ?? 'demo@erp.local';
    const name = values.name?.trim() ?? 'Demo User';
    const normalized = (0, sign_in_service_1.normalizeEmail)(email);
    const user = (await db.user.findUnique({
        where: {
            emailNormalized_accountKind: { emailNormalized: normalized, accountKind: 'member' },
        },
    })) ??
        (await db.user.create({
            data: { id: (0, contracts_1.uuidv7)(), email, emailNormalized: normalized, name, status: 'active' },
        }));
    for (const c of COMPANIES.slice(0, values['two-companies'] ? 2 : 1)) {
        const tenantId = await company(db, c);
        await db.$transaction(async (tx) => {
            await tx.$executeRaw `SELECT set_config('app.tenant_id', ${tenantId}, true)`;
            await tx.$executeRaw `
        INSERT INTO app.memberships (id, tenant_id, user_id, kind, display_name, status)
        VALUES (${(0, contracts_1.uuidv7)()}::uuid, ${tenantId}::uuid, ${user.id}::uuid, 'member', ${name}, 'active')
        ON CONFLICT (tenant_id, user_id) DO NOTHING`;
        });
    }
    const config = (0, auth_config_1.readAuthConfig)();
    const token = await new links_service_1.LinksService().issue(new account_store_1.AccountStore(db, 'member'), user.id, 'setup', SETUP_HOURS * 60);
    await new mailer_service_1.MailerService().send({
        template: 'account_setup',
        to: email,
        data: { name, link: `${config.webUrl}/reset/${token}`, expires_hours: String(SETUP_HOURS) },
    });
    console.log(`Demo member ${email} is ready in ${values['two-companies'] ? 'two companies' : 'one company'}; ` +
        'open Mailpit (http://localhost:8025) for the link that sets the password.');
});
//# sourceMappingURL=seed-demo-member.js.map