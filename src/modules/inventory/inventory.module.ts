import { Module } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { InventoryController } from './inventory.controller';
import { StorageModule } from '../documents/storage/storage.module';
import { INVENTORY_SETUP_CONTROLLERS } from './setup/inventory-setup.controllers';
import { INVENTORY_SETUP_SERVICES } from './setup/inventory-setup.services';
import { ItemsController } from './items/items.controller';
import { ItemsService } from './items/items.service';
import { PriceListsController } from './pricing/price-lists.controller';
import { PriceListsService } from './pricing/price-lists.service';
import { ItemManagementController } from './management/item-management.controller';
import { ItemManagementService } from './management/item-management.service';

@Module({
  imports: [StorageModule],
  controllers: [
    ...INVENTORY_SETUP_CONTROLLERS,
    ItemsController,
    PriceListsController,
    ItemManagementController,
    InventoryController,
  ],
  providers: [
    InventoryService,
    ...INVENTORY_SETUP_SERVICES,
    ItemsService,
    PriceListsService,
    ItemManagementService,
  ],
  exports: [InventoryService, ItemsService, PriceListsService],
})
export class InventoryModule {}
