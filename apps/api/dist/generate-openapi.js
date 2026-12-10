"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Writes apps/api/openapi.json from the routes (Part 11 §11.9). Run by `pnpm build`; CI fails
// when the committed file differs, so every API change shows up in review of the commit.
require("reflect-metadata");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const app_setup_1 = require("./app.setup");
const openapi_1 = require("./common/openapi");
async function main() {
    const app = (0, app_setup_1.configureApp)(await core_1.NestFactory.create(app_module_1.AppModule, { logger: false }));
    await app.init();
    const document = (0, openapi_1.buildOpenApiDocument)(app);
    (0, node_fs_1.writeFileSync)((0, node_path_1.resolve)(__dirname, '../openapi.json'), `${JSON.stringify(document, null, 2)}\n`);
    await app.close();
}
main().catch((error) => {
    console.error(error);
    process.exit(1);
});
//# sourceMappingURL=generate-openapi.js.map