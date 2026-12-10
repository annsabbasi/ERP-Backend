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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PricesController = exports.PriceListsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const etag_1 = require("../../common/etag");
const openapi_1 = require("../../common/openapi");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const access_decorators_1 = require("../access/access.decorators");
const pricing_service_1 = require("./pricing.service");
// Pricing API (sales.pricing, Part 06 §6.4.1): /sales/price-lists with their prices,
// /sales/special-prices per customer, and /sales/prices/quote. Reads send an ETag; changes to a
// list (its details or its prices) need it back in If-Match.
const pipe = (schema) => new zod_validation_pipe_1.ZodValidationPipe(schema);
function tagged(response, record) {
    response.setHeader('ETag', (0, etag_1.etagFor)(record.version));
    return record;
}
let PriceListsController = class PriceListsController {
    pricing;
    constructor(pricing) {
        this.pricing = pricing;
    }
    list(query) {
        return this.pricing.lists(query);
    }
    async create(body, response) {
        return tagged(response, await this.pricing.createList(body));
    }
    async get(id, response) {
        return tagged(response, await this.pricing.list(id));
    }
    async update(id, ifMatch, body, response) {
        return tagged(response, await this.pricing.updateList(id, ifMatch, body));
    }
    async makeDefault(id, ifMatch, response) {
        return tagged(response, await this.pricing.makeDefault(id, ifMatch));
    }
    async archive(id, ifMatch, response) {
        return tagged(response, await this.pricing.archiveList(id, ifMatch, true));
    }
    async restore(id, ifMatch, response) {
        return tagged(response, await this.pricing.archiveList(id, ifMatch, false));
    }
    items(id) {
        return this.pricing.items(id);
    }
    saveItems(id, ifMatch, body) {
        return this.pricing.saveItems(id, ifMatch, body);
    }
    updatePrices(id, ifMatch, body) {
        return this.pricing.updatePrices(id, ifMatch, body);
    }
};
exports.PriceListsController = PriceListsController;
__decorate([
    (0, common_1.Get)(),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PriceListsSchema, 'Price lists, the default first'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.MasterListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PriceListsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.PriceListSchema, 'Created; the first list becomes the default'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.PriceListInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PriceListsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PriceListSchema, 'The price list'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PriceListsController.prototype, "get", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PriceListSchema, 'Saved (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.PriceListInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], PriceListsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/default'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PriceListSchema, 'Now the company’s default list'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], PriceListsController.prototype, "makeDefault", null);
__decorate([
    (0, common_1.Post)(':id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PriceListSchema, 'Archived (not the default list)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], PriceListsController.prototype, "archive", null);
__decorate([
    (0, common_1.Post)(':id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.delete'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PriceListSchema, 'Restored'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], PriceListsController.prototype, "restore", null);
__decorate([
    (0, common_1.Get)(':id/items'),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PriceListItemsSchema, 'The list’s own prices'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PriceListsController.prototype, "items", null);
__decorate([
    (0, common_1.Put)(':id/items'),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PriceListItemsSchema, 'The list’s own prices replaced (If-Match the list)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.PriceListItemsInputSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], PriceListsController.prototype, "saveItems", null);
__decorate([
    (0, common_1.Post)(':id/update-prices'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PriceUpdateResultSchema, 'Own prices raised or lowered by a percentage'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.PriceUpdateSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], PriceListsController.prototype, "updatePrices", null);
exports.PriceListsController = PriceListsController = __decorate([
    (0, swagger_1.ApiTags)('pricing'),
    (0, common_1.Controller)('sales/price-lists'),
    __metadata("design:paramtypes", [pricing_service_1.PricingService])
], PriceListsController);
let PricesController = class PricesController {
    pricing;
    constructor(pricing) {
        this.pricing = pricing;
    }
    specialPrices(query) {
        return this.pricing.specialPrices(query);
    }
    saveSpecialPrices(customerId, body) {
        return this.pricing.saveSpecialPrices(customerId, body);
    }
    quote(query) {
        return this.pricing.quote(query);
    }
};
exports.PricesController = PricesController;
__decorate([
    (0, common_1.Get)('special-prices'),
    (0, access_decorators_1.RequirePermission)('sales.special_prices.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.SpecialPricesSchema, 'Customers’ special prices'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.SpecialPriceQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PricesController.prototype, "specialPrices", null);
__decorate([
    (0, common_1.Put)('special-prices/customers/:customerId'),
    (0, access_decorators_1.RequirePermission)('sales.special_prices.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.SpecialPricesSchema, 'The customer’s special prices replaced'),
    __param(0, (0, common_1.Param)('customerId')),
    __param(1, (0, common_1.Body)(pipe(contracts_1.SpecialPricesInputSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PricesController.prototype, "saveSpecialPrices", null);
__decorate([
    (0, common_1.Get)('prices/quote'),
    (0, access_decorators_1.RequirePermission)('sales.price_lists.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.PriceQuoteSchema, 'The price of one line, with where it came from'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.PriceQuoteQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PricesController.prototype, "quote", null);
exports.PricesController = PricesController = __decorate([
    (0, swagger_1.ApiTags)('pricing'),
    (0, common_1.Controller)('sales'),
    __metadata("design:paramtypes", [pricing_service_1.PricingService])
], PricesController);
//# sourceMappingURL=pricing.controller.js.map