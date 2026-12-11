import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ListQuery,
  TenantCrudOptions,
  TenantCrudService,
} from '../../../common/crud/tenant-crud.service';
import { assertAccounts, assertOwned } from '../inventory-refs';
import { UomGroupLineDto } from './inventory-setup.dto';

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

type Row = Record<string, unknown> & { id: string };

export abstract class InventorySetupService extends TenantCrudService {
  protected inUse?(companyId: string, id: string): Promise<string | null>;

  protected validate?(
    companyId: string,
    dto: Record<string, unknown>,
  ): Promise<void>;

  async findAll(companyId: string, query: ListQuery = {}) {
    const q: ListQuery = { ...query };
    if (q.active !== undefined && q.active !== '') {
      q.isActive = q.active;
    }
    delete q.active;
    return super.findAll(companyId, q);
  }

  async create(companyId: string, dto: Record<string, unknown>): Promise<Row> {
    const cid = this.requireCompany(companyId);
    if (this.validate) await this.validate(cid, dto);
    return (await super.create(cid, dto)) as Row;
  }

  async update(
    companyId: string,
    id: string,
    dto: Record<string, unknown>,
  ): Promise<Row> {
    const cid = this.requireCompany(companyId);
    await this.findOne(cid, id);
    if (this.validate) await this.validate(cid, dto);
    return (await super.update(cid, id, dto)) as Row;
  }

  async remove(companyId: string, id: string) {
    const cid = this.requireCompany(companyId);
    const row = (await this.findOne(cid, id)) as {
      code?: string;
      name?: string;
    };
    const reason = this.inUse ? await this.inUse(cid, id) : null;
    if (reason) {
      const label = row.code ?? row.name ?? id;
      throw new ConflictException(
        `${this.options.entityName} ${label} cannot be deleted: ${reason} Deactivate it instead.`,
      );
    }
    return super.remove(cid, id);
  }

  protected countProducts(companyId: string, where: Record<string, unknown>) {
    return this.prisma.product.count({ where: { companyId, ...where } });
  }
}

const CODE_NAME: Pick<
  TenantCrudOptions,
  'orderBy' | 'searchFields' | 'uniqueBy' | 'filterableFields'
> = {
  orderBy: { code: 'asc' },
  searchFields: ['code', 'name'],
  uniqueBy: ['code'],
  filterableFields: ['isActive'],
};

@Injectable()
export class ItemGroupsService extends InventorySetupService {
  protected readonly modelName = 'itemGroup';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Item group',
    ...CODE_NAME,
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected async validate(companyId: string, dto: Record<string, unknown>) {
    await assertAccounts(this.prisma, companyId, dto);
  }

  protected async inUse(companyId: string, id: string) {
    const n = await this.countProducts(companyId, { itemGroupId: id });
    return n ? `it is assigned to ${plural(n, 'item', 'items')}.` : null;
  }
}

@Injectable()
export class WarehousesService extends InventorySetupService {
  protected readonly modelName = 'warehouse';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Warehouse',
    ...CODE_NAME,
    include: { branch: { select: { id: true, name: true, code: true } } },
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected async validate(companyId: string, dto: Record<string, unknown>) {
    await assertAccounts(this.prisma, companyId, dto);
    await assertOwned(
      this.prisma,
      'branch',
      companyId,
      dto.branchId as string | null,
      'Branch',
    );
  }

  async create(companyId: string, dto: Record<string, unknown>) {
    const row = await super.create(companyId, dto);
    if (!dto.isDefault) return row;
    await this.makeOnlyDefault(companyId, row.id);
    return (await this.findOne(companyId, row.id)) as Row;
  }

  async update(companyId: string, id: string, dto: Record<string, unknown>) {
    const row = await super.update(companyId, id, dto);
    if (dto.isDefault) await this.makeOnlyDefault(companyId, id);
    return row;
  }

  private makeOnlyDefault(companyId: string, id: string) {
    return this.prisma.warehouse.updateMany({
      where: { companyId, isDefault: true, NOT: { id } },
      data: { isDefault: false },
    });
  }

  protected async inUse(companyId: string, id: string) {
    const stocked = await this.prisma.itemWarehouse.count({
      where: {
        companyId,
        warehouseId: id,
        OR: [
          { onHand: { not: 0 } },
          { committed: { not: 0 } },
          { ordered: { not: 0 } },
        ],
      },
    });
    if (stocked)
      return `it holds stock for ${plural(stocked, 'item', 'items')}.`;
    const assigned = await this.prisma.itemWarehouse.count({
      where: { companyId, warehouseId: id },
    });
    if (assigned)
      return `it is assigned to ${plural(assigned, 'item', 'items')}.`;
    const asDefault = await this.countProducts(companyId, {
      defaultWarehouseId: id,
    });
    if (asDefault)
      return `it is the default warehouse of ${plural(asDefault, 'item', 'items')}.`;
    return null;
  }
}

