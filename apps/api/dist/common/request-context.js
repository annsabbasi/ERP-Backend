"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clsOptions = exports.CTX = exports.CORRELATION_HEADER = void 0;
exports.correlationIdFor = correlationIdFor;
exports.appContextMiddleware = appContextMiddleware;
const contracts_1 = require("@erp/contracts");
const nestjs_cls_1 = require("nestjs-cls");
// Request context (nestjs-cls, Part 10 §10.5.3): the correlation id of every request, and
// from Stage 3 the tenant and membership taken from the access token. Never from a header.
exports.CORRELATION_HEADER = 'x-correlation-id';
/** Keys stored in the request context. */
exports.CTX = {
    tenantId: 'tenantId',
    membershipId: 'membershipId',
    /** The member's effective access (TenantGuard), for ScopeService. */
    access: 'access',
    tx: 'tx',
};
const SAFE_ID = /^[A-Za-z0-9._-]{8,64}$/;
/** A caller's correlation id is reused when it is well formed; otherwise a new one is made. */
function correlationIdFor(request) {
    const given = request.headers[exports.CORRELATION_HEADER];
    return typeof given === 'string' && SAFE_ID.test(given) ? given : (0, contracts_1.uuidv7)();
}
/** The context is opened by Express middleware (see appContextMiddleware), not by Nest. */
exports.clsOptions = { global: true, middleware: { mount: false } };
/**
 * Mounted on the whole Express app, before every route: the company routes under /api/v1,
 * the Platform Console routes outside that prefix, and unknown paths (their 404 problem
 * carries the correlation id too).
 */
function appContextMiddleware() {
    return new nestjs_cls_1.ClsMiddleware({
        generateId: true,
        idGenerator: (request) => correlationIdFor(request),
        setup: (cls, _request, response) => {
            response.setHeader('X-Correlation-Id', cls.getId());
        },
    }).use;
}
//# sourceMappingURL=request-context.js.map