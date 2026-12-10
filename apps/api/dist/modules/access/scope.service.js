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
exports.ScopeService = void 0;
const common_1 = require("@nestjs/common");
const nestjs_cls_1 = require("nestjs-cls");
const problem_1 = require("../../common/problem");
const request_context_1 = require("../../common/request-context");
let ScopeService = class ScopeService {
    cls;
    constructor(cls) {
        this.cls = cls;
    }
    /**
     * The condition for records this permission reaches: undefined for company scope (tenant
     * isolation still applies), otherwise an OR of the grants' conditions. A grant whose fields
     * the resource lacks adds nothing, so it reaches nothing (fail closed).
     */
    where(permission, fields) {
        const access = this.current();
        const grants = access.permissions[permission] ?? [];
        if (grants.some((g) => g.scope === 'company'))
            return undefined;
        const me = access.membershipId;
        const or = [];
        const within = (field, ids) => {
            if (field)
                or.push({ [field]: { in: ids ?? [] } });
        };
        for (const g of grants) {
            switch (g.scope) {
                case 'own':
                    if (fields.createdBy)
                        or.push({ [fields.createdBy]: me });
                    if (fields.membership)
                        or.push({ [fields.membership]: me });
                    break;
                case 'team':
                    within(fields.owner ?? fields.createdBy, g.values.member_ids);
                    break;
                case 'branch':
                    within(fields.branch, g.values.branch_ids);
                    break;
                case 'department':
                    within(fields.department, g.values.department_ids);
                    break;
                case 'legal_entity':
                    within(fields.legalEntity, g.values.legal_entity_ids);
                    break;
                case 'assigned':
                    for (const [kind, field] of Object.entries(fields.assigned ?? {}))
                        within(field, g.values[kind]);
                    break;
            }
        }
        return { OR: or };
    }
    /** One record through `find`, or not_found when it is missing or outside every grant. */
    async one(permission, fields, find) {
        const record = await find(this.where(permission, fields));
        if (!record)
            throw new problem_1.ProblemException('not_found');
        return record;
    }
    current() {
        const access = this.cls.get(request_context_1.CTX.access);
        if (!access)
            throw new Error('ScopeService used outside a company request');
        return access;
    }
};
exports.ScopeService = ScopeService;
exports.ScopeService = ScopeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_cls_1.ClsService])
], ScopeService);
//# sourceMappingURL=scope.service.js.map