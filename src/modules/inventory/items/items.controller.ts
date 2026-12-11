import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import type { AuthedUser } from '../../../common/crud/tenant-crud.controller';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequireModule } from '../../../common/decorators/module-access.decorator';
import { RequirePermission } from '../../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { ModuleAccessGuard } from '../../../common/guards/module-access.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import {
  CreateItemDto,
  SaveBarcodesDto,
  SaveItemWarehousesDto,
  UpdateItemDto,
} from './items.dto';
import { ItemsService } from './items.service';
import type { ItemListQuery, UploadedItemFile } from './items.service';

@ApiTags('Inventory — Items')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('inventory')
@Controller('inventory/items')
export class ItemsController {
  constructor(private readonly items: ItemsService) {}

  @RequirePermission('inventory.view')
  @Get()
  list(@CurrentUser() user: AuthedUser, @Query() query: ItemListQuery) {
    return this.items.list(user.companyId as string, query);
  }

  @RequirePermission('inventory.view')
  @Get('lookup')
  lookup(
    @CurrentUser() user: AuthedUser,
    @Query()
    query: {
      q?: string;
      purpose?: string;
      priceListId?: string;
      take?: string;
    },
  ) {
    return this.items.lookup(user.companyId as string, query);
  }

  @RequirePermission('inventory.view')
  @Get('attachments/:attId/download')
  async download(
    @CurrentUser() user: AuthedUser,
    @Param('attId') attId: string,
    @Res() res: Response,
  ) {
    const file = await this.items.downloadAttachment(
      user.companyId as string,
      attId,
    );
    res
      .status(200)
      .setHeader('Content-Type', file.mimeType)
      .setHeader('Content-Length', String(file.buffer.byteLength))
      .setHeader(
        'Content-Disposition',
        `inline; filename="${file.fileName.replace(/[\r\n"\\]/g, '_')}"`,
      )
      .end(file.buffer);
  }

  @RequirePermission('inventory.update')
  @Delete('attachments/:attId')
  deleteAttachment(
    @CurrentUser() user: AuthedUser,
    @Param('attId') attId: string,
  ) {
    return this.items.deleteAttachment(user.companyId as string, attId);
  }

  @RequirePermission('inventory.view')
  @Get(':id')
  get(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.items.get(user.companyId as string, id);
  }

  @RequirePermission('inventory.view')
  @Get(':id/navigate')
  navigate(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Query('dir') dir: string,
  ) {
    return this.items.navigate(user.companyId as string, id, dir);
  }

  @RequirePermission('inventory.create')
  @Post()
  create(@CurrentUser() user: AuthedUser, @Body() dto: CreateItemDto) {
    return this.items.create(user.companyId as string, dto);
  }

  @RequirePermission('inventory.update')
  @Put(':id')
  update(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: UpdateItemDto,
  ) {
    return this.items.update(user.companyId as string, id, dto);
  }

  @RequirePermission('inventory.delete')
  @Delete(':id')
  remove(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.items.remove(user.companyId as string, id);
  }

  @RequirePermission('inventory.update')
  @Put(':id/warehouses')
  saveWarehouses(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: SaveItemWarehousesDto,
  ) {
    return this.items.saveWarehouses(
      user.companyId as string,
      id,
      dto.warehouses,
    );
  }

  @RequirePermission('inventory.update')
  @Post(':id/warehouses/:whsId/default')
  setDefaultWarehouse(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Param('whsId') whsId: string,
  ) {
    return this.items.setDefaultWarehouse(user.companyId as string, id, whsId);
  }

  @RequirePermission('inventory.view')
  @Get(':id/barcodes')
  barcodes(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.items.getBarcodes(user.companyId as string, id);
  }

  @RequirePermission('inventory.update')
  @Put(':id/barcodes')
  saveBarcodes(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: SaveBarcodesDto,
  ) {
    return this.items.saveBarcodes(user.companyId as string, id, dto.barcodes);
  }

  @RequirePermission('inventory.update')
  @Post(':id/attachments')
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @UploadedFile() file: UploadedItemFile | undefined,
  ) {
    return this.items.uploadAttachment(
      user.companyId as string,
      user.sub ?? null,
      id,
      file,
    );
  }
}
