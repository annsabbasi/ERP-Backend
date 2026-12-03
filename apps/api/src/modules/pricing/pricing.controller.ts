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
  MasterListQuerySchema,
  PriceListInputSchema,
  PriceListItemsInputSchema,
  PriceListItemsSchema,
  PriceListSchema,
  PriceListsSchema,
  PriceQuoteQuerySchema,
  PriceQuoteSchema,
  PriceUpdateResultSchema,
  PriceUpdateSchema,
  SpecialPriceQuerySchema,
  SpecialPricesInputSchema,
  SpecialPricesSchema,
} from '@erp/contracts';
import type { Response } from 'express';
import type { z } from 'zod';
import { etagFor } from '../../common/etag';
import { ApiZodResponse } from '../../common/openapi';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { RequirePermission } from '../access/access.decorators';
import { PricingService } from './pricing.service';

// Pricing API (sales.pricing, Part 06 §6.4.1): /sales/price-lists with their prices,
// /sales/special-prices per customer, and /sales/prices/quote. Reads send an ETag; changes to a
// list (its details or its prices) need it back in If-Match.

const pipe = <T extends z.ZodType>(schema: T) => new ZodValidationPipe(schema);

function tagged<T extends { version: number }>(response: Response, record: T): T {
  response.setHeader('ETag', etagFor(record.version));
  return record;
}

@ApiTags('pricing')
@Controller('sales/price-lists')
export class PriceListsController {
  constructor(private readonly pricing: PricingService) {}

  @Get()
  @RequirePermission('sales.price_lists.view')
  @ApiZodResponse(200, PriceListsSchema, 'Price lists, the default first')
  list(@Query(pipe(MasterListQuerySchema)) query: z.output<typeof MasterListQuerySchema>) {
    return this.pricing.lists(query);
  }

  @Post()
  @RequirePermission('sales.price_lists.create')
  @ApiZodResponse(201, PriceListSchema, 'Created; the first list becomes the default')
  async create(
    @Body(pipe(PriceListInputSchema)) body: z.output<typeof PriceListInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.pricing.createList(body));
  }

  @Get(':id')
  @RequirePermission('sales.price_lists.view')
  @ApiZodResponse(200, PriceListSchema, 'The price list')
  async get(@Param('id') id: string, @Res({ passthrough: true }) response: Response) {
    return tagged(response, await this.pricing.list(id));
  }

  @Put(':id')
  @RequirePermission('sales.price_lists.update')
  @ApiZodResponse(200, PriceListSchema, 'Saved (If-Match)')
  async update(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(PriceListInputSchema)) body: z.output<typeof PriceListInputSchema>,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.pricing.updateList(id, ifMatch, body));
  }

  @Post(':id/default')
  @HttpCode(200)
  @RequirePermission('sales.price_lists.update')
  @ApiZodResponse(200, PriceListSchema, 'Now the company’s default list')
  async makeDefault(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.pricing.makeDefault(id, ifMatch));
  }

  @Post(':id/archive')
  @HttpCode(200)
  @RequirePermission('sales.price_lists.delete')
  @ApiZodResponse(200, PriceListSchema, 'Archived (not the default list)')
  async archive(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.pricing.archiveList(id, ifMatch, true));
  }

  @Post(':id/restore')
  @HttpCode(200)
  @RequirePermission('sales.price_lists.delete')
  @ApiZodResponse(200, PriceListSchema, 'Restored')
  async restore(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return tagged(response, await this.pricing.archiveList(id, ifMatch, false));
  }

  @Get(':id/items')
  @RequirePermission('sales.price_lists.view')
  @ApiZodResponse(200, PriceListItemsSchema, 'The list’s own prices')
  items(@Param('id') id: string) {
    return this.pricing.items(id);
  }

  @Put(':id/items')
  @RequirePermission('sales.price_lists.update')
  @ApiZodResponse(200, PriceListItemsSchema, 'The list’s own prices replaced (If-Match the list)')
  saveItems(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(PriceListItemsInputSchema)) body: z.output<typeof PriceListItemsInputSchema>,
  ) {
    return this.pricing.saveItems(id, ifMatch, body);
  }

  @Post(':id/update-prices')
  @HttpCode(200)
  @RequirePermission('sales.price_lists.update')
  @ApiZodResponse(200, PriceUpdateResultSchema, 'Own prices raised or lowered by a percentage')
  updatePrices(
    @Param('id') id: string,
    @Headers('if-match') ifMatch: string | undefined,
    @Body(pipe(PriceUpdateSchema)) body: z.output<typeof PriceUpdateSchema>,
  ) {
    return this.pricing.updatePrices(id, ifMatch, body);
  }
}

@ApiTags('pricing')
@Controller('sales')
export class PricesController {
  constructor(private readonly pricing: PricingService) {}

  @Get('special-prices')
  @RequirePermission('sales.special_prices.view')
  @ApiZodResponse(200, SpecialPricesSchema, 'Customers’ special prices')
  specialPrices(
    @Query(pipe(SpecialPriceQuerySchema)) query: z.output<typeof SpecialPriceQuerySchema>,
  ) {
    return this.pricing.specialPrices(query);
  }

  @Put('special-prices/customers/:customerId')
  @RequirePermission('sales.special_prices.update')
  @ApiZodResponse(200, SpecialPricesSchema, 'The customer’s special prices replaced')
  saveSpecialPrices(
    @Param('customerId') customerId: string,
    @Body(pipe(SpecialPricesInputSchema)) body: z.output<typeof SpecialPricesInputSchema>,
  ) {
    return this.pricing.saveSpecialPrices(customerId, body);
  }

  @Get('prices/quote')
  @RequirePermission('sales.price_lists.view')
  @ApiZodResponse(200, PriceQuoteSchema, 'The price of one line, with where it came from')
  quote(@Query(pipe(PriceQuoteQuerySchema)) query: z.output<typeof PriceQuoteQuerySchema>) {
    return this.pricing.quote(query);
  }
}
