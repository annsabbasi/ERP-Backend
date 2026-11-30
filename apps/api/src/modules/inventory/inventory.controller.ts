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
  ItemCategoriesSchema,
  ItemCategoryInputSchema,
  ItemCategorySchema,
  ItemInputSchema,
  ItemListQuerySchema,
  ItemPageSchema,
  ItemSchema,
  MasterListQuerySchema,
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

// Inventory API, first slice (inventory.stock, Part 06 §6.6): /inventory/units, /categories,
// /items, /warehouses and /inventory/stock (on hand, ledger, receipts, issues).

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

  // items
  @Get('items')
  @RequirePermission('inventory.items.view')
  @ApiZodResponse(200, ItemPageSchema, 'Items by code, with stock on hand')
  items(@Query(pipe(ItemListQuerySchema)) query: z.output<typeof ItemListQuerySchema>) {
    return this.inventory.items(query);
  }

  @Post('items')
  @RequirePermission('inventory.items.create')
  @ApiZodResponse(201, ItemSchema, 'Created')
  async createItem(
    @Body(pipe(ItemInputSchema)) body: z.output<typeof ItemInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.saveItem(null, undefined, body));
  }

  @Get('items/:id')
  @RequirePermission('inventory.items.view')
  @ApiZodResponse(200, ItemSchema, 'The item with stock on hand')
  async item(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    return tagged(response, await this.inventory.item(id));
  }

  @Put('items/:id')
  @RequirePermission('inventory.items.update')
  @ApiZodResponse(200, ItemSchema, 'Saved (If-Match)')
  async updateItem(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(ItemInputSchema)) body: z.output<typeof ItemInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.saveItem(id, ifMatch, body));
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

  @Post('items/:id/archive')
  @HttpCode(200)
  @RequirePermission('inventory.items.update')
  async archiveItem(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.archived('item', id, ifMatch, true));
  }

  @Post('items/:id/restore')
  @HttpCode(200)
  @RequirePermission('inventory.items.update')
  async restoreItem(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.inventory.archived('item', id, ifMatch, false));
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
