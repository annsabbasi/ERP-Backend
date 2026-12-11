import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TenantCrudController } from '../../../common/crud/tenant-crud.controller';
import { RequireModule } from '../../../common/decorators/module-access.decorator';
import {
  CodeNameDto,
  CustomsGroupDto,
  FactorUnitDto,
  InventoryCycleDto,
  ItemGroupDto,
  PropertyDefinitionDto,
  UnitOfMeasureDto,
  UomGroupDto,
  WarehouseDto,
} from './inventory-setup.dto';
import {
  BpPropertiesService,
  CustomsGroupsService,
  InventoryCyclesService,
  InventoryLocationsService,
  ItemGroupsService,
  ItemPropertiesService,
  LengthUnitsService,
  ManufacturersService,
  PackageTypesService,
  ShippingTypesService,
  UomGroupsService,
  UomsService,
  WarehousesService,
  WeightUnitsService,
} from './inventory-setup.services';

const crud = (label: string, createDto: new () => object) =>
  TenantCrudController({ permissionResource: 'inventory', label, createDto });

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/item-groups')
export class ItemGroupsController extends crud('item groups', ItemGroupDto) {
  constructor(protected readonly service: ItemGroupsService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/warehouses')
export class WarehousesController extends crud('warehouses', WarehouseDto) {
  constructor(protected readonly service: WarehousesService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/uoms')
export class UomsController extends crud('units of measure', UnitOfMeasureDto) {
  constructor(protected readonly service: UomsService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/uom-groups')
export class UomGroupsController extends crud(
  'unit of measure groups',
  UomGroupDto,
) {
  constructor(protected readonly service: UomGroupsService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/length-units')
export class LengthUnitsController extends crud('length units', FactorUnitDto) {
  constructor(protected readonly service: LengthUnitsService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/weight-units')
export class WeightUnitsController extends crud('weight units', FactorUnitDto) {
  constructor(protected readonly service: WeightUnitsService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/manufacturers')
export class ManufacturersController extends crud(
  'manufacturers',
  CodeNameDto,
) {
  constructor(protected readonly service: ManufacturersService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/shipping-types')
export class ShippingTypesController extends crud(
  'shipping types',
  CodeNameDto,
) {
  constructor(protected readonly service: ShippingTypesService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/customs-groups')
export class CustomsGroupsController extends crud(
  'customs groups',
  CustomsGroupDto,
) {
  constructor(protected readonly service: CustomsGroupsService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/package-types')
export class PackageTypesController extends crud('package types', CodeNameDto) {
  constructor(protected readonly service: PackageTypesService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/locations')
export class InventoryLocationsController extends crud(
  'locations',
  CodeNameDto,
) {
  constructor(protected readonly service: InventoryLocationsService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/cycles')
export class InventoryCyclesController extends crud(
  'inventory cycles',
  InventoryCycleDto,
) {
  constructor(protected readonly service: InventoryCyclesService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/item-properties')
export class ItemPropertiesController extends crud(
  'item properties',
  PropertyDefinitionDto,
) {
  constructor(protected readonly service: ItemPropertiesService) {
    super();
  }
}

@ApiTags('Inventory — Setup')
@RequireModule('inventory')
@Controller('inventory/setup/bp-properties')
export class BpPropertiesController extends crud(
  'business partner properties',
  PropertyDefinitionDto,
) {
  constructor(protected readonly service: BpPropertiesService) {
    super();
  }
}

export const INVENTORY_SETUP_CONTROLLERS = [
  ItemGroupsController,
  WarehousesController,
  UomsController,
  UomGroupsController,
  LengthUnitsController,
  WeightUnitsController,
  ManufacturersController,
  ShippingTypesController,
  CustomsGroupsController,
  PackageTypesController,
  InventoryLocationsController,
  InventoryCyclesController,
  ItemPropertiesController,
  BpPropertiesController,
];
