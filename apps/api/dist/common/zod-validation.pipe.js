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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ZodValidationPipe = void 0;
const common_1 = require("@nestjs/common");
const problem_filter_1 = require("./problem.filter");
const problem_1 = require("./problem");
/**
 * Validates a body, query or param against a contracts schema and returns the parsed value
 * (defaults applied, coercions done). Failures answer 400 validation_failed with one entry
 * per field (Part 11 §11.9).
 *
 *   @Query(new ZodValidationPipe(PageQuerySchema)) page: PageQuery
 */
let ZodValidationPipe = class ZodValidationPipe {
    schema;
    constructor(schema) {
        this.schema = schema;
    }
    transform(value, metadata) {
        // Express 5 leaves the body undefined when a request sends none; validate it as {}.
        const input = metadata?.type === 'body' && value === undefined ? {} : value;
        const result = this.schema.safeParse(input);
        if (!result.success) {
            throw new problem_1.ProblemException('validation_failed', undefined, {
                errors: (0, problem_filter_1.fieldErrors)(result.error),
            });
        }
        return result.data;
    }
};
exports.ZodValidationPipe = ZodValidationPipe;
exports.ZodValidationPipe = ZodValidationPipe = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [Object])
], ZodValidationPipe);
//# sourceMappingURL=zod-validation.pipe.js.map