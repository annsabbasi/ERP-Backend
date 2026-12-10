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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PartiesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const etag_1 = require("../../common/etag");
const openapi_1 = require("../../common/openapi");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const access_decorators_1 = require("../access/access.decorators");
const parties_service_1 = require("./parties.service");
// Parties API (Part 06 §6.2.1, Part 11 §11.9): /api/v1/parties. Reads send an ETag; PUT,
// archive and restore need it back in If-Match. Contact persons, addresses, roles and the
// customer and supplier terms are saved with the party, in one request.
const pipe = (schema) => new zod_validation_pipe_1.ZodValidationPipe(schema);
function withEtag(response, party) {
    response.setHeader('ETag', (0, etag_1.etagFor)(party.version));
    return party;
}
let PartiesController = class PartiesController {
    parties;
    constructor(parties) {
        this.parties = parties;
    }
    list(query) {
        return this.parties.list(query);
    }
    /** The filtered list as CSV (text/csv), sensitive values masked as on screen. */
    async exportCsv(query, response) {
        const csv = await this.parties.exportCsv(query);
        response.setHeader('Content-Type', 'text/csv; charset=utf-8');
        response.setHeader('Content-Disposition', 'attachment; filename="parties.csv"');
        return csv;
    }
    members() {
        return this.parties.members();
    }
    duplicates(query) {
        return this.parties.duplicates(query);
    }
    async create(body, response) {
        const party = await this.parties.create(body);
        response.setHeader('Location', `/api/v1/parties/${party.id}`);
        return withEtag(response, party);
    }
    async get(id, response) {
        return withEtag(response, await this.parties.get(id));
    }
    async update(id, ifMatch, body, response) {
        return withEtag(response, await this.parties.update(id, ifMatch, body));
    }
    async archive(id, ifMatch, body, response) {
        return withEtag(response, await this.parties.archive(id, ifMatch, true, body.reason));
    }
    async restore(id, ifMatch, body, response) {
        return withEtag(response, await this.parties.archive(id, ifMatch, false, body.reason));
    }
    activity(id) {
        return this.parties.activity(id);
    }
};
exports.PartiesController = PartiesController;
__decorate([
    (0, common_1.Get)(),
    (0, access_decorators_1.RequirePermission)('core.parties.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PartyPageSchema, 'Parties in the caller’s scope, by name'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.PartyListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PartiesController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('export'),
    (0, access_decorators_1.RequirePermission)('core.parties.export'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.PartyListQuerySchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PartiesController.prototype, "exportCsv", null);
__decorate([
    (0, common_1.Get)('account-managers'),
    (0, access_decorators_1.RequirePermission)('core.parties.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PartyMembersSchema, 'Active members who can manage a party'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PartiesController.prototype, "members", null);
__decorate([
    (0, common_1.Post)('duplicates'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('core.parties.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PartyDuplicatesSchema, 'Parties with the same name, e-mail, phone or ID'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.PartyDuplicateQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PartiesController.prototype, "duplicates", null);
__decorate([
    (0, common_1.Post)(),
    (0, access_decorators_1.RequirePermission)('core.parties.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.PartyDetailSchema, 'Created; the ETag header carries its version'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.PartyInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PartiesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, access_decorators_1.RequirePermission)('core.parties.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PartyDetailSchema, 'The whole record; the ETag header carries its version'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PartiesController.prototype, "get", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, access_decorators_1.RequirePermission)('core.parties.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PartyDetailSchema, 'Saved (If-Match the version you read)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.PartyInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], PartiesController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('core.parties.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PartyDetailSchema, 'Archived (If-Match the version you read)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.PartyArchiveRequestSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], PartiesController.prototype, "archive", null);
__decorate([
    (0, common_1.Post)(':id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('core.parties.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PartyDetailSchema, 'Restored (If-Match the version you read)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.PartyArchiveRequestSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], PartiesController.prototype, "restore", null);
__decorate([
    (0, common_1.Get)(':id/activity'),
    (0, access_decorators_1.RequirePermission)('core.parties.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PartyActivitySchema, 'Created, changed, archived and restored, newest first'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PartiesController.prototype, "activity", null);
exports.PartiesController = PartiesController = __decorate([
    (0, swagger_1.ApiTags)('parties'),
    (0, common_1.Controller)('parties'),
    __metadata("design:paramtypes", [parties_service_1.PartiesService])
], PartiesController);
//# sourceMappingURL=parties.controller.js.map