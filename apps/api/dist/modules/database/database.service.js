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
exports.DatabaseService = void 0;
const common_1 = require("@nestjs/common");
const db_1 = require("@erp/db");
const nestjs_cls_1 = require("nestjs-cls");
const request_context_1 = require("../../common/request-context");
/**
 * The API's database access, as app_user (DATABASE_URL): RLS applies to every app.* query.
 * Connections open on first use, so /health and the OpenAPI build need no database.
 */
let DatabaseService = class DatabaseService {
    cls;
    base;
    scoped;
    constructor(cls) {
        this.cls = cls;
    }
    /** Client for global data (catalogue, flags). Tenant-owned models refuse to work here. */
    get client() {
        if (!this.scoped) {
            const url = process.env.DATABASE_URL;
            if (!url)
                throw new Error('DATABASE_URL is not set');
            this.base = (0, db_1.createPrismaClient)(url);
            this.scoped = (0, db_1.extendForTenants)(this.base);
        }
        return this.scoped;
    }
    /**
     * The current request's tenant transaction (opened by TenantTransactionInterceptor), the
     * only way to reach tenant-owned data. Throws when the request has no tenant.
     */
    get tx() {
        const tx = this.cls.get(request_context_1.CTX.tx);
        if (!tx)
            throw new db_1.TenantContextMissingError('request', 'tx');
        return tx;
    }
    async onModuleDestroy() {
        await this.base?.$disconnect();
    }
};
exports.DatabaseService = DatabaseService;
exports.DatabaseService = DatabaseService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_cls_1.ClsService])
], DatabaseService);
//# sourceMappingURL=database.service.js.map