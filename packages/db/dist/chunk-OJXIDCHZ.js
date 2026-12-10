var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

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

export {
  __export,
  LOCAL_HOSTS,
  GUARDED_URLS,
  isLocalOnly,
  hostOf,
  nonLocalUrls,
  assertLocalOnly
};
