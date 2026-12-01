import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  AlternativeItemsInputSchema,
  AlternativeItemsSchema,
  BarcodeLookupSchema,
  CatalogNumberQuerySchema,
  CatalogNumbersSchema,
  ItemCategoriesSchema,
  ItemCategoryInputSchema,
  ItemCategorySchema,
  ItemDetailSchema,
  ItemInputSchema,
  ItemListQuerySchema,
  ItemPageSchema,
  MasterListQuerySchema,
  ReorderQuerySchema,
  ReorderSuggestionsSchema,
  SupplierCatalogInputSchema,
  StockBalancesSchema,
  StockIssueSchema,
  StockMovesSchema,
  StockPostedSchema,
  StockQuerySchema,
  StockReceiptSchema,
  UnitInputSchema,
  UnitSchema,
  UnitsSchema,
  WarehouseInputSchema,
  WarehouseSchema,
  WarehousesSchema,
} from '@erp/contracts';
import type { Response } from 'express';
import type { z } from 'zod';
import { etagFor } from '../../common/etag';
import { ApiZodResponse } from '../../common/openapi';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { RequirePermission } from '../access/access.decorators';
import { InventoryService } from './inventory.service';
import { ItemsService } from './items.service';

// Inventory API (Part 06 §6.6): /inventory/units, /categories, /warehouses and /inventory/stock
// (on hand, ledger, receipts, issues); the item master data at /inventory/items; item management
// (alternative items, supplier catalog numbers, barcode look-up, reorder suggestions).

const pipe = <T extends z.ZodType>(schema: T) => new ZodValidationPipe(schema);
type ListQuery = z.output<typeof MasterListQuerySchema>;

function tagged<T extends { version: number }>(response: Response, record: T): T {
  response.setHeader('ETag', etagFor(record.version));
  return record;
}

@ApiTags('inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  // units
  @Get('units')
  @RequirePermission('inventory.units.view')
  @ApiZodResponse(200, UnitsSchema, 'Units of measure')
  units(@Query(pipe(MasterListQuerySchema)) query: ListQuery) {
    return this.inventory.units(query);
  }

  @Post('units')
  @RequirePermission('inventory.units.create')
  @ApiZodResponse(201, UnitSchema, 'Created')
  async createUnit(
    @Body(pipe(UnitInputSchema)) body: z.output<typeof UnitInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.saveUnit(null, undefined, body));
  }

  @Put('units/:id')
  @RequirePermission('inventory.units.update')
  @ApiZodResponse(200, UnitSchema, 'Saved (If-Match)')
  async updateUnit(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(UnitInputSchema)) body: z.output<typeof UnitInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.saveUnit(id, ifMatch, body));
  }

  // categories
  @Get('categories')
  @RequirePermission('inventory.categories.view')
  @ApiZodResponse(200, ItemCategoriesSchema, 'Item categories')
  categories(@Query(pipe(MasterListQuerySchema)) query: ListQuery) {
    return this.inventory.categories(query);
  }

  @Post('categories')
  @RequirePermission('inventory.categories.create')
  @ApiZodResponse(201, ItemCategorySchema, 'Created')
  async createCategory(
    @Body(pipe(ItemCategoryInputSchema)) body: z.output<typeof ItemCategoryInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.saveCategory(null, undefined, body));
  }

  @Put('categories/:id')
  @RequirePermission('inventory.categories.update')
  @ApiZodResponse(200, ItemCategorySchema, 'Saved (If-Match)')
  async updateCategory(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(ItemCategoryInputSchema)) body: z.output<typeof ItemCategoryInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.saveCategory(id, ifMatch, body));
  }

  // warehouses
  @Get('warehouses')
  @RequirePermission('inventory.warehouses.view')
  @ApiZodResponse(200, WarehousesSchema, 'Warehouses and stores')
  warehouses(@Query(pipe(MasterListQuerySchema)) query: ListQuery) {
    return this.inventory.warehouses(query);
  }

  @Post('warehouses')
  @RequirePermission('inventory.warehouses.create')
  @ApiZodResponse(201, WarehouseSchema, 'Created')
  async createWarehouse(
    @Body(pipe(WarehouseInputSchema)) body: z.output<typeof WarehouseInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.saveWarehouse(null, undefined, body));
  }

  @Put('warehouses/:id')
  @RequirePermission('inventory.warehouses.update')
  @ApiZodResponse(200, WarehouseSchema, 'Saved (If-Match)')
  async updateWarehouse(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(WarehouseInputSchema)) body: z.output<typeof WarehouseInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.saveWarehouse(id, ifMatch, body));
  }

  @Post('units/:id/archive')
  @HttpCode(200)
  @RequirePermission('inventory.units.update')
  async archiveUnit(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.archived('unit', id, ifMatch, true));
  }

  @Post('units/:id/restore')
  @HttpCode(200)
  @RequirePermission('inventory.units.update')
  async restoreUnit(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.archived('unit', id, ifMatch, false));
  }

  @Post('categories/:id/archive')
  @HttpCode(200)
  @RequirePermission('inventory.categories.update')
  async archiveItemCategory(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.archived('itemCategory', id, ifMatch, true));
  }

  @Post('categories/:id/restore')
  @HttpCode(200)
  @RequirePermission('inventory.categories.update')
  async restoreItemCategory(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.archived('itemCategory', id, ifMatch, false));
  }

  @Post('warehouses/:id/archive')
  @HttpCode(200)
  @RequirePermission('inventory.warehouses.update')
  async archiveWarehouse(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.archived('warehouse', id, ifMatch, true));
  }

  @Post('warehouses/:id/restore')
  @HttpCode(200)
  @RequirePermission('inventory.warehouses.update')
  async restoreWarehouse(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.archived('warehouse', id, ifMatch, false));
  }

  // stock
  @Get('stock')
  @RequirePermission('inventory.stock.view')
  @ApiZodResponse(200, StockBalancesSchema, 'Stock on hand per item and warehouse')
  stock(@Query(pipe(StockQuerySchema)) query: z.output<typeof StockQuerySchema>) {
    return this.inventory.stock(query);
  }

  @Get('stock/moves')
  @RequirePermission('inventory.stock.view')
  @ApiZodResponse(200, StockMovesSchema, 'The stock ledger, newest first')
  async moves(@Query(pipe(StockQuerySchema)) query: z.output<typeof StockQuerySchema>) {
    return { data: await this.inventory.moves(query) };
  }

  @Post('stock/receipts')
  @RequirePermission('inventory.stock.receive')
  @ApiZodResponse(201, StockPostedSchema, 'Received; on hand and average cost updated')
  receive(@Body(pipe(StockReceiptSchema)) body: z.output<typeof StockReceiptSchema>) {
    return this.inventory.receive(body);
  }

  @Post('stock/issues')
  @RequirePermission('inventory.stock.issue')
  @ApiZodResponse(201, StockPostedSchema, 'Issued at average cost; refused beyond what is on hand')
  issue(@Body(pipe(StockIssueSchema)) body: z.output<typeof StockIssueSchema>) {
    return this.inventory.issue(body);
  }
}

