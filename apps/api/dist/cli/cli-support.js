"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startCli = startCli;
exports.finish = finish;
const node_util_1 = require("node:util");
const db_1 = require("@erp/db");
const load_env_1 = require("../load-env");
// Shared by the operator commands. They connect as the database owner (DIRECT_URL), because
// creating staff accounts is deliberately out of the API's reach (ADR 0008).
function startCli(what, options) {
    (0, load_env_1.loadLocalEnv)();
    (0, db_1.assertLocalOnly)(process.env, what);
    const { values } = (0, node_util_1.parseArgs)({ options, strict: true, allowPositionals: false });
    const url = process.env.DIRECT_URL;
    if (!url)
        throw new Error('DIRECT_URL (the database owner) is not set');
    return { values, db: (0, db_1.createPrismaClient)(url, { max: 2 }) };
}
async function finish(db, work) {
    try {
        await work();
    }
    catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
    finally {
        await db.$disconnect();
        // The mail queue's Redis connection must not keep the process alive.
        setTimeout(() => process.exit(process.exitCode ?? 0), 200).unref();
    }
}
//# sourceMappingURL=cli-support.js.map