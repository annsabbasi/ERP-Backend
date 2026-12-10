"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthDatabase = void 0;
const common_1 = require("@nestjs/common");
const db_1 = require("@erp/db");
const account_store_1 = require("./account-store");
/**
 * The auth module's own connection, as app_auth (AUTH_DATABASE_URL, ADR 0008): the only one
 * that reaches sign-in secrets. Provided inside the auth module and never exported.
 */
let AuthDatabase = class AuthDatabase {
    client;
    stores = new Map();
    get db() {
        if (!this.client) {
            const url = process.env.AUTH_DATABASE_URL;
            if (!url)
                throw new Error('AUTH_DATABASE_URL is not set');
            this.client = (0, db_1.createPrismaClient)(url, { max: 5 });
        }
        return this.client;
    }
    store(realm) {
        let store = this.stores.get(realm);
        if (!store) {
            store = new account_store_1.AccountStore(this.db, realm);
            this.stores.set(realm, store);
        }
        return store;
    }
    async onModuleDestroy() {
        await this.client?.$disconnect();
    }
};
exports.AuthDatabase = AuthDatabase;
exports.AuthDatabase = AuthDatabase = __decorate([
    (0, common_1.Injectable)()
], AuthDatabase);
//# sourceMappingURL=auth-database.service.js.map