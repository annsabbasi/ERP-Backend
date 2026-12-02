import { Module } from '@nestjs/common';
import { Records } from '../../common/records';
import { InventoryController, ItemsController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { ItemsService } from './items.service';
import { StockLedger } from './stock-ledger';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';

/** Inventory (Part 06 §6.6): masters, item master data, item management, stock and its transactions. */
@Module({
  controllers: [InventoryController, ItemsController, TransactionsController],
  providers: [InventoryService, ItemsService, TransactionsService, StockLedger, Records],
})
export class InventoryModule {}
