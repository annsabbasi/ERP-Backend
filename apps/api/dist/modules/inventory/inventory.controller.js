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
exports.ItemsController = exports.InventoryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contracts_1 = require("@erp/contracts");
const etag_1 = require("../../common/etag");
const openapi_1 = require("../../common/openapi");
const zod_validation_pipe_1 = require("../../common/zod-validation.pipe");
const access_decorators_1 = require("../access/access.decorators");
const inventory_service_1 = require("./inventory.service");
const items_service_1 = require("./items.service");
// Inventory API (Part 06 §6.6): /inventory/units, /categories, /warehouses and /inventory/stock
// (on hand, ledger, receipts, issues); the item master data at /inventory/items; item management
// (alternative items, supplier catalog numbers, barcode look-up, reorder suggestions).
const pipe = (schema) => new zod_validation_pipe_1.ZodValidationPipe(schema);
function tagged(response, record) {
    response.setHeader('ETag', (0, etag_1.etagFor)(record.version));
    return record;
}
let InventoryController = class InventoryController {
    inventory;
    constructor(inventory) {
        this.inventory = inventory;
    }
    // units
    units(query) {
        return this.inventory.units(query);
    }
    async createUnit(body, response) {
        return tagged(response, await this.inventory.saveUnit(null, undefined, body));
    }
    async updateUnit(id, ifMatch, body, response) {
        return tagged(response, await this.inventory.saveUnit(id, ifMatch, body));
    }
    // categories
    categories(query) {
        return this.inventory.categories(query);
    }
    async createCategory(body, response) {
        return tagged(response, await this.inventory.saveCategory(null, undefined, body));
    }
    async updateCategory(id, ifMatch, body, response) {
        return tagged(response, await this.inventory.saveCategory(id, ifMatch, body));
    }
    // warehouses
    warehouses(query) {
        return this.inventory.warehouses(query);
    }
    async createWarehouse(body, response) {
        return tagged(response, await this.inventory.saveWarehouse(null, undefined, body));
    }
    async updateWarehouse(id, ifMatch, body, response) {
        return tagged(response, await this.inventory.saveWarehouse(id, ifMatch, body));
    }
    async archiveUnit(id, ifMatch, response) {
        return tagged(response, await this.inventory.archived('unit', id, ifMatch, true));
    }
    async restoreUnit(id, ifMatch, response) {
        return tagged(response, await this.inventory.archived('unit', id, ifMatch, false));
    }
    async archiveItemCategory(id, ifMatch, response) {
        return tagged(response, await this.inventory.archived('itemCategory', id, ifMatch, true));
    }
    async restoreItemCategory(id, ifMatch, response) {
        return tagged(response, await this.inventory.archived('itemCategory', id, ifMatch, false));
    }
    async archiveWarehouse(id, ifMatch, response) {
        return tagged(response, await this.inventory.archived('warehouse', id, ifMatch, true));
    }
    async restoreWarehouse(id, ifMatch, response) {
        return tagged(response, await this.inventory.archived('warehouse', id, ifMatch, false));
    }
    // stock
    stock(query) {
        return this.inventory.stock(query);
    }
    async moves(query) {
        return { data: await this.inventory.moves(query) };
    }
    receive(body) {
        return this.inventory.receive(body);
    }
    issue(body) {
        return this.inventory.issue(body);
    }
};
exports.InventoryController = InventoryController;
__decorate([
    (0, common_1.Get)('units'),
    (0, access_decorators_1.RequirePermission)('inventory.units.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.UnitsSchema, 'Units of measure'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.MasterListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "units", null);
__decorate([
    (0, common_1.Post)('units'),
    (0, access_decorators_1.RequirePermission)('inventory.units.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.UnitSchema, 'Created'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.UnitInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "createUnit", null);
__decorate([
    (0, common_1.Put)('units/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.units.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.UnitSchema, 'Saved (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.UnitInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "updateUnit", null);
__decorate([
    (0, common_1.Get)('categories'),
    (0, access_decorators_1.RequirePermission)('inventory.categories.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ItemCategoriesSchema, 'Item categories'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.MasterListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "categories", null);
__decorate([
    (0, common_1.Post)('categories'),
    (0, access_decorators_1.RequirePermission)('inventory.categories.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.ItemCategorySchema, 'Created'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.ItemCategoryInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Put)('categories/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.categories.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ItemCategorySchema, 'Saved (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.ItemCategoryInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Get)('warehouses'),
    (0, access_decorators_1.RequirePermission)('inventory.warehouses.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.WarehousesSchema, 'Warehouses and stores'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.MasterListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "warehouses", null);
__decorate([
    (0, common_1.Post)('warehouses'),
    (0, access_decorators_1.RequirePermission)('inventory.warehouses.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.WarehouseSchema, 'Created'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.WarehouseInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "createWarehouse", null);
__decorate([
    (0, common_1.Put)('warehouses/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.warehouses.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.WarehouseSchema, 'Saved (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.WarehouseInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "updateWarehouse", null);
__decorate([
    (0, common_1.Post)('units/:id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.units.update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "archiveUnit", null);
__decorate([
    (0, common_1.Post)('units/:id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.units.update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "restoreUnit", null);
__decorate([
    (0, common_1.Post)('categories/:id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.categories.update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "archiveItemCategory", null);
__decorate([
    (0, common_1.Post)('categories/:id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.categories.update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "restoreItemCategory", null);
__decorate([
    (0, common_1.Post)('warehouses/:id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.warehouses.update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "archiveWarehouse", null);
__decorate([
    (0, common_1.Post)('warehouses/:id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.warehouses.update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "restoreWarehouse", null);
__decorate([
    (0, common_1.Get)('stock'),
    (0, access_decorators_1.RequirePermission)('inventory.stock.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockBalancesSchema, 'Stock on hand per item and warehouse'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.StockQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "stock", null);
__decorate([
    (0, common_1.Get)('stock/moves'),
    (0, access_decorators_1.RequirePermission)('inventory.stock.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.StockMovesSchema, 'The stock ledger, newest first'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.StockQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "moves", null);
__decorate([
    (0, common_1.Post)('stock/receipts'),
    (0, access_decorators_1.RequirePermission)('inventory.stock.receive'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.StockPostedSchema, 'Received; on hand and average cost updated'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.StockReceiptSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "receive", null);
__decorate([
    (0, common_1.Post)('stock/issues'),
    (0, access_decorators_1.RequirePermission)('inventory.stock.issue'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.StockPostedSchema, 'Issued at average cost; refused beyond what is on hand'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.StockIssueSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "issue", null);
exports.InventoryController = InventoryController = __decorate([
    (0, swagger_1.ApiTags)('inventory'),
    (0, common_1.Controller)('inventory'),
    __metadata("design:paramtypes", [inventory_service_1.InventoryService])
], InventoryController);
let ItemsController = class ItemsController {
    items;
    constructor(items) {
        this.items = items;
    }
    // item master data
    list(query) {
        return this.items.items(query);
    }
    async create(body, response) {
        return tagged(response, await this.items.createItem(body));
    }
    barcode(barcode) {
        return this.items.barcode(barcode);
    }
    async item(id, response) {
        return tagged(response, await this.items.item(id));
    }
    async update(id, ifMatch, body, response) {
        return tagged(response, await this.items.updateItem(id, ifMatch, body));
    }
    async archive(id, ifMatch, response) {
        return tagged(response, await this.items.archiveItem(id, ifMatch, true));
    }
    async restore(id, ifMatch, response) {
        return tagged(response, await this.items.archiveItem(id, ifMatch, false));
    }
    // item management
    alternatives(id) {
        return this.items.alternatives(id);
    }
    saveAlternatives(id, body) {
        return this.items.saveAlternatives(id, body);
    }
    catalogNumbers(query) {
        return this.items.catalogNumbers(query);
    }
    saveCatalog(supplierId, body) {
        return this.items.saveSupplierCatalog(supplierId, body);
    }
    reorder(query) {
        return this.items.reorder(query);
    }
};
exports.ItemsController = ItemsController;
__decorate([
    (0, common_1.Get)('items'),
    (0, access_decorators_1.RequirePermission)('inventory.items.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ItemPageSchema, 'Items by code, with stock on hand'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.ItemListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ItemsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)('items'),
    (0, access_decorators_1.RequirePermission)('inventory.items.create'),
    (0, openapi_1.ApiZodResponse)(201, contracts_1.ItemDetailSchema, 'Created with its units, barcodes and stock levels'),
    __param(0, (0, common_1.Body)(pipe(contracts_1.ItemInputSchema))),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ItemsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('items/barcode/:barcode'),
    (0, access_decorators_1.RequirePermission)('inventory.items.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.BarcodeLookupSchema, 'The item of a scanned barcode and its pack unit'),
    __param(0, (0, common_1.Param)('barcode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ItemsController.prototype, "barcode", null);
__decorate([
    (0, common_1.Get)('items/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.items.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ItemDetailSchema, 'The item master record with stock per warehouse'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ItemsController.prototype, "item", null);
__decorate([
    (0, common_1.Put)('items/:id'),
    (0, access_decorators_1.RequirePermission)('inventory.items.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ItemDetailSchema, 'Saved whole (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Body)(pipe(contracts_1.ItemInputSchema))),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ItemsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)('items/:id/archive'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.items.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ItemDetailSchema, 'Archived (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ItemsController.prototype, "archive", null);
__decorate([
    (0, common_1.Post)('items/:id/restore'),
    (0, common_1.HttpCode)(200),
    (0, access_decorators_1.RequirePermission)('inventory.items.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ItemDetailSchema, 'Restored (If-Match)'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('if-match')),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ItemsController.prototype, "restore", null);
__decorate([
    (0, common_1.Get)('items/:id/alternatives'),
    (0, access_decorators_1.RequirePermission)('inventory.alternative_items.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.AlternativeItemsSchema, 'Items that can stand in for this one'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ItemsController.prototype, "alternatives", null);
__decorate([
    (0, common_1.Put)('items/:id/alternatives'),
    (0, access_decorators_1.RequirePermission)('inventory.alternative_items.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.AlternativeItemsSchema, 'The alternatives replaced'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)(pipe(contracts_1.AlternativeItemsInputSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ItemsController.prototype, "saveAlternatives", null);
__decorate([
    (0, common_1.Get)('catalog-numbers'),
    (0, access_decorators_1.RequirePermission)('inventory.catalog_numbers.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CatalogNumbersSchema, 'Suppliers’ numbers for items'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.CatalogNumberQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ItemsController.prototype, "catalogNumbers", null);
__decorate([
    (0, common_1.Put)('catalog-numbers/suppliers/:supplierId'),
    (0, access_decorators_1.RequirePermission)('inventory.catalog_numbers.update'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.CatalogNumbersSchema, 'The supplier’s list replaced'),
    __param(0, (0, common_1.Param)('supplierId')),
    __param(1, (0, common_1.Body)(pipe(contracts_1.SupplierCatalogInputSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ItemsController.prototype, "saveCatalog", null);
__decorate([
    (0, common_1.Get)('reorder'),
    (0, access_decorators_1.RequirePermission)('inventory.reorder.view'),
    (0, openapi_1.ApiZodResponse)(200, contracts_1.ReorderSuggestionsSchema, 'What is at or below its reorder point'),
    __param(0, (0, common_1.Query)(pipe(contracts_1.ReorderQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ItemsController.prototype, "reorder", null);
exports.ItemsController = ItemsController = __decorate([
    (0, swagger_1.ApiTags)('inventory'),
    (0, common_1.Controller)('inventory'),
    __metadata("design:paramtypes", [items_service_1.ItemsService])
], ItemsController);
//# sourceMappingURL=inventory.controller.js.map