"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jsonSchemaOf = jsonSchemaOf;
exports.ApiZodResponse = ApiZodResponse;
exports.buildOpenApiDocument = buildOpenApiDocument;
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const zod_1 = require("zod");
function jsonSchemaOf(schema) {
    const json = zod_1.z.toJSONSchema(schema, { io: 'output', unrepresentable: 'any' });
    delete json.$schema;
    return json;
}
/** Documents a response with a contracts schema. */
function ApiZodResponse(status, schema, description = '') {
    return (0, swagger_1.ApiResponse)({ status, description, schema: jsonSchemaOf(schema) });
}
function buildOpenApiDocument(app) {
    const config = new swagger_1.DocumentBuilder()
        .setTitle('ERP System API')
        .setDescription('Company API under /api/v1 (Part 11 §11.10). Errors are RFC 9457 problem details ' +
        '(application/problem+json) with a stable code.')
        .setVersion('1')
        // 3.1: the contracts' Zod schemas are JSON Schema 2020-12.
        .setOpenAPIVersion('3.1.0')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    document.components = {
        ...document.components,
        schemas: {
            ...document.components?.schemas,
            ProblemDetails: jsonSchemaOf(contracts_1.ProblemDetailsSchema),
        },
    };
    return document;
}
//# sourceMappingURL=openapi.js.map