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
exports.TenantTransactionInterceptor = void 0;
const common_1 = require("@nestjs/common");
const db_1 = require("@erp/db");
const nestjs_cls_1 = require("nestjs-cls");
const rxjs_1 = require("rxjs");
const request_context_1 = require("../../common/request-context");
const database_service_1 = require("./database.service");
/**
 * Runs each request that has a tenant in one database transaction whose first statement is
 * set_config('app.tenant_id', …, true) (Part 10 §10.5.3). Handlers reach tenant data only
 * through DatabaseService.tx, so everything a request reads or writes is in that tenant and
 * commits or rolls back together. Requests without a tenant (sign-in, health, the console's
 * control-plane routes) pass through untouched.
 */
let TenantTransactionInterceptor = class TenantTransactionInterceptor {
    cls;
    db;
    constructor(cls, db) {
        this.cls = cls;
        this.db = db;
    }
    intercept(_context, next) {
        const tenantId = this.cls.get(request_context_1.CTX.tenantId);
        if (!tenantId)
            return next.handle();
        return (0, rxjs_1.from)((0, db_1.withTenant)(this.db.client, tenantId, async (tx) => {
            this.cls.set(request_context_1.CTX.tx, tx);
            try {
                return await (0, rxjs_1.lastValueFrom)(next.handle(), { defaultValue: undefined });
            }
            finally {
                this.cls.set(request_context_1.CTX.tx, undefined);
            }
        }));
    }
};
exports.TenantTransactionInterceptor = TenantTransactionInterceptor;
exports.TenantTransactionInterceptor = TenantTransactionInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_cls_1.ClsService,
        database_service_1.DatabaseService])
], TenantTransactionInterceptor);
//# sourceMappingURL=tenant-transaction.interceptor.js.map