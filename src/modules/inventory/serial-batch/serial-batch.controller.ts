import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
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
  ListBatchesQueryDto,
  ListSerialsQueryDto,
  SerialBatchManagementApplyDto,
  SerialBatchManagementSearchDto,
  UpdateBatchDto,
  UpdateSerialDto,
} from './serial-batch.dto';
import { BatchesService, SerialsService } from './serial-batch.service';
import { SerialBatchManagementService } from './serial-batch-management.service';

@ApiTags('Inventory — Serial Numbers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('inventory')
@Controller('inventory/serials')
export class SerialsController {
  constructor(private readonly service: SerialsService) {}

  @RequirePermission('inventory.view')
  @Get()
  list(@CurrentUser() user: AuthedUser, @Query() q: ListSerialsQueryDto) {
    return this.service.list(user.companyId as string, q);
  }

  @RequirePermission('inventory.view')
  @Get(':id')
  get(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.service.get(user.companyId as string, id);
  }

  @RequirePermission('inventory.update')
  @Patch(':id')
  update(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: UpdateSerialDto,
  ) {
    return this.service.update(user.companyId as string, id, dto);
  }
}

@ApiTags('Inventory — Batches')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('inventory')
@Controller('inventory/batches')
export class BatchesController {
  constructor(private readonly service: BatchesService) {}

  @RequirePermission('inventory.view')
  @Get()
  list(@CurrentUser() user: AuthedUser, @Query() q: ListBatchesQueryDto) {
    return this.service.list(user.companyId as string, q);
  }

  @RequirePermission('inventory.view')
  @Get(':id/quantities')
  quantities(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.service.quantities(user.companyId as string, id);
  }

  @RequirePermission('inventory.view')
  @Get(':id')
  get(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.service.get(user.companyId as string, id);
  }

  @RequirePermission('inventory.update')
  @Patch(':id')
  update(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: UpdateBatchDto,
  ) {
    return this.service.update(user.companyId as string, id, dto);
  }
}

@ApiTags('Inventory — Serial / Batch Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('inventory')
@Controller('inventory/serial-batch-management')
export class SerialBatchManagementController {
  constructor(private readonly service: SerialBatchManagementService) {}

  @RequirePermission('inventory.view')
  @Get('document-types')
  documentTypes() {
    return this.service.documentTypes();
  }

  @RequirePermission('inventory.view')
  @HttpCode(200)
  @Post('search')
  search(
    @CurrentUser() user: AuthedUser,
    @Body() dto: SerialBatchManagementSearchDto,
  ) {
    return this.service.search(user.companyId as string, dto);
  }

  @RequirePermission('inventory.update')
  @Put('update')
  applyUpdate(
    @CurrentUser() user: AuthedUser,
    @Body() dto: SerialBatchManagementApplyDto,
  ) {
    return this.service.apply(user.companyId as string, 'update', dto);
  }

  @RequirePermission('inventory.update')
  @Put('complete')
  applyComplete(
    @CurrentUser() user: AuthedUser,
    @Body() dto: SerialBatchManagementApplyDto,
  ) {
    return this.service.apply(user.companyId as string, 'complete', dto);
  }

  @RequirePermission('inventory.update')
  @Put('delete')
  applyDelete(
    @CurrentUser() user: AuthedUser,
    @Body() dto: SerialBatchManagementApplyDto,
  ) {
    return this.service.apply(user.companyId as string, 'delete', dto);
  }
}
