"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/roles.ts
var import_pg = __toESM(require("pg"), 1);

// src/local-only.ts
var LOCAL_HOSTS = /* @__PURE__ */ new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
var GUARDED_URLS = [
  "DATABASE_URL",
  "DIRECT_URL",
  "OPS_DATABASE_URL",
  "AUTH_DATABASE_URL",
  "PLATFORM_DATABASE_URL",
  "REDIS_URL"
];
function isLocalOnly(env) {
  if (env.NODE_ENV?.trim() === "production") return false;
  return env.LOCAL_ONLY?.trim() !== "0";
}
function hostOf(url) {
  try {
    return new URL(url).hostname || void 0;
  } catch {
    return void 0;
  }
}
function nonLocalUrls(env) {
  const found = [];
  for (const name of GUARDED_URLS) {
    const value = env[name]?.trim();
    if (!value) continue;
    const host = hostOf(value);
    if (!host || !LOCAL_HOSTS.has(host)) found.push({ name, host: host ?? "not a valid URL" });
  }
  return found;
}
function assertLocalOnly(env, what) {
  if (!isLocalOnly(env)) return;
  const found = nonLocalUrls(env);
  if (found.length === 0) return;
  const list = found.map(({ name, host }) => `${name} points at "${host}"`).join(", ");
  throw new Error(
    `LOCAL_ONLY is on, so ${what} refuses to run: ${list}. Only localhost, 127.0.0.1 and ::1 are allowed (docs/adr/0007-local-only-until-go-live.md).`
  );
}

// src/roles.ts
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
  const admin = new import_pg.default.Client({ connectionString: withoutSchema(adminUrl) });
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

// src/local-roles-cli.ts
try {
  process.loadEnvFile("../../.env");
} catch {
}
enableLocalLoginRoles(process.env).then((roles) => console.log(`db:local-roles: ${roles.join(" and ")} can sign in`)).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
