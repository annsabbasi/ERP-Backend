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
exports.FeatureFlagGuard = exports.RequireFlag = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const problem_1 = require("../../common/problem");
const feature_flags_service_1 = require("./feature-flags.service");
const FLAG_KEY = 'erp:feature-flag';
/** Hides an endpoint (404 not_found) while its release flag is off. */
const RequireFlag = (flag) => (0, common_1.SetMetadata)(FLAG_KEY, flag);
exports.RequireFlag = RequireFlag;
let FeatureFlagGuard = class FeatureFlagGuard {
    reflector;
    flags;
    constructor(reflector, flags) {
        this.reflector = reflector;
        this.flags = flags;
    }
    async canActivate(context) {
        const flag = this.reflector.getAllAndOverride(FLAG_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!flag)
            return true;
        // Not found, not forbidden: an unfinished endpoint does not exist yet for the caller.
        if (!(await this.flags.isEnabled(flag)))
            throw new problem_1.ProblemException('not_found');
        return true;
    }
};
exports.FeatureFlagGuard = FeatureFlagGuard;
exports.FeatureFlagGuard = FeatureFlagGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        feature_flags_service_1.FeatureFlagsService])
], FeatureFlagGuard);
//# sourceMappingURL=require-flag.js.map