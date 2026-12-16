import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthedUser } from '../../../common/crud/tenant-crud.controller';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequireModule } from '../../../common/decorators/module-access.decorator';
import { RequirePermission } from '../../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { ModuleAccessGuard } from '../../../common/guards/module-access.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import {
  ChangeValuationMethodDto,
  CatalogSettingsDto,
  GlobalUpdateBpCatalogDto,
  SaveAlternativeItemsDto,
  SaveBpCatalogDto,
} from './item-management.dto';
import { ItemManagementService } from './item-management.service';
import { SettingsService } from '../../administration/settings/settings.service';

export const INVENTORY_SETTINGS_GROUP = 'inventory';
export const PRINT_BP_CATALOG_KEY = 'printBpCatalogNo';

@ApiTags('Inventory — Item Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('inventory')
@Controller('inventory')
export class ItemManagementController {
  constructor(
    private readonly service: ItemManagementService,
    private readonly settings: SettingsService,
  ) {}

  @RequirePermission('inventory.view')
  @Get('bp-catalog-numbers/settings')
  async catalogSettings(@CurrentUser() user: AuthedUser) {
    const value = await this.settings.get<boolean>(
      user.companyId as string,
      INVENTORY_SETTINGS_GROUP,
      PRINT_BP_CATALOG_KEY,
      false,
    );
    return { [PRINT_BP_CATALOG_KEY]: value === true };
  }

  @RequirePermission('inventory.update')
  @Put('bp-catalog-numbers/settings')
  async saveCatalogSettings(
    @CurrentUser() user: AuthedUser,
    @Body() dto: CatalogSettingsDto,
  ) {
    const saved = await this.settings.upsertGroup(
      user.companyId as string,
      user.sub,
      {
        group: INVENTORY_SETTINGS_GROUP,
        values: { [PRINT_BP_CATALOG_KEY]: dto.printBpCatalogNo },
      },
    );
    return { [PRINT_BP_CATALOG_KEY]: saved[PRINT_BP_CATALOG_KEY] === true };
  }

  @RequirePermission('inventory.view')
  @Get('alternative-items/:itemId')
  alternatives(
    @CurrentUser() user: AuthedUser,
    @Param('itemId') itemId: string,
  ) {
    return this.service.getAlternatives(user.companyId as string, itemId);
  }

  @RequirePermission('inventory.update')
  @Put('alternative-items/:itemId')
  saveAlternatives(
    @CurrentUser() user: AuthedUser,
    @Param('itemId') itemId: string,
    @Body() dto: SaveAlternativeItemsDto,
  ) {
    return this.service.saveAlternatives(
      user.companyId as string,
      itemId,
      dto.alternatives,
    );
  }

  @RequirePermission('inventory.view')
  @Get('bp-catalog-numbers')
  catalog(
    @CurrentUser() user: AuthedUser,
    @Query('bpId') bpId?: string,
    @Query('itemId') itemId?: string,
  ) {
    return this.service.listCatalog(user.companyId as string, { bpId, itemId });
  }

  @RequirePermission('inventory.update')
  @Put('bp-catalog-numbers')
  saveCatalog(@CurrentUser() user: AuthedUser, @Body() dto: SaveBpCatalogDto) {
    return this.service.saveCatalog(
      user.companyId as string,
      { bpId: dto.bpId, itemId: dto.itemId },
      dto.rows,
    );
  }

  @RequirePermission('inventory.update')
  @Post('bp-catalog-numbers/global-update')
  globalUpdate(
    @CurrentUser() user: AuthedUser,
    @Body() dto: GlobalUpdateBpCatalogDto,
  ) {
    return this.service.globalUpdate(user.companyId as string, dto);
  }

  @RequirePermission('inventory.update')
  @Post('bp-catalog-numbers/:id/default')
  setDefault(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.service.setCatalogDefault(user.companyId as string, id);
  }

  @RequirePermission('inventory.view')
  @Get('valuation-method')
  valuation(
    @CurrentUser() user: AuthedUser,
    @Query()
    query: {
      itemFrom?: string;
      itemTo?: string;
      groupId?: string;
      properties?: string;
      propertyLink?: string;
    },
  ) {
    return this.service.listValuation(user.companyId as string, query);
  }

  @RequirePermission('inventory.update')
  @Put('valuation-method')
  changeValuation(
    @CurrentUser() user: AuthedUser,
    @Body() dto: ChangeValuationMethodDto,
  ) {
    return this.service.changeValuation(
      user.companyId as string,
      dto.itemIds,
      dto.valuationMethod,
    );
  }
}
