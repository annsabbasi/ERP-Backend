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
  GlobalUpdateBpCatalogDto,
  SaveAlternativeItemsDto,
  SaveBpCatalogDto,
} from './item-management.dto';
import { ItemManagementService } from './item-management.service';

@ApiTags('Inventory — Item Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('inventory')
@Controller('inventory')
export class ItemManagementController {
  constructor(private readonly service: ItemManagementService) {}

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
