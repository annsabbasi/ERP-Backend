"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlatformDatabase = void 0;
const common_1 = require("@nestjs/common");
const db_1 = require("@erp/db");
/**
 * The Platform Console's connection, as app_platform (PLATFORM_DATABASE_URL): control-plane
 * tables only (staff, catalogue, plans, templates, country packs, approvals, audit log), no
 * tenant data, no sign-in secrets. Opened on first use.
 */
let PlatformDatabase = class PlatformDatabase {
    client;
    get db() {
        if (!this.client) {
            const url = process.env.PLATFORM_DATABASE_URL;
            if (!url)
                throw new Error('PLATFORM_DATABASE_URL is not set');
            this.client = (0, db_1.createPrismaClient)(url, { max: 5 });
        }
        return this.client;
    }
    async onModuleDestroy() {
        await this.client?.$disconnect();
    }
};
exports.PlatformDatabase = PlatformDatabase;
exports.PlatformDatabase = PlatformDatabase = __decorate([
    (0, common_1.Injectable)()
], PlatformDatabase);
//# sourceMappingURL=platform-database.service.js.map