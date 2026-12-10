"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const db_1 = require("@erp/db");
const app_module_1 = require("./app.module");
const app_setup_1 = require("./app.setup");
const load_env_1 = require("./load-env");
async function bootstrap() {
    (0, load_env_1.loadLocalEnv)();
    // Local-only mode (ADR 0007): refuse to start against a database or Redis elsewhere.
    (0, db_1.assertLocalOnly)(process.env, 'the API');
    const app = (0, app_setup_1.configureApp)(await core_1.NestFactory.create(app_module_1.AppModule));
    const port = Number(process.env.PORT ?? 3000);
    await app.listen(port);
    common_1.Logger.log(`API listening on http://localhost:${port}/${app_setup_1.API_PREFIX}`, 'Bootstrap');
}
bootstrap().catch((error) => {
    common_1.Logger.error(error.message, 'Bootstrap');
    process.exit(1);
});
//# sourceMappingURL=main.js.map