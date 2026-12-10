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
exports.GovernanceController = exports.CatalogueController = exports.StaffController = exports.ConsoleController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const zod_1 = require("zod");
const etag_1 = require("../../common/etag");
const openapi_1 = require("../../common/openapi");
const problem_1 = require("../../common/problem");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const access_decorators_1 = require("../access/access.decorators");
const auth_guard_1 = require("../auth/auth.guard");
const staff_accounts_service_1 = require("../auth/staff-accounts.service");
const staff_auth_controller_1 = require("../auth/staff-auth.controller");
const approvals_service_1 = require("./approvals.service");
const catalogue_service_1 = require("./catalogue.service");
const platform_audit_service_1 = require("./platform-audit.service");
const platform_database_service_1 = require("./platform-database.service");
const staff_access_service_1 = require("./staff-access.service");
const staff_service_1 = require("./staff.service");
const versions_service_1 = require("./versions.service");
// Platform Console API (Part 11 §11.10.3), under /api/platform/v1 with the console audience.
// Every route names the staff permissions that open it (Part 03 §3.2.1); sensitive actions
// also need a fresh MFA check (§3.3.1).
const pipe = (schema) => new zod_validation_pipe_1.ZodValidationPipe(schema);
const SEMVER_PARAM = /^\d+\.\d+(\.\d+)?$/;
const version = (v) => {
    if (!SEMVER_PARAM.test(v))
        throw new problem_1.ProblemException('not_found');
    return v;
};
let ConsoleController = class ConsoleController {
    access;
    approvals;
    accounts;
    platform;
    constructor(access, approvals, accounts, platform) {
        this.access = access;
        this.approvals = approvals;
        this.accounts = accounts;
        this.platform = platform;
    }
    /** The signed-in staff member's roles, permissions, sidebar and badges. */
    async meAccess(claims) {
        const staff = await this.access.load(claims.sub);
        if (!staff)
            throw new problem_1.ProblemException('unauthenticated', 'Your console access has ended');
        const verified = await this.accounts.mfaVerifiedAt(claims);
        return contracts_1.StaffAccessSchema.parse({
            staff_id: staff.id,
            roles: staff.roles,
            permissions: staff.permissions,
            menu: (0, contracts_1.consoleMenuOf)(staff.permissions),
            badges: { approvals: await this.approvals.waitingFor(staff) },
            mfa_verified_at: verified?.toISOString() ?? null,
        });
    }
    /** Ctrl+K: tenants by name, code or slug, and the console pages this person may open. */
    async search(staff, query) {
        const q = query.q.replace(/[%_\\]/g, '\\$&');
        const tenants = staff.permissions['tenants.view']
            ? await this.platform.db.tenant.findMany({
                where: {
                    OR: [
                        { displayName: { contains: q, mode: 'insensitive' } },
                        { code: { contains: q, mode: 'insensitive' } },
                        { slug: { contains: q, mode: 'insensitive' } },
                    ],
                },
                select: { id: true, code: true, slug: true, displayName: true, status: true },
                take: 8,
                orderBy: { displayName: 'asc' },
            })
            : [];
        const allowed = new Set((0, contracts_1.consoleMenuOf)(staff.permissions).flatMap((g) => g.entries.map((e) => e.path)));
        const pages = contracts_1.CONSOLE_MENU.flatMap((g) => g.entries)
            .filter((e) => allowed.has(e.path) &&
            (e.path.includes(query.q.toLowerCase()) || e.label.includes(query.q.toLowerCase())))
            .map(({ path, label }) => ({ path, label }));
        return {
            tenants: tenants.map((t) => ({
                id: t.id,
                code: t.code,
                slug: t.slug,
                display_name: t.displayName,
                status: t.status,
            })),
            pages,
        };
    }
};
exports.ConsoleController = ConsoleController;
__decorate([
    (0, common_1.Get)('me/access'),
    (0, access_decorators_1.SignedIn)(),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StaffAccessSchema, 'Staff roles, permissions, sidebar and badges'),
    __param(0, (0, auth_guard_1.Auth)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ConsoleController.prototype, "meAccess", null);
__decorate([
    (0, common_1.Get)('search'),
    (0, access_decorators_1.StaffPermission)('dashboard.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ConsoleSearchSchema, 'Tenants and pages matching the text'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Query)(pipe(zod_1.z.object({ q: zod_1.z.string().trim().min(1).max(100) })))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ConsoleController.prototype, "search", null);
exports.ConsoleController = ConsoleController = __decorate([
    (0, swagger_1.ApiTags)('platform console'),
    (0, auth_guard_1.ForAudience)('console'),
    (0, common_1.Controller)(staff_auth_controller_1.PLATFORM_PREFIX),
    __metadata("design:paramtypes", [staff_access_service_1.StaffAccessService,
        approvals_service_1.ApprovalsService,
        staff_accounts_service_1.StaffAccountsService,
        platform_database_service_1.PlatformDatabase])
], ConsoleController);
let StaffController = class StaffController {
    staff;
    accounts;
    constructor(staff, accounts) {
        this.staff = staff;
        this.accounts = accounts;
    }
    async list() {
        return { data: await this.staff.list() };
    }
    async invite(claims, me, body) {
        await this.accounts.assertStepUp(claims);
        return this.staff.invite(me, body);
    }
    async roles(claims, me, id, body) {
        await this.accounts.assertStepUp(claims);
        return this.staff.changeRoles(me, id, body.roles, body.reason);
    }
    async deactivate(claims, me, id, body) {
        await this.accounts.assertStepUp(claims);
        return this.staff.deactivate(me, id, body.reason);
    }
    async setupLink(me, id, body) {
        await this.staff.resendSetupLink(me, id, body.reason);
        return { status: 'done' };
    }
};
exports.StaffController = StaffController;
__decorate([
    (0, common_1.Get)(),
    (0, access_decorators_1.StaffPermission)('staff.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StaffListSchema, 'Staff accounts and their roles'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, access_decorators_1.StaffPermission)('staff.manage'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.StaffMemberSchema, 'Invited; a one-time setup link was e-mailed'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, staff_access_service_1.CurrentStaff)()),
    __param(2, (0, common_1.Body)(pipe(contracts_1.InviteStaffRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "invite", null);
__decorate([
    (0, common_1.Put)(':id/roles'),
    (0, access_decorators_1.StaffPermission)('staff.manage'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StaffMemberSchema, 'Roles replaced'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, staff_access_service_1.CurrentStaff)()),
    __param(2, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(3, (0, common_1.Body)(pipe(contracts_1.StaffRolesRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "roles", null);
__decorate([
    (0, common_1.Post)(':id/deactivate'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.StaffPermission)('staff.manage'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StaffMemberSchema, 'Deactivated; their sessions ended'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, staff_access_service_1.CurrentStaff)()),
    __param(2, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(3, (0, common_1.Body)(pipe(contracts_1.StaffDeactivateRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "deactivate", null);
__decorate([
    (0, common_1.Post)(':id/setup-link'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.StaffPermission)('staff.manage'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'A new setup link was e-mailed; older ones stop working'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)(pipe(contracts_1.ArchiveRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "setupLink", null);
exports.StaffController = StaffController = __decorate([
    (0, swagger_1.ApiTags)('platform staff'),
    (0, auth_guard_1.ForAudience)('console'),
    (0, common_1.Controller)(`${staff_auth_controller_1.PLATFORM_PREFIX}/staff`),
    __metadata("design:paramtypes", [staff_service_1.StaffService,
        staff_accounts_service_1.StaffAccountsService])
], StaffController);
let CatalogueController = class CatalogueController {
    catalogue;
    versions;
    accounts;
    constructor(catalogue, versions, accounts) {
        this.catalogue = catalogue;
        this.versions = versions;
        this.accounts = accounts;
    }
    // Modules and features (registry definitions, staff display fields).
    async modules() {
        return { data: await this.catalogue.modules() };
    }
    async patchModule(me, key, body) {
        await this.catalogue.patchModule(me, key, body);
        return { status: 'done' };
    }
    async patchFeature(me, key, body) {
        await this.catalogue.patchFeature(me, key, body);
        return { status: 'done' };
    }
    // Plans and add-ons.
    async plans() {
        return { data: await this.catalogue.plans() };
    }
    upsertPlan(me, ifMatch, body) {
        return this.catalogue.upsertPlan(me, body, ifMatch);
    }
    prices(me, kind, key, body) {
        return this.catalogue.changePrices(me, planKind(kind), key, body.prices, body.reason);
    }
    async archive(me, kind, key, body) {
        await this.catalogue.archivePlan(me, planKind(kind), key, body.reason);
        return { status: 'done' };
    }
    // Industry templates.
    async templates() {
        return { data: await this.versions.templates() };
    }
    // Before ':key/:version', which would otherwise take 'diff' for a version.
    diff(key, query) {
        return this.versions.templateDiff(key, query.from, query.to);
    }
    async template(key, v, response) {
        const detail = await this.versions.template(key, version(v));
        response.setHeader('ETag', (0, etag_1.etagFor)(detail.revision));
        return detail;
    }
    createTemplateDraft(me, key, body) {
        return this.versions.createTemplateDraft(me, key, body);
    }
    updateTemplateDraft(me, key, v, ifMatch, body) {
        return this.versions.updateTemplateDraft(me, key, version(v), body, ifMatch);
    }
    publishTemplate(me, key, v, body) {
        return this.versions.requestTemplatePublish(me, key, version(v), body.reason);
    }
    async deprecateTemplate(me, key, v, body) {
        await this.versions.deprecateTemplate(me, key, version(v), body.reason);
        return { status: 'done' };
    }
    // Country packs.
    async packs() {
        return { data: await this.versions.packs() };
    }
    async pack(country, v, response) {
        const detail = await this.versions.pack(country.toUpperCase(), version(v));
        response.setHeader('ETag', (0, etag_1.etagFor)(detail.revision));
        return detail;
    }
    createPackDraft(me, country, body) {
        return this.versions.createPackDraft(me, country.toUpperCase(), body);
    }
    updatePackDraft(me, country, v, ifMatch, body) {
        return this.versions.updatePackDraft(me, country.toUpperCase(), version(v), body, ifMatch);
    }
    async publishPack(claims, me, country, v, body) {
        await this.accounts.assertStepUp(claims);
        return this.versions.requestPackPublish(me, country.toUpperCase(), version(v), body.reason);
    }
};
exports.CatalogueController = CatalogueController;
__decorate([
    (0, common_1.Get)('modules'),
    (0, access_decorators_1.StaffPermission)('catalogue.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CatalogueModulesSchema, 'Modules and features with their display fields'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "modules", null);
__decorate([
    (0, common_1.Patch)('modules/:key'),
    (0, access_decorators_1.StaffPermission)('catalogue.edit'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Display fields changed'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('key')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.ModuleDisplayPatchSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "patchModule", null);
__decorate([
    (0, common_1.Patch)('features/:key'),
    (0, access_decorators_1.StaffPermission)('catalogue.edit'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Display fields changed'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('key')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.FeatureDisplayPatchSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "patchFeature", null);
__decorate([
    (0, common_1.Get)('plans'),
    (0, access_decorators_1.StaffPermission)('catalogue.view', 'catalogue.prices'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PlansSchema, 'Plans and add-ons'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "plans", null);
__decorate([
    (0, common_1.Put)('plans'),
    (0, access_decorators_1.StaffPermission)('catalogue.edit'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PlanSchema, 'Created, or updated (If-Match its version)'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.PlanUpsertSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", void 0)
], CatalogueController.prototype, "upsertPlan", null);
__decorate([
    (0, common_1.Post)(':kind/:key/prices'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.StaffPermission)('catalogue.prices'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ChangeResultSchema, 'Prices changed, or waiting for a second approver'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('kind')),
    __param(2, (0, common_1.Param)('key')),
    __param(3, (0, common_1.Body)(pipe(contracts_1.PlanPricesRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", void 0)
], CatalogueController.prototype, "prices", null);
__decorate([
    (0, common_1.Post)(':kind/:key/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.StaffPermission)('catalogue.edit'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Archived'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('kind')),
    __param(2, (0, common_1.Param)('key')),
    __param(3, (0, common_1.Body)(pipe(contracts_1.ArchiveRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "archive", null);
__decorate([
    (0, common_1.Get)('templates'),
    (0, access_decorators_1.StaffPermission)('catalogue.view', 'catalogue.draft'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.TemplatesSchema, 'Every version of every template'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "templates", null);
__decorate([
    (0, common_1.Get)('templates/:key/diff'),
    (0, access_decorators_1.StaffPermission)('catalogue.view', 'catalogue.draft'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.TemplateDiffSchema, 'What changed between two versions'),
    __param(0, (0, common_1.Param)('key')),
    __param(1, (0, common_1.Query)(pipe(zod_1.z.object({ from: zod_1.z.string().regex(SEMVER_PARAM), to: zod_1.z.string().regex(SEMVER_PARAM) })))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CatalogueController.prototype, "diff", null);
__decorate([
    (0, common_1.Get)('templates/:key/:version'),
    (0, access_decorators_1.StaffPermission)('catalogue.view', 'catalogue.draft'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.TemplateDetailSchema, 'One version, its definition and what stops it from being published'),
    __param(0, (0, common_1.Param)('key')),
    __param(1, (0, common_1.Param)('version')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "template", null);
__decorate([
    (0, common_1.Post)('templates/:key/drafts'),
    (0, access_decorators_1.StaffPermission)('catalogue.draft'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.TemplateDetailSchema, 'A new draft version, copied from an existing one'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('key')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.TemplateDraftCreateSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], CatalogueController.prototype, "createTemplateDraft", null);
__decorate([
    (0, common_1.Put)('templates/:key/:version'),
    (0, access_decorators_1.StaffPermission)('catalogue.draft'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.TemplateDetailSchema, 'Draft saved (If-Match its revision)'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('key')),
    __param(2, (0, common_1.Param)('version')),
    __param(3, (0, common_1.Headers)('if-match')),
    __param(4, (0, common_1.Body)(pipe(contracts_1.TemplateDraftUpdateSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object, Object]),
    __metadata("design:returntype", void 0)
], CatalogueController.prototype, "updateTemplateDraft", null);
__decorate([
    (0, common_1.Post)('templates/:key/:version/publish'),
    (0, common_1.HttpCode)(202),
    (0, access_decorators_1.StaffPermission)('catalogue.publish'),
    (0, openapi_1.ApiZodResponse)(202, contracts_1.ChangeResultSchema, 'Waiting for a second approver'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('key')),
    __param(2, (0, common_1.Param)('version')),
    __param(3, (0, common_1.Body)(pipe(contracts_1.PublishRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", void 0)
], CatalogueController.prototype, "publishTemplate", null);
__decorate([
    (0, common_1.Post)('templates/:key/:version/deprecate'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.StaffPermission)('catalogue.edit'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Deprecated'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('key')),
    __param(2, (0, common_1.Param)('version')),
    __param(3, (0, common_1.Body)(pipe(contracts_1.ArchiveRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "deprecateTemplate", null);
__decorate([
    (0, common_1.Get)('country-packs'),
    (0, access_decorators_1.StaffPermission)('country_packs.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CountryPacksSchema, 'Every version of every country pack'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "packs", null);
__decorate([
    (0, common_1.Get)('country-packs/:country/:version'),
    (0, access_decorators_1.StaffPermission)('country_packs.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CountryPackDetailSchema, 'One version and its data'),
    __param(0, (0, common_1.Param)('country')),
    __param(1, (0, common_1.Param)('version')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "pack", null);
__decorate([
    (0, common_1.Post)('country-packs/:country/drafts'),
    (0, access_decorators_1.StaffPermission)('country_packs.edit'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.CountryPackDetailSchema, 'A new draft version, copied from an existing one'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('country')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.CountryPackDraftCreateSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], CatalogueController.prototype, "createPackDraft", null);
__decorate([
    (0, common_1.Put)('country-packs/:country/:version'),
    (0, access_decorators_1.StaffPermission)('country_packs.edit'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CountryPackDetailSchema, 'Draft saved (If-Match its revision)'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('country')),
    __param(2, (0, common_1.Param)('version')),
    __param(3, (0, common_1.Headers)('if-match')),
    __param(4, (0, common_1.Body)(pipe(contracts_1.CountryPackDraftUpdateSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object, Object]),
    __metadata("design:returntype", void 0)
], CatalogueController.prototype, "updatePackDraft", null);
__decorate([
    (0, common_1.Post)('country-packs/:country/:version/publish'),
    (0, common_1.HttpCode)(202),
    (0, access_decorators_1.StaffPermission)('country_packs.publish'),
    (0, openapi_1.ApiZodResponse)(202, contracts_1.ChangeResultSchema, 'Waiting for a second approver'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, staff_access_service_1.CurrentStaff)()),
    __param(2, (0, common_1.Param)('country')),
    __param(3, (0, common_1.Param)('version')),
    __param(4, (0, common_1.Body)(pipe(contracts_1.PublishRequestSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], CatalogueController.prototype, "publishPack", null);
exports.CatalogueController = CatalogueController = __decorate([
    (0, swagger_1.ApiTags)('platform catalogue'),
    (0, auth_guard_1.ForAudience)('console'),
    (0, common_1.Controller)(`${staff_auth_controller_1.PLATFORM_PREFIX}/catalogue`),
    __metadata("design:paramtypes", [catalogue_service_1.CatalogueService,
        versions_service_1.VersionsService,
        staff_accounts_service_1.StaffAccountsService])
], CatalogueController);
let GovernanceController = class GovernanceController {
    approvals;
    audit;
    accounts;
    constructor(approvals, audit, accounts) {
        this.approvals = approvals;
        this.audit = audit;
        this.accounts = accounts;
    }
    async list(me, query) {
        return { data: await this.approvals.list(me, query.status) };
    }
    async approve(claims, me, id, body) {
        // Publishing a country pack is sensitive (§3.3.1): the approver confirms with MFA too.
        const [approval] = (await this.approvals.list(me)).filter((a) => a.id === id);
        if (approval?.action === 'country_pack.publish')
            await this.accounts.assertStepUp(claims);
        await this.approvals.approve(me, id, body.note);
        return { status: 'done' };
    }
    async reject(me, id, body) {
        await this.approvals.reject(me, id, body.note);
        return { status: 'done' };
    }
    async cancel(me, id) {
        await this.approvals.cancel(me, id);
        return { status: 'done' };
    }
    auditLog(me, query) {
        return this.audit.list(me, query);
    }
    async exportAudit(me, query, response) {
        response.setHeader('Content-Type', 'text/csv; charset=utf-8');
        response.setHeader('Content-Disposition', 'attachment; filename="platform-audit.csv"');
        return this.audit.csv(me, query);
    }
};
exports.GovernanceController = GovernanceController;
__decorate([
    (0, common_1.Get)('approvals'),
    (0, access_decorators_1.StaffPermission)('approvals.view', 'catalogue.publish', 'country_packs.publish', 'catalogue.prices'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ApprovalsSchema, 'Four-eyes requests, newest first'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Query)(pipe(zod_1.z.object({
        status: zod_1.z.enum(['pending', 'approved', 'rejected', 'cancelled', 'expired']).optional(),
    })))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "list", null);
__decorate([
    (0, common_1.Post)('approvals/:id/approve'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.StaffPermission)('catalogue.publish', 'country_packs.publish', 'catalogue.prices'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Approved; the change ran'),
    __param(0, (0, auth_guard_1.Auth)()),
    __param(1, (0, staff_access_service_1.CurrentStaff)()),
    __param(2, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(3, (0, common_1.Body)(pipe(contracts_1.ApprovalDecisionSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, Object]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "approve", null);
__decorate([
    (0, common_1.Post)('approvals/:id/reject'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.StaffPermission)('catalogue.publish', 'country_packs.publish', 'catalogue.prices'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Rejected; the change did not run'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)(pipe(contracts_1.ApprovalRejectSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "reject", null);
__decorate([
    (0, common_1.Post)('approvals/:id/cancel'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.StaffPermission)('catalogue.publish', 'country_packs.publish', 'catalogue.prices'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.DoneSchema, 'Withdrawn by the requester'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "cancel", null);
__decorate([
    (0, common_1.Get)('audit'),
    (0, access_decorators_1.StaffPermission)('audit.view', 'audit.view_own', 'audit.view_billing', 'audit.view_ops'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.AuditPageSchema, 'Platform audit log, newest first, as far as this role may see'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Query)(pipe(contracts_1.AuditQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], GovernanceController.prototype, "auditLog", null);
__decorate([
    (0, common_1.Get)('audit/export'),
    (0, access_decorators_1.StaffPermission)('audit.export'),
    __param(0, (0, staff_access_service_1.CurrentStaff)()),
    __param(1, (0, common_1.Query)(pipe(contracts_1.AuditQuerySchema))),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "exportAudit", null);
exports.GovernanceController = GovernanceController = __decorate([
    (0, swagger_1.ApiTags)('platform governance'),
    (0, auth_guard_1.ForAudience)('console'),
    (0, common_1.Controller)(staff_auth_controller_1.PLATFORM_PREFIX),
    __metadata("design:paramtypes", [approvals_service_1.ApprovalsService,
        platform_audit_service_1.PlatformAuditService,
        staff_accounts_service_1.StaffAccountsService])
], GovernanceController);
function planKind(kind) {
    if (kind === 'plans')
        return 'plan';
    if (kind === 'addons')
        return 'addon';
    throw new problem_1.ProblemException('not_found');
}
//# sourceMappingURL=platform.controllers.js.map