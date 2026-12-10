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
exports.FlagsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const openapi_1 = require("../../common/openapi");
const auth_guard_1 = require("../auth/auth.guard");
const feature_flags_service_1 = require("./feature-flags.service");
let FlagsController = class FlagsController {
    flags;
    constructor(flags) {
        this.flags = flags;
    }
    /** The release flags, so clients hide the same unfinished screens the API hides. */
    async list() {
        return contracts_1.FeatureFlagsResponseSchema.parse({ flags: await this.flags.all() });
    }
};
exports.FlagsController = FlagsController;
__decorate([
    (0, common_1.Get)(),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.FeatureFlagsResponseSchema, 'Release flags and whether each is on'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FlagsController.prototype, "list", null);
exports.FlagsController = FlagsController = __decorate([
    (0, swagger_1.ApiTags)('flags'),
    (0, auth_guard_1.Public)(),
    (0, common_1.Controller)('flags'),
    __metadata("design:paramtypes", [feature_flags_service_1.FeatureFlagsService])
], FlagsController);
//# sourceMappingURL=flags.controller.js.map