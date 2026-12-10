"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.databaseProviders = exports.APP_DB = exports.OPS_DB = void 0;
const db_1 = require("@erp/db");
// The worker's two database connections (Part 10 §10.5.3).
/** app_ops (OPS_DATABASE_URL): BYPASSRLS, granted only what the cross-tenant jobs use (the outbox). */
exports.OPS_DB = Symbol('OPS_DB');
/** app_user (DATABASE_URL): event handlers work inside one tenant, under RLS. */
exports.APP_DB = Symbol('APP_DB');
function required(name) {
    const value = process.env[name];
    if (!value)
        throw new Error(`${name} is not set`);
    return value;
}
exports.databaseProviders = [
    {
        provide: exports.OPS_DB,
        useFactory: () => (0, db_1.createPrismaClient)(required('OPS_DATABASE_URL'), { max: 2 }),
    },
    {
        provide: exports.APP_DB,
        useFactory: () => (0, db_1.extendForTenants)((0, db_1.createPrismaClient)(required('DATABASE_URL'), { max: 5 })),
    },
];
//# sourceMappingURL=database.js.map