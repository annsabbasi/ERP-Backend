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
import { DocumentPrintingModule } from '../financials/document-printing/document-printing.module';
import { AdministrationModule } from '../administration/administration.module';
import { InventoryDocumentPrintingController } from './printing/inventory-document-printing.controller';
import {
  BatchesController,
  SerialBatchManagementController,
  SerialsController,
} from './serial-batch/serial-batch.controller';
import { BatchesService, SerialsService } from './serial-batch/serial-batch.service';
import { SerialBatchManagementService } from './serial-batch/serial-batch-management.service';

@Module({
  imports: [StorageModule, DocumentPrintingModule, AdministrationModule],
  controllers: [
    ...INVENTORY_SETUP_CONTROLLERS,
    ItemsController,
    PriceListsController,
    ItemManagementController,
    InventoryDocumentPrintingController,
    SerialsController,
    BatchesController,
    SerialBatchManagementController,
    InventoryController,
  ],
  providers: [
    InventoryService,
    ...INVENTORY_SETUP_SERVICES,
    ItemsService,
    PriceListsService,
    ItemManagementService,
    SerialsService,
    BatchesService,
    SerialBatchManagementService,
  ],
  exports: [InventoryService, ItemsService, PriceListsService],
})
export class InventoryModule {}
