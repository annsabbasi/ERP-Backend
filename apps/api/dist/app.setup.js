"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.API_PREFIX = void 0;
exports.configureApp = configureApp;
const common_1 = require("@nestjs/common");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const problem_filter_1 = require("./common/problem.filter");
const request_context_1 = require("./common/request-context");
const staff_auth_controller_1 = require("./modules/auth/staff-auth.controller");
/** Every route lives under this prefix (§11.9). */
exports.API_PREFIX = 'api/v1';
const DEFAULT_CORS_ORIGINS = 'http://localhost:5173,http://localhost:5174';
/** What the desktop app's window sends as its origin: it loads the web app from files. */
const DESKTOP_ORIGINS = new Set(['null', 'file://']);
/** Shared by main.ts, the OpenAPI build and the e2e tests, so all serve the same routes. */
function configureApp(app) {
    // Company routes under /api/v1; Platform Console routes name /api/platform/v1 themselves.
    app.setGlobalPrefix(exports.API_PREFIX, {
        exclude: [{ path: `${staff_auth_controller_1.PLATFORM_PREFIX}/{*path}`, method: common_1.RequestMethod.ALL }],
    });
    app.use((0, request_context_1.appContextMiddleware)());
    app.use((0, cookie_parser_1.default)());
    // Behind a proxy, TRUST_PROXY (hops) makes req.ip the client's address for rate limits.
    const trust = process.env.TRUST_PROXY;
    if (trust)
        app.set('trust proxy', Number(trust));
    const origins = (process.env.CORS_ORIGINS ?? DEFAULT_CORS_ORIGINS)
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);
    const shared = {
        // An explicit list: browsers may not send X-ERP-Client, which marks the desktop main
        // process (QA finding F5).
        allowedHeaders: ['Accept', 'Authorization', 'Content-Type', 'If-Match', 'X-Correlation-Id'],
        exposedHeaders: [
            'X-Correlation-Id',
            'ETag',
            'RateLimit-Limit',
            'RateLimit-Remaining',
            'Retry-After',
            'X-Access-Version',
        ],
    };
    app.enableCors((req, callback) => {
        const origin = req.header('origin');
        // The installed desktop app shows the web app from its files: its window calls with origin
        // "null" (or "file://") and a bearer token, never a cookie. It is let in without
        // credentials, so a page elsewhere with an opaque origin gains nothing a script could not.
        if (origin !== undefined && DESKTOP_ORIGINS.has(origin)) {
            callback(null, { ...shared, origin, credentials: false });
            return;
        }
        // The web app's refresh cookie: only these origins may send it.
        callback(null, { ...shared, origin: origins, credentials: true });
    });
    // Registered on the app, not as a provider, so unknown routes get problem details too.
    app.useGlobalFilters(app.get(problem_filter_1.ProblemFilter));
    app.enableShutdownHooks();
    return app;
}
//# sourceMappingURL=app.setup.js.map