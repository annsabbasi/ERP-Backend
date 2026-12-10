"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PricingModule = void 0;
const common_1 = require("@nestjs/common");
const records_1 = require("../../common/records");
const pricing_controller_1 = require("./pricing.controller");
const pricing_service_1 = require("./pricing.service");
/** Price lists, special prices and the price quote (sales.pricing, Part 06 §6.4.1). */
let PricingModule = class PricingModule {
};
exports.PricingModule = PricingModule;
exports.PricingModule = PricingModule = __decorate([
    (0, common_1.Module)({
        controllers: [pricing_controller_1.PriceListsController, pricing_controller_1.PricesController],
        providers: [pricing_service_1.PricingService, records_1.Records],
    })
], PricingModule);
//# sourceMappingURL=pricing.module.js.map