@Injectable()
export class UomsService extends InventorySetupService {
  protected readonly modelName = 'unitOfMeasure';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Unit of measure',
    ...CODE_NAME,
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected async inUse(companyId: string, id: string) {
    const inGroups =
      (await this.prisma.uomGroupLine.count({
        where: { companyId, altUomId: id },
      })) +
      (await this.prisma.uomGroup.count({
        where: { companyId, baseUomId: id },
      }));
    if (inGroups)
      return `it is used in ${plural(inGroups, 'unit of measure group', 'unit of measure groups')}.`;
    const items = await this.countProducts(companyId, {
      OR: [
        { inventoryUomId: id },
        { purchaseUomId: id },
        { salesUomId: id },
        { purchasePackUomId: id },
        { salesPackUomId: id },
      ],
    });
    const barcodes = await this.prisma.itemBarcode.count({
      where: { companyId, uomId: id },
    });
    const prices = await this.prisma.priceListItem.count({
      where: { companyId, uomId: id },
    });
    if (items || barcodes || prices) {
      return `it is used by ${plural(items + barcodes + prices, 'item record', 'item records')}.`;
    }
    return null;
  }
}

@Injectable()
export class UomGroupsService extends InventorySetupService {
  protected readonly modelName = 'uomGroup';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Unit of measure group',
    ...CODE_NAME,
    include: { lines: { orderBy: { createdAt: 'asc' } } },
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected async validate(companyId: string, dto: Record<string, unknown>) {
    await assertOwned(
      this.prisma,
      'unitOfMeasure',
      companyId,
      dto.baseUomId as string | null,
      'Base unit of measure',
    );
    const lines = (dto.lines as UomGroupLineDto[] | undefined) ?? [];
    const seen = new Set<string>();
    for (const l of lines) {
      if (seen.has(l.altUomId)) {
        throw new BadRequestException(
          'Each alternative unit of measure can appear only once in a group.',
        );
      }
      seen.add(l.altUomId);
      await assertOwned(
        this.prisma,
        'unitOfMeasure',
        companyId,
        l.altUomId,
        'Alternative unit of measure',
      );
    }
  }

  async create(companyId: string, dto: Record<string, unknown>) {
    const cid = this.requireCompany(companyId);
    await this.validate(cid, dto);
    const { lines, ...head } = dto as { lines?: UomGroupLineDto[] };
    try {
      return (await this.prisma.uomGroup.create({
        data: {
          ...(this.beforeWrite(head) as Prisma.UomGroupUncheckedCreateInput),
          companyId: cid,
          lines: lines?.length
            ? {
                create: lines.map((l) => ({
                  altUomId: l.altUomId,
                  altQty: l.altQty,
                  baseQty: l.baseQty,
                  companyId: cid,
                })),
              }
            : undefined,
        },
        include: { lines: { orderBy: { createdAt: 'asc' } } },
      })) as unknown as Row;
    } catch (e) {
      throw this.translatePrismaError(e, dto);
    }
  }

  async update(companyId: string, id: string, dto: Record<string, unknown>) {
    const cid = this.requireCompany(companyId);
    await this.findOne(cid, id);
    await this.validate(cid, dto);
    const { lines, ...head } = dto as { lines?: UomGroupLineDto[] };
    const data = this.beforeWrite(head);
    delete data.companyId;
    try {
      return (await this.prisma.$transaction(async (tx) => {
        if (lines) {
          await tx.uomGroupLine.deleteMany({
            where: { uomGroupId: id, companyId: cid },
          });
          if (lines.length) {
            await tx.uomGroupLine.createMany({
              data: lines.map((l) => ({
                altUomId: l.altUomId,
                altQty: l.altQty,
                baseQty: l.baseQty,
                uomGroupId: id,
                companyId: cid,
              })),
            });
          }
        }
        return tx.uomGroup.update({
          where: { id },
          data: data,
          include: { lines: { orderBy: { createdAt: 'asc' } } },
        });
      })) as unknown as Row;
    } catch (e) {
      throw this.translatePrismaError(e, dto);
    }
  }

  protected async inUse(companyId: string, id: string) {
    const n = await this.countProducts(companyId, { uomGroupId: id });
    return n ? `it is assigned to ${plural(n, 'item', 'items')}.` : null;
  }
}

@Injectable()
export class LengthUnitsService extends InventorySetupService {
  protected readonly modelName = 'lengthUnit';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Length unit',
    ...CODE_NAME,
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected async inUse(companyId: string, id: string) {
    const n = await this.countProducts(companyId, {
      OR: [{ purchaseLengthUnitId: id }, { salesLengthUnitId: id }],
    });
    return n ? `it is used by ${plural(n, 'item', 'items')}.` : null;
  }
}

