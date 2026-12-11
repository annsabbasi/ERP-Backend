import { Body, Controller, Get, Param, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TenantCrudController } from '../../../common/crud/tenant-crud.controller';
import type { AuthedUser } from '../../../common/crud/tenant-crud.controller';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequireModule } from '../../../common/decorators/module-access.decorator';
import { RequirePermission } from '../../../common/decorators/permissions.decorator';
import { PriceListDto, SavePriceListItemsDto } from './price-lists.dto';
import { PriceListsService } from './price-lists.service';

@ApiTags('Inventory — Price Lists')
@RequireModule('inventory')
@Controller('inventory/price-lists')
export class PriceListsController extends TenantCrudController({
  permissionResource: 'inventory',
  label: 'price lists',
  createDto: PriceListDto,
}) {
  constructor(protected readonly service: PriceListsService) {
    super();
  }

  @RequirePermission('inventory.view')
  @Get(':id/items')
  items(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Query('itemId') itemId?: string,
    @Query('q') q?: string,
  ) {
    return this.service.listItems(user.companyId as string, id, { itemId, q });
  }

  @RequirePermission('inventory.update')
  @Put(':id/items')
  saveItems(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: SavePriceListItemsDto,
  ) {
    return this.service.saveItems(user.companyId as string, id, dto.items);
  }
}
