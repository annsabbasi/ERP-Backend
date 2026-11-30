import { Module } from '@nestjs/common';
import { Records } from '../../common/records';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';

/** Inventory, first slice (inventory.stock, Part 06 §6.6). */
@Module({
  controllers: [InventoryController],
  providers: [InventoryService, Records],
})
export class InventoryModule {}
