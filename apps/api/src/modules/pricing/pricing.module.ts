import { Module } from '@nestjs/common';
import { Records } from '../../common/records';
import { PriceListsController, PricesController } from './pricing.controller';
import { PricingService } from './pricing.service';

/** Price lists, special prices and the price quote (sales.pricing, Part 06 §6.4.1). */
@Module({
  controllers: [PriceListsController, PricesController],
  providers: [PricingService, Records],
})
export class PricingModule {}
