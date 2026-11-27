// Test server only (docs/adr/0011-hosted-test-server.md): gives the application's database roles
// a login and the passwords from the service's variables, before the migrations run, so the API
// can connect as app_user, app_auth and app_platform and jobs as app_ops. The migrations create
// these roles without a login when they do not exist; this creates them with one first.
// Refuses to run unless ERP_ENVIRONMENT=staging. Never prints a password.
import pg from 'pg';

if (process.env.ERP_ENVIRONMENT !== 'staging') {
  console.error('staging-roles: runs only with ERP_ENVIRONMENT=staging');
  process.exit(1);
}

const ROLES = [
  ['app_user', 'APP_USER_PASSWORD', 'NOBYPASSRLS'],
  ['app_ops', 'APP_OPS_PASSWORD', 'BYPASSRLS'],
  ['app_auth', 'APP_AUTH_PASSWORD', 'NOBYPASSRLS'],
  ['app_platform', 'APP_PLATFORM_PASSWORD', 'NOBYPASSRLS'],
];

const url = new URL(process.env.DIRECT_URL ?? '');
url.searchParams.delete('schema');
const client = new pg.Client({ connectionString: url.toString() });
await client.connect();
try {
  for (const [role, variable, attributes] of ROLES) {
    const password = process.env[variable];
    if (!password || password.length < 24) throw new Error(`${variable} is missing or too short`);
    const { rows } = await client.query('SELECT quote_literal($1) AS literal', [password]);
    const exists = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [role]);
    await client.query(
      exists.rowCount
        ? `ALTER ROLE ${role} LOGIN PASSWORD ${rows[0].literal}`
        : `CREATE ROLE ${role} LOGIN ${attributes} PASSWORD ${rows[0].literal}`,
    );
    console.log(`staging-roles: ${role} can log in`);
  }
} finally {
  await client.end();
}
