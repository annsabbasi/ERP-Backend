"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDesktopRequest = isDesktopRequest;
exports.clientMeta = clientMeta;
exports.refreshTokenOf = refreshTokenOf;
exports.deliver = deliver;
exports.clearRefreshCookie = clearRefreshCookie;
const problem_1 = require("../../common/problem");
// Where the refresh token travels (§10.6). Web: an httpOnly, Secure, SameSite=Strict cookie
// scoped to the auth routes, never readable by the page. Desktop: the main process sends
// X-ERP-Client: desktop and keeps the token itself (safeStorage); the page never sees it.
//
// A request counts as the desktop's only when it also has no Origin header: browsers send one
// on every cross-origin POST, the desktop main process none. Otherwise a script in a web page
// could add the header and get the cookie's token back in a readable body (QA finding F5).
const COOKIES = {
    app: { name: 'erp_rt', path: '/api/v1/auth' },
    console: { name: 'erp_staff_rt', path: '/api/platform/v1/auth' },
};
/** The desktop main process: the desktop header and no Origin (no browser page). */
function isDesktopRequest(request) {
    return request.headers['x-erp-client'] === 'desktop' && request.headers.origin === undefined;
}
function clientMeta(request) {
    return {
        client: isDesktopRequest(request) ? 'desktop' : 'web',
        ip: request.ip ?? null,
        userAgent: request.headers['user-agent'] ?? null,
    };
}
/**
 * The refresh token of the request: the desktop sends it in the body; the web app's comes in
 * its cookie, accepted only from an allowed origin (CSRF, together with SameSite=Strict).
 */
function refreshTokenOf(request, audience, config, bodyToken) {
    if (bodyToken)
        return { token: bodyToken, from: 'body' };
    const cookie = request.cookies?.[COOKIES[audience].name];
    if (!cookie)
        return undefined;
    const origin = request.headers.origin;
    if (!origin || !config.origins.includes(origin)) {
        throw new problem_1.ProblemException('permission_denied', 'Requests with the sign-in cookie must come from the app');
    }
    return { token: cookie, from: 'cookie' };
}
/**
 * Sends the signed-in body. The refresh token goes in the body only to the desktop main
 * process, and on a refresh only when the old token came in the body too; a token that came
 * from the cookie is always answered with the cookie.
 */
function deliver(request, response, audience, config, body, refreshToken, presented) {
    if (!refreshToken)
        return body;
    if (isDesktopRequest(request) && presented?.from !== 'cookie') {
        return { ...body, refresh_token: refreshToken };
    }
    response.cookie(COOKIES[audience].name, refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        path: COOKIES[audience].path,
        domain: config.cookieDomain,
        maxAge: config.sessionDays * 86_400_000,
    });
    return body;
}
function clearRefreshCookie(response, audience, config) {
    response.clearCookie(COOKIES[audience].name, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        path: COOKIES[audience].path,
        domain: config.cookieDomain,
    });
}
//# sourceMappingURL=http.js.map