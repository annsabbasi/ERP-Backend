"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AUTH_CONFIG = void 0;
exports.readAuthConfig = readAuthConfig;
const db_1 = require("@erp/db");
const DEFAULT_ORIGINS = 'http://localhost:5173,http://localhost:5174';
function readAuthConfig(env = process.env) {
    const jwks = env.AUTH_JWKS ? JSON.parse(env.AUTH_JWKS) : null;
    const key = env.AUTH_ENCRYPTION_KEY ? Buffer.from(env.AUTH_ENCRYPTION_KEY, 'base64url') : null;
    if (key && key.length !== 32)
        throw new Error('AUTH_ENCRYPTION_KEY must be 32 bytes (base64url)');
    if (!(0, db_1.isLocalOnly)(env) && (!jwks || !key)) {
        throw new Error('AUTH_JWKS and AUTH_ENCRYPTION_KEY must be set outside local-only mode');
    }
    return {
        jwks,
        encryptionKey: key,
        apiUrl: (env.API_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
        webUrl: (env.WEB_URL ?? 'http://localhost:5173').replace(/\/$/, ''),
        consoleUrl: (env.CONSOLE_URL ?? 'http://localhost:5174').replace(/\/$/, ''),
        origins: (env.CORS_ORIGINS ?? DEFAULT_ORIGINS)
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean),
        cookieDomain: env.AUTH_COOKIE_DOMAIN || undefined,
        accessTokenSeconds: 600,
        sessionDays: 30,
        staffIdleMinutes: 30,
        failureDelayMs: Number(env.AUTH_FAILURE_DELAY_MS ?? 500),
        redisPrefix: env.REDIS_KEY_PREFIX ?? 'erp:',
    };
}
exports.AUTH_CONFIG = Symbol('AUTH_CONFIG');
//# sourceMappingURL=auth.config.js.map