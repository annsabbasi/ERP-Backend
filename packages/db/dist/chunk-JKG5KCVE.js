import {
  assertLocalOnly,
  isLocalOnly
} from "./chunk-OJXIDCHZ.js";

// src/roles.ts
import pg from "pg";
var LOGIN_ROLES = [
  { role: "app_user", url: "DATABASE_URL" },
  { role: "app_ops", url: "OPS_DATABASE_URL" },
  { role: "app_auth", url: "AUTH_DATABASE_URL" },
  { role: "app_platform", url: "PLATFORM_DATABASE_URL" }
];
async function enableLocalLoginRoles(env, adminUrl = env.DIRECT_URL) {
  if (!isLocalOnly(env)) throw new Error("db:local-roles runs only while LOCAL_ONLY is on");
  assertLocalOnly({ ...env, DIRECT_URL: adminUrl }, "db:local-roles");
  if (!adminUrl) throw new Error("db:local-roles needs DIRECT_URL (the database owner)");
  const admin = new pg.Client({ connectionString: withoutSchema(adminUrl) });
  await admin.connect();
  const done = [];
  try {
    for (const { role, url } of LOGIN_ROLES) {
      const value = env[url];
      if (!value) continue;
      const parsed = new URL(value);
      if (decodeURIComponent(parsed.username) !== role) {
        throw new Error(`${url} must connect as ${role}, not "${parsed.username}"`);
      }
      const password = decodeURIComponent(parsed.password);
      if (!password) throw new Error(`${url} has no password`);
      const { rows } = await admin.query(
        "SELECT format($$ALTER ROLE %I LOGIN PASSWORD %L$$, $1::text, $2::text) AS sql",
        [role, password]
      );
      await admin.query(rows[0].sql);
      done.push(role);
    }
  } finally {
    await admin.end();
  }
  return done;
}
function withoutSchema(url) {
  const u = new URL(url);
  u.searchParams.delete("schema");
  return u.toString();
}

export {
  LOGIN_ROLES,
  enableLocalLoginRoles,
  withoutSchema
};
