"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const db_1 = require("@erp/db");
const load_env_1 = require("./load-env");
const worker_module_1 = require("./worker.module");
async function bootstrap() {
    (0, load_env_1.loadLocalEnv)();
    // Local-only mode (ADR 0007): refuse to start against a database or Redis elsewhere.
    (0, db_1.assertLocalOnly)(process.env, 'the worker');
    // Standalone application: no HTTP server, only queue processors (§10.3).
    const app = await core_1.NestFactory.createApplicationContext(worker_module_1.WorkerModule);
    app.enableShutdownHooks();
}
bootstrap().catch((error) => {
    common_1.Logger.error(error.message, 'Bootstrap');
    process.exit(1);
});
//# sourceMappingURL=main.js.map