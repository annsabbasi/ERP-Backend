"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryModule = void 0;
const common_1 = require("@nestjs/common");
const records_1 = require("../../common/records");
const inventory_controller_1 = require("./inventory.controller");
const inventory_service_1 = require("./inventory.service");
const items_service_1 = require("./items.service");
const reports_controller_1 = require("./reports.controller");
const reports_service_1 = require("./reports.service");
const stock_ledger_1 = require("./stock-ledger");
const transactions_controller_1 = require("./transactions.controller");
const transactions_service_1 = require("./transactions.service");
/** Inventory (Part 06 §6.6): masters, item master data, item management, stock and its transactions. */
let InventoryModule = class InventoryModule {
};
exports.InventoryModule = InventoryModule;
exports.InventoryModule = InventoryModule = __decorate([
    (0, common_1.Module)({
        controllers: [inventory_controller_1.InventoryController, inventory_controller_1.ItemsController, transactions_controller_1.TransactionsController, reports_controller_1.ReportsController],
        providers: [
            inventory_service_1.InventoryService,
            items_service_1.ItemsService,
            transactions_service_1.TransactionsService,
            reports_service_1.ReportsService,
            stock_ledger_1.StockLedger,
            records_1.Records,
        ],
    })
], InventoryModule);
//# sourceMappingURL=inventory.module.js.map