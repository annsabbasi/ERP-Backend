import { Module } from '@nestjs/common';
import { Records } from '../../common/records';
import { InventoryController, ItemsController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { ItemsService } from './items.service';

/** Inventory (Part 06 §6.6): masters, item master data, item management and stock. */
@Module({
  controllers: [InventoryController, ItemsController],
  providers: [InventoryService, ItemsService, Records],
})
export class InventoryModule {}
