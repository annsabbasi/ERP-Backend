import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ModuleAccessGuard } from '../../common/guards/module-access.guard';
import { RequirePermission } from '../../common/decorators/permissions.decorator';
import { RequireModule } from '../../common/decorators/module-access.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthedUser } from '../../common/crud/tenant-crud.controller';

@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @RequirePermission('inventory.view')
  @Get()
  findAll(
    @CurrentUser() user: AuthedUser,
    @Query('itemId') itemId?: string,
    @Query('warehouseId') warehouseId?: string,
  ) {
    return this.inventoryService.findAll(user.companyId as string, {
      itemId,
      warehouseId,
    });
  }

  @RequirePermission('inventory.view')
  @Get('low-stock')
  findLowStock(@CurrentUser() user: AuthedUser) {
    return this.inventoryService.findLowStock(user.companyId as string);
  }

  @RequirePermission('inventory.view')
  @Get(':id')
  findOne(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.inventoryService.findOne(user.companyId as string, id);
  }

  @RequirePermission('inventory.create')
  @Post()
  create(
    @CurrentUser() user: AuthedUser,
    @Body() dto: Record<string, unknown>,
  ) {
    return this.inventoryService.create(user.companyId as string, dto);
  }

  @RequirePermission('inventory.update')
  @Put(':id')
  update(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: Record<string, unknown>,
  ) {
    return this.inventoryService.update(user.companyId as string, id, dto);
  }

  @RequirePermission('inventory.delete')
  @Delete(':id')
  remove(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.inventoryService.remove(user.companyId as string, id);
  }
}
