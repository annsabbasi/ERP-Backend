"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProblemException = exports.STATUS_OF = void 0;
exports.titleOf = titleOf;
/** Titles per code, shown when the thrower gives none (RFC 9457 `title`). */
const TITLES = {
    feature_not_entitled: 'This feature is not part of your plan',
    permission_denied: 'You do not have permission to do this',
    not_found: 'Not found',
    validation_failed: 'Some fields are not valid',
    conflict: 'The record changed or already exists',
    precondition_required: 'Send the version you read',
    precondition_failed: 'The record was changed by someone else',
    limit_reached: 'A limit has been reached',
    period_closed: 'The period is closed',
    tenant_read_only: 'Your company account is read-only',
    approval_required: 'This needs approval first',
    rate_limited: 'Too many requests',
    unauthenticated: 'Sign-in required',
    invalid_credentials: 'The e-mail or password is not right',
    mfa_invalid: 'That code did not work',
    step_up_required: 'Confirm it is you with your authenticator first',
    link_invalid: 'This link has expired or was already used',
    internal_error: 'Something went wrong on our side',
};
/** HTTP status per code (Part 11 §11.9). */
exports.STATUS_OF = {
    feature_not_entitled: 403,
    permission_denied: 403,
    not_found: 404,
    validation_failed: 400,
    conflict: 409,
    precondition_required: 428,
    precondition_failed: 412,
    limit_reached: 409,
    period_closed: 409,
    tenant_read_only: 403,
    approval_required: 409,
    rate_limited: 429,
    unauthenticated: 401,
    invalid_credentials: 401,
    mfa_invalid: 401,
    step_up_required: 403,
    link_invalid: 400,
    internal_error: 500,
};
function titleOf(code) {
    return TITLES[code];
}
/** Throw this from anywhere in the API; the problem filter turns it into RFC 9457 JSON. */
class ProblemException extends Error {
    code;
    detail;
    options;
    constructor(code, detail, options = {}) {
        super(detail ?? TITLES[code]);
        this.code = code;
        this.detail = detail;
        this.options = options;
        this.name = 'ProblemException';
    }
    get status() {
        return this.options.status ?? exports.STATUS_OF[this.code];
    }
}
exports.ProblemException = ProblemException;
//# sourceMappingURL=problem.js.map