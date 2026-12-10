"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ProblemFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProblemFilter = void 0;
exports.problemTypeUri = problemTypeUri;
exports.fieldErrors = fieldErrors;
const common_1 = require("@nestjs/common");
const nestjs_cls_1 = require("nestjs-cls");
const zod_1 = require("zod");
const problem_1 = require("./problem");
const CODE_FOR_STATUS = {
    400: 'validation_failed',
    401: 'unauthenticated',
    403: 'permission_denied',
    404: 'not_found',
    409: 'conflict',
    412: 'precondition_failed',
    428: 'precondition_required',
    422: 'validation_failed',
    429: 'rate_limited',
};
/**
 * Base of the problem `type` URIs. The domain is decision D3, so it comes from the
 * environment; the default uses the reserved .invalid TLD (RFC 2606), which never resolves
 * and so can never point at someone else's site.
 */
function problemTypeUri(code) {
    const base = process.env.PROBLEM_TYPE_BASE || 'https://erp.invalid/problems/';
    return `${base.endsWith('/') ? base : `${base}/`}${code.replace(/_/g, '-')}`;
}
/** Prisma error codes that mean something to the caller. */
const PRISMA_CODES = {
    P2025: 'not_found', // record not found (also: another tenant's record)
    P2002: 'conflict', // unique constraint
    P2034: 'conflict', // transaction conflict
};
function fieldErrors(error) {
    return error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
}
/**
 * Every error leaves the API as application/problem+json (RFC 9457, Part 11 §11.9), with a
 * stable `code` and the correlation id to quote to support. Unexpected errors are logged
 * and answered as internal_error, without their message.
 */
let ProblemFilter = ProblemFilter_1 = class ProblemFilter {
    cls;
    logger = new common_1.Logger(ProblemFilter_1.name);
    constructor(cls) {
        this.cls = cls;
    }
    catch(exception, host) {
        const http = host.switchToHttp();
        const response = http.getResponse();
        const request = http.getRequest();
        const problem = this.toProblem(exception, request);
        if (problem.status >= 500) {
            this.logger.error(`${request.method} ${request.originalUrl} failed (${problem.correlation_id})`, exception instanceof Error ? exception.stack : String(exception));
        }
        response.status(problem.status).type('application/problem+json').json(problem);
    }
    toProblem(exception, request) {
        const base = (code, status, detail, errors) => ({
            type: problemTypeUri(code),
            title: (0, problem_1.titleOf)(code),
            status,
            ...(detail ? { detail } : {}),
            instance: request.originalUrl,
            code,
            correlation_id: this.correlationId(),
            ...(errors?.length ? { errors } : {}),
        });
        if (exception instanceof problem_1.ProblemException) {
            const p = base(exception.code, exception.status, exception.detail, exception.options.errors);
            return {
                ...p,
                ...(exception.options.title ? { title: exception.options.title } : {}),
                ...(exception.options.limit ? { limit: exception.options.limit } : {}),
            };
        }
        if (exception instanceof zod_1.ZodError) {
            return base('validation_failed', 400, undefined, fieldErrors(exception));
        }
        if (exception instanceof common_1.HttpException) {
            const status = exception.getStatus();
            const code = CODE_FOR_STATUS[status] ?? (status >= 500 ? 'internal_error' : 'validation_failed');
            const detail = status === 404 ? `No route or record at ${request.method} ${request.path}` : undefined;
            return base(code, status, detail);
        }
        const prismaCode = exception?.code;
        if (typeof prismaCode === 'string' && PRISMA_CODES[prismaCode]) {
            const code = PRISMA_CODES[prismaCode];
            return base(code, problem_1.STATUS_OF[code]);
        }
        return base('internal_error', 500);
    }
    correlationId() {
        try {
            return this.cls.getId();
        }
        catch {
            return undefined;
        }
    }
};
exports.ProblemFilter = ProblemFilter;
exports.ProblemFilter = ProblemFilter = ProblemFilter_1 = __decorate([
    (0, common_1.Catch)(),
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_cls_1.ClsService])
], ProblemFilter);
//# sourceMappingURL=problem.filter.js.map