@Injectable()
export class WeightUnitsService extends InventorySetupService {
  protected readonly modelName = 'weightUnit';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Weight unit',
    ...CODE_NAME,
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected async inUse(companyId: string, id: string) {
    const n = await this.countProducts(companyId, {
      OR: [{ purchaseWeightUnitId: id }, { salesWeightUnitId: id }],
    });
    return n ? `it is used by ${plural(n, 'item', 'items')}.` : null;
  }
}

@Injectable()
export class ManufacturersService extends InventorySetupService {
  protected readonly modelName = 'manufacturer';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Manufacturer',
    ...CODE_NAME,
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected async inUse(companyId: string, id: string) {
    const n = await this.countProducts(companyId, { manufacturerId: id });
    return n ? `it is assigned to ${plural(n, 'item', 'items')}.` : null;
  }
}

@Injectable()
export class ShippingTypesService extends InventorySetupService {
  protected readonly modelName = 'shippingType';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Shipping type',
    ...CODE_NAME,
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected async inUse(companyId: string, id: string) {
    const n = await this.countProducts(companyId, { shippingTypeId: id });
    return n ? `it is assigned to ${plural(n, 'item', 'items')}.` : null;
  }
}

@Injectable()
export class CustomsGroupsService extends InventorySetupService {
  protected readonly modelName = 'customsGroup';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Customs group',
    ...CODE_NAME,
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected async inUse(companyId: string, id: string) {
    const n = await this.countProducts(companyId, { customsGroupId: id });
    return n ? `it is assigned to ${plural(n, 'item', 'items')}.` : null;
  }
}

@Injectable()
export class PackageTypesService extends InventorySetupService {
  protected readonly modelName = 'packageType';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Package type',
    ...CODE_NAME,
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }
}

@Injectable()
export class InventoryLocationsService extends InventorySetupService {
  protected readonly modelName = 'inventoryLocation';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Location',
    ...CODE_NAME,
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }
}

@Injectable()
export class InventoryCyclesService extends InventorySetupService {
  protected readonly modelName = 'inventoryCycle';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Inventory cycle',
    ...CODE_NAME,
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }
}

abstract class PropertyDefinitionsService extends InventorySetupService {
  protected abstract readonly defaultPrefix: string;

  async ensureSeeded(companyId: string) {
    const delegate = this.delegate as {
      count(args: unknown): Promise<number>;
      createMany(args: unknown): Promise<unknown>;
    };
    const have = await delegate.count({ where: { companyId } });
    if (have >= 64) return;
    await delegate.createMany({
      data: Array.from({ length: 64 }, (_, i) => ({
        companyId,
        number: i + 1,
        name: `${this.defaultPrefix} ${i + 1}`,
      })),
      skipDuplicates: true,
    });
  }

  async findAll(companyId: string, query: ListQuery = {}) {
    const cid = this.requireCompany(companyId);
    await this.ensureSeeded(cid);
    return super.findAll(cid, query);
  }

  async findOne(companyId: string, id: string) {
    const cid = this.requireCompany(companyId);
    await this.ensureSeeded(cid);
    return super.findOne(cid, id);
  }
}

@Injectable()
export class ItemPropertiesService extends PropertyDefinitionsService {
  protected readonly modelName = 'itemPropertyDefinition';
  protected readonly defaultPrefix = 'Items Property';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Item property',
    orderBy: { number: 'asc' },
    searchFields: ['name'],
    uniqueBy: ['number'],
    filterableFields: ['isActive'],
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected async inUse(companyId: string, id: string) {
    const def = await this.prisma.itemPropertyDefinition.findFirst({
      where: { id, companyId },
    });
    if (!def) return null;
    const n = await this.countProducts(companyId, {
      properties: { has: def.number },
    });
    return n
      ? `${plural(n, 'item has', 'items have')} property ${def.number} set.`
      : null;
  }
}

@Injectable()
export class BpPropertiesService extends PropertyDefinitionsService {
  protected readonly modelName = 'bpPropertyDefinition';
  protected readonly defaultPrefix = 'Business Partners Property';
  protected readonly options: TenantCrudOptions = {
    entityName: 'Business partner property',
    orderBy: { number: 'asc' },
    searchFields: ['name'],
    uniqueBy: ['number'],
    filterableFields: ['isActive'],
  };
  constructor(prisma: PrismaService) {
    super(prisma);
  }
}

export const INVENTORY_SETUP_SERVICES = [
  ItemGroupsService,
  WarehousesService,
  UomsService,
  UomGroupsService,
  LengthUnitsService,
  WeightUnitsService,
  ManufacturersService,
  ShippingTypesService,
  CustomsGroupsService,
  PackageTypesService,
  InventoryLocationsService,
  InventoryCyclesService,
  ItemPropertiesService,
  BpPropertiesService,
];