@ApiTags('inventory')
@Controller('inventory')
export class ItemsController {
  constructor(private readonly items: ItemsService) {}

  // item master data
  @Get('items')
  @RequirePermission('inventory.items.view')
  @ApiZodResponse(200, ItemPageSchema, 'Items by code, with stock on hand')
  list(@Query(pipe(ItemListQuerySchema)) query: z.output<typeof ItemListQuerySchema>) {
    return this.items.items(query);
  }

  @Post('items')
  @RequirePermission('inventory.items.create')
  @ApiZodResponse(201, ItemDetailSchema, 'Created with its units, barcodes and stock levels')
  async create(
    @Body(pipe(ItemInputSchema)) body: z.output<typeof ItemInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.items.createItem(body));
  }

  @Get('items/barcode/:barcode')
  @RequirePermission('inventory.items.view')
  @ApiZodResponse(200, BarcodeLookupSchema, 'The item of a scanned barcode and its pack unit')
  barcode(@Param('barcode') barcode: string) {
    return this.items.barcode(barcode);
  }

  @Get('items/:id')
  @RequirePermission('inventory.items.view')
  @ApiZodResponse(200, ItemDetailSchema, 'The item master record with stock per warehouse')
  async item(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    return tagged(response, await this.items.item(id));
  }

  @Put('items/:id')
  @RequirePermission('inventory.items.update')
  @ApiZodResponse(200, ItemDetailSchema, 'Saved whole (If-Match)')
  async update(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(ItemInputSchema)) body: z.output<typeof ItemInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.items.updateItem(id, ifMatch, body));
  }

  @Post('items/:id/archive')
  @HttpCode(200)
  @RequirePermission('inventory.items.update')
  @ApiZodResponse(200, ItemDetailSchema, 'Archived (If-Match)')
  async archive(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.items.archiveItem(id, ifMatch, true));
  }

  @Post('items/:id/restore')
  @HttpCode(200)
  @RequirePermission('inventory.items.update')
  @ApiZodResponse(200, ItemDetailSchema, 'Restored (If-Match)')
  async restore(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.items.archiveItem(id, ifMatch, false));
  }

  // item management
  @Get('items/:id/alternatives')
  @RequirePermission('inventory.alternative_items.view')
  @ApiZodResponse(200, AlternativeItemsSchema, 'Items that can stand in for this one')
  alternatives(@Param('id') id: string) {
    return this.items.alternatives(id);
  }

  @Put('items/:id/alternatives')
  @RequirePermission('inventory.alternative_items.update')
  @ApiZodResponse(200, AlternativeItemsSchema, 'The alternatives replaced')
  saveAlternatives(
    @Param('id') id: string,
    @Body(pipe(AlternativeItemsInputSchema)) body: z.output<typeof AlternativeItemsInputSchema>,
  ) {
    return this.items.saveAlternatives(id, body);
  }

  @Get('catalog-numbers')
  @RequirePermission('inventory.catalog_numbers.view')
  @ApiZodResponse(200, CatalogNumbersSchema, 'Suppliers’ numbers for items')
  catalogNumbers(
    @Query(pipe(CatalogNumberQuerySchema)) query: z.output<typeof CatalogNumberQuerySchema>,
  ) {
    return this.items.catalogNumbers(query);
  }

  @Put('catalog-numbers/suppliers/:supplierId')
  @RequirePermission('inventory.catalog_numbers.update')
  @ApiZodResponse(200, CatalogNumbersSchema, 'The supplier’s list replaced')
  saveCatalog(
    @Param('supplierId') supplierId: string,
    @Body(pipe(SupplierCatalogInputSchema)) body: z.output<typeof SupplierCatalogInputSchema>,
  ) {
    return this.items.saveSupplierCatalog(supplierId, body);
  }

  @Get('reorder')
  @RequirePermission('inventory.reorder.view')
  @ApiZodResponse(200, ReorderSuggestionsSchema, 'What is at or below its reorder point')
  reorder(@Query(pipe(ReorderQuerySchema)) query: z.output<typeof ReorderQuerySchema>) {
    return this.items.reorder(query);
  }
}
