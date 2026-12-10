"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadLocalEnv = loadLocalEnv;
const node_path_1 = require("node:path");
/**
 * Local development reads the workspace .env. Hosted services set real
 * environment variables, and existing variables are never overwritten.
 */
function loadLocalEnv() {
    if (process.env.NODE_ENV === 'production')
        return;
    try {
        process.loadEnvFile((0, node_path_1.resolve)(__dirname, '../../../.env'));
    }
    catch {
        // no .env file: use the environment as it is
    }
}
//# sourceMappingURL=load-env.js.map