import { BadRequestException, ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ItemsService } from './items/items.service';
import { PriceListsService, roundPrice } from './pricing/price-lists.service';
import { ItemManagementService } from './management/item-management.service';
import { InventoryService } from './inventory.service';
import {
  BpPropertiesService,
  ItemGroupsService,
  ItemPropertiesService,
  UomsService,
  WarehousesService,
} from './setup/inventory-setup.services';
import { assertAccounts } from './inventory-refs';

const D = (v: number | string) => new Prisma.Decimal(v);
const CID = 'company-1';

const MODELS = [
  'product',
  'itemWarehouse',
  'itemGroup',
  'warehouse',
  'unitOfMeasure',
  'uomGroup',
  'uomGroupLine',
  'itemBarcode',
  'priceList',
  'priceListItem',
  'inventoryTransaction',
  'orderItem',
  'aRInvoiceLine',
  'itemAttachment',
  'account',
  'businessPartner',
  'taxCode',
  'bpCatalogNumber',
  'alternativeItem',
  'manufacturer',
  'shippingType',
  'customsGroup',
  'itemPropertyDefinition',
  'bpPropertyDefinition',
  'itemSerial',
  'itemBatch',
];
const METHODS = [
  'count',
  'findFirst',
  'findMany',
  'aggregate',
  'create',
  'createMany',
  'update',
  'updateMany',
  'delete',
  'deleteMany',
  'groupBy',
  'upsert',
];

function makePrisma() {
  const prisma: any = {};
  for (const m of MODELS) {
    prisma[m] = {};
    for (const fn of METHODS)
      prisma[m][fn] = jest.fn().mockResolvedValue(undefined);
    prisma[m].count.mockResolvedValue(0);
    prisma[m].findMany.mockResolvedValue([]);
    prisma[m].groupBy.mockResolvedValue([]);
    prisma[m].aggregate.mockResolvedValue({
      _sum: { onHand: D(0), committed: D(0), ordered: D(0) },
    });
  }
  prisma.$transaction = jest.fn((arg: unknown) =>
    typeof arg === 'function'
      ? (arg as (tx: unknown) => unknown)(prisma)
      : Promise.all(arg as unknown[]),
  );
  return prisma;
}

const storage = {
  put: jest.fn(),
  get: jest.fn(),
  delete: jest.fn(),
  signedUrl: jest.fn(),
  driver: 'local' as const,
};
const config = { get: jest.fn((_k: string, d: unknown) => d) };

function makeItems(prisma: any) {
  const priceLists = new PriceListsService(prisma);
  return new ItemsService(prisma, priceLists, config as any, storage);
}

const existingItem = (over: Record<string, unknown> = {}) => ({
  id: 'item-1',
  companyId: CID,
  itemCode: 'A001',
  name: 'Widget',
  isInventoryItem: true,
  isSalesItem: true,
  isPurchaseItem: true,
  manageBy: 'NONE',
  valuationMethod: 'MOVING_AVERAGE',
  minStock: D(0),
  maxStock: D(0),
  defaultWarehouseId: 'wh-1',
  status: 'ACTIVE',
  ...over,
});

describe('ItemsService rules', () => {
  it('refuses an item with none of the inventory, sales and purchasing flags', async () => {
    const prisma = makePrisma();
    const svc = makeItems(prisma);
    await expect(
      svc.create(CID, {
        itemCode: 'X1',
        name: 'X',
        isInventoryItem: false,
        isSalesItem: false,
        isPurchaseItem: false,
      } as any),
    ).rejects.toThrow(
      'Select at least one of Inventory Item, Sales Item and Purchasing Item.',
    );
    expect(prisma.product.create).not.toHaveBeenCalled();
  });

  it('refuses a minimum stock above the maximum', async () => {
    const prisma = makePrisma();
    const svc = makeItems(prisma);
    await expect(
      svc.create(CID, {
        itemCode: 'X1',
        name: 'X',
        minStock: 10,
        maxStock: 5,
      } as any),
    ).rejects.toThrow(
      'Minimum inventory cannot be greater than the maximum inventory.',
    );
  });

  it('refuses a default warehouse that is not one of the item warehouses', async () => {
    const prisma = makePrisma();
    prisma.warehouse.count.mockResolvedValue(1);
    const svc = makeItems(prisma);
    await expect(
      svc.create(CID, {
        itemCode: 'X1',
        name: 'X',
        defaultWarehouseId: 'wh-2',
        warehouses: [{ warehouseId: 'wh-1' }],
      } as any),
    ).rejects.toThrow(
      "The default warehouse must be one of the item's warehouses.",
    );
  });

  it('refuses a reference from another company', async () => {
    const prisma = makePrisma();
    prisma.itemGroup.count.mockResolvedValue(0);
    const svc = makeItems(prisma);
    await expect(
      svc.create(CID, {
        itemCode: 'X1',
        name: 'X',
        itemGroupId: 'foreign-group',
      } as any),
    ).rejects.toThrow(
      'Item group foreign-group does not exist in this company.',
    );
  });

  it('turns a duplicate Item No. into a 409', async () => {
    const prisma = makePrisma();
    prisma.product.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', {
        code: 'P2002',
        clientVersion: 'x',
        meta: { target: ['companyId', 'itemCode'] },
      }),
    );
    const svc = makeItems(prisma);
    const err = await svc
      .create(CID, { itemCode: 'A001', name: 'X', warehouses: [] } as any)
      .catch((e) => e);
    expect(err).toBeInstanceOf(ConflictException);
    expect(err.message).toBe('Item No. A001 already exists.');
  });

  it('will not clear the inventory flag while the item has stock', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(existingItem());
    prisma.itemWarehouse.aggregate.mockResolvedValue({
      _sum: { onHand: D(5), committed: D(0), ordered: D(0) },
    });
    const svc = makeItems(prisma);
    await expect(
      svc.update(CID, 'item-1', { isInventoryItem: false } as any),
    ).rejects.toThrow(
      'Inventory Item cannot be cleared: the item has 5 in stock.',
    );
  });

  it('locks the valuation method and Manage Item By once the item has transactions', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(existingItem());
    prisma.inventoryTransaction.count.mockResolvedValue(2);
    const svc = makeItems(prisma);
    await expect(
      svc.update(CID, 'item-1', { valuationMethod: 'FIFO' } as any),
    ).rejects.toThrow(
      /Valuation Method cannot be changed after the item has transactions/,
    );
    await expect(
      svc.update(CID, 'item-1', { manageBy: 'SERIAL' } as any),
    ).rejects.toThrow(
      'Manage Item By cannot be changed after the item has transactions.',
    );
  });

  it('allows the valuation method to change before any transaction', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(existingItem());
    prisma.itemWarehouse.findMany.mockResolvedValue([{ warehouseId: 'wh-1' }]);
    const svc = makeItems(prisma);
    jest.spyOn(svc, 'get').mockResolvedValue({} as any);
    await svc.update(CID, 'item-1', { valuationMethod: 'FIFO' } as any);
    expect(prisma.product.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ valuationMethod: 'FIFO' }),
      }),
    );
  });

  it('refuses to delete an item with document lines and says to deactivate', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(existingItem());
    prisma.orderItem.count.mockResolvedValue(1);
    const svc = makeItems(prisma);
    const err = await svc.remove(CID, 'item-1').catch((e) => e);
    expect(err).toBeInstanceOf(ConflictException);
    expect(err.message).toMatch(/Set its status to Inactive instead/);
    expect(prisma.product.delete).not.toHaveBeenCalled();
  });

  it('refuses to remove a warehouse row that holds stock', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(
      existingItem({ defaultWarehouseId: 'wh-1' }),
    );
    prisma.warehouse.count.mockResolvedValue(1);
    prisma.itemWarehouse.findMany.mockResolvedValue([
      {
        id: 'iw-1',
        warehouseId: 'wh-1',
        onHand: D(0),
        committed: D(0),
        ordered: D(0),
        warehouse: { code: '01' },
      },
      {
        id: 'iw-2',
        warehouseId: 'wh-2',
        onHand: D(3),
        committed: D(0),
        ordered: D(0),
        warehouse: { code: '02' },
      },
    ]);
    const svc = makeItems(prisma);
    await expect(
      svc.saveWarehouses(CID, 'item-1', [{ warehouseId: 'wh-1' }]),
    ).rejects.toThrow(
      'Warehouse 02 cannot be removed from the item: it holds stock or open quantities.',
    );
  });

  it('refuses to drop the default warehouse from the item', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(
      existingItem({ defaultWarehouseId: 'wh-1' }),
    );
    prisma.warehouse.count.mockResolvedValue(1);
    const svc = makeItems(prisma);
    await expect(
      svc.saveWarehouses(CID, 'item-1', [{ warehouseId: 'wh-2' }]),
    ).rejects.toThrow(
      'The default warehouse cannot be removed. Set another warehouse as the default first.',
    );
  });

  it('only sets a default warehouse that is already on the item', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(existingItem());
    prisma.itemWarehouse.findFirst.mockResolvedValue(null);
    const svc = makeItems(prisma);
    await expect(
      svc.setDefaultWarehouse(CID, 'item-1', 'wh-9'),
    ).rejects.toThrow(
      'Add the warehouse to the item before making it the default.',
    );
  });

  it('refuses a bar code that another item already uses', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(existingItem());
    prisma.itemBarcode.findMany.mockResolvedValueOnce([
      { barcode: '123', itemId: 'item-2', item: { itemCode: 'B002' } },
    ]);
    const svc = makeItems(prisma);
    await expect(
      svc.saveBarcodes(CID, 'item-1', [{ barcode: '123' }]),
    ).rejects.toThrow('Bar code 123 is already used by item B002.');
  });

  it('navigates to the next item by Item No.', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst
      .mockResolvedValueOnce(existingItem({ itemCode: 'A001' }))
      .mockResolvedValueOnce({ id: 'item-2' });
    const svc = makeItems(prisma);
    const get = jest
      .spyOn(svc, 'get')
      .mockResolvedValue({ id: 'item-2' } as any);
    await svc.navigate(CID, 'item-1', 'next');
    expect(prisma.product.findFirst).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ itemCode: { gt: 'A001' } }),
        orderBy: { itemCode: 'asc' },
      }),
    );
    expect(get).toHaveBeenCalledWith(CID, 'item-2');
  });
});

describe('Setup delete guards', () => {
  it('refuses to delete an item group that items use', async () => {
    const prisma = makePrisma();
    prisma.itemGroup.findFirst.mockResolvedValue({ id: 'g1', code: 'RAW' });
    prisma.product.count.mockResolvedValue(3);
    const svc = new ItemGroupsService(prisma);
    const err = await svc.remove(CID, 'g1').catch((e) => e);
    expect(err).toBeInstanceOf(ConflictException);
    expect(err.message).toBe(
      'Item group RAW cannot be deleted: it is assigned to 3 items. Deactivate it instead.',
    );
  });

  it('refuses to delete a warehouse that holds stock', async () => {
    const prisma = makePrisma();
    prisma.warehouse.findFirst.mockResolvedValue({ id: 'w1', code: '01' });
    prisma.itemWarehouse.count.mockResolvedValueOnce(1);
    const svc = new WarehousesService(prisma);
    await expect(svc.remove(CID, 'w1')).rejects.toThrow(
      'Warehouse 01 cannot be deleted: it holds stock for 1 item. Deactivate it instead.',
    );
  });

  it('refuses to delete a unit of measure used in a group', async () => {
    const prisma = makePrisma();
    prisma.unitOfMeasure.findFirst.mockResolvedValue({ id: 'u1', code: 'BOX' });
    prisma.uomGroupLine.count.mockResolvedValue(1);
    const svc = new UomsService(prisma);
    await expect(svc.remove(CID, 'u1')).rejects.toThrow(
      'Unit of measure BOX cannot be deleted: it is used in 1 unit of measure group. Deactivate it instead.',
    );
  });

  it('deletes an unused item group', async () => {
    const prisma = makePrisma();
    prisma.itemGroup.findFirst.mockResolvedValue({ id: 'g1', code: 'RAW' });
    const svc = new ItemGroupsService(prisma);
    await svc.remove(CID, 'g1');
    expect(prisma.itemGroup.delete).toHaveBeenCalledWith({
      where: { id: 'g1' },
    });
  });

  it('filters the list by ?active=true', async () => {
    const prisma = makePrisma();
    const svc = new ItemGroupsService(prisma);
    await svc.findAll(CID, { active: 'true' });
    expect(prisma.itemGroup.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { companyId: CID, isActive: true } }),
    );
  });
});

describe('Price lists', () => {
  it('derives a price from the base list times the factor unless it is manual', async () => {
    const prisma = makePrisma();
    prisma.priceList.findMany.mockResolvedValue([
      {
        id: 'pl1',
        code: '01',
        basePriceListId: null,
        factor: D(1),
        roundingMethod: 'NONE',
        currencyId: null,
      },
      {
        id: 'pl2',
        code: '02',
        basePriceListId: 'pl1',
        factor: D(1.15),
        roundingMethod: 'TWO_DECIMALS',
        currencyId: null,
      },
    ]);
    prisma.priceListItem.findMany.mockResolvedValue([
      {
        priceListId: 'pl1',
        itemId: 'a',
        price: D(100),
        isManual: true,
        currencyId: null,
      },
      {
        priceListId: 'pl1',
        itemId: 'b',
        price: D(10),
        isManual: true,
        currencyId: null,
      },
      {
        priceListId: 'pl2',
        itemId: 'b',
        price: D(99),
        isManual: true,
        currencyId: null,
      },
    ]);
    const svc = new PriceListsService(prisma);
    const prices = await svc.effectivePrices(CID, ['a', 'b']);
    expect(prices.get('pl2')!.get('a')!.price!.toString()).toBe('115');
    expect(prices.get('pl2')!.get('a')!.derived).toBe(true);
    expect(prices.get('pl2')!.get('b')!.price!.toString()).toBe('99');
    expect(prices.get('pl2')!.get('b')!.isManual).toBe(true);
  });

  it('rounds by the list rounding method', () => {
    expect(roundPrice(D('12.345'), 'TWO_DECIMALS').toString()).toBe('12.35');
    expect(roundPrice(D('12.5'), 'INTEGER').toString()).toBe('13');
    expect(roundPrice(D('12.345'), 'NONE').toString()).toBe('12.345');
  });

  it('refuses a base list that would loop', async () => {
    const prisma = makePrisma();
    prisma.priceList.findFirst
      .mockResolvedValueOnce({ id: 'pl1', code: '01' })
      .mockResolvedValueOnce({ basePriceListId: 'pl1' });
    prisma.priceList.count.mockResolvedValue(1);
    const svc = new PriceListsService(prisma);
    await expect(
      svc.update(CID, 'pl1', { basePriceListId: 'pl2' }),
    ).rejects.toThrow(
      'That base price list would create a loop of base lists.',
    );
  });
});

describe('Item management', () => {
  it('will not change the valuation method of an item with stock and explains why', async () => {
    const prisma = makePrisma();
    prisma.product.findMany.mockResolvedValue([
      { id: 'item-1', itemCode: 'A001' },
    ]);
    prisma.itemWarehouse.groupBy.mockResolvedValue([
      { itemId: 'item-1', _sum: { onHand: D(4) } },
    ]);
    const svc = new ItemManagementService(prisma);
    const err = await svc
      .changeValuation(CID, ['item-1'], 'FIFO' as any)
      .catch((e) => e);
    expect(err).toBeInstanceOf(BadRequestException);
    expect(err.message).toMatch(/only when the item's stock is 0/);
    expect(err.message).toMatch(/Inventory Revaluation/);
    expect(prisma.product.updateMany).not.toHaveBeenCalled();
  });

  it('refuses an item as its own alternative', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue({
      id: 'item-1',
      itemCode: 'A001',
      name: 'W',
    });
    const svc = new ItemManagementService(prisma);
    await expect(
      svc.saveAlternatives(CID, 'item-1', [{ altItemId: 'item-1' }]),
    ).rejects.toThrow('An item cannot be an alternative to itself.');
  });

  it('previews a global update without writing, and plans add / replace / skip', async () => {
    const prisma = makePrisma();
    prisma.businessPartner.findFirst.mockResolvedValue({
      id: 'src',
      cardCode: 'V001',
    });
    prisma.bpCatalogNumber.findMany
      .mockResolvedValueOnce([
        {
          bpId: 'src',
          itemId: 'i1',
          catalogNo: 'CAT-1',
          item: {
            itemCode: 'A1',
            name: 'A',
            itemGroupId: null,
            properties: [],
            preferredVendorId: null,
            description: null,
          },
        },
      ])
      .mockResolvedValueOnce([{ bpId: 't2', itemId: 'i1', catalogNo: 'OLD' }]);
    prisma.businessPartner.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          id: 't1',
          cardCode: 'C001',
          cardName: 'One',
          cardType: 'CUSTOMER',
          groupId: null,
          properties: null,
        },
        {
          id: 't2',
          cardCode: 'C002',
          cardName: 'Two',
          cardType: 'CUSTOMER',
          groupId: null,
          properties: null,
        },
      ]);
    const svc = new ItemManagementService(prisma);
    const res = await svc.globalUpdate(CID, {
      mode: 'preview',
      sourceBpId: 'src',
      replace: 'none',
    } as any);
    expect(res.changes.map((c) => [c.bpCode, c.action])).toEqual([
      ['C001', 'add'],
      ['C002', 'skip'],
    ]);
    expect(prisma.bpCatalogNumber.create).not.toHaveBeenCalled();
  });
});

describe('Stock view', () => {
  it('lists low stock by warehouse and by item', async () => {
    const prisma = makePrisma();
    prisma.itemWarehouse.findMany.mockResolvedValue([
      {
        id: 'iw1',
        itemId: 'i1',
        warehouseId: 'w1',
        onHand: D(1),
        committed: D(0),
        ordered: D(0),
        avgCost: D(0),
        minStock: D(5),
        maxStock: D(0),
        requiredStock: D(0),
        isLocked: false,
        item: { itemCode: 'A1', name: 'A' },
        warehouse: { code: '01', name: 'General' },
      },
      {
        id: 'iw2',
        itemId: 'i2',
        warehouseId: 'w1',
        onHand: D(9),
        committed: D(0),
        ordered: D(0),
        avgCost: D(0),
        minStock: D(5),
        maxStock: D(0),
        requiredStock: D(0),
        isLocked: false,
        item: { itemCode: 'A2', name: 'B' },
        warehouse: { code: '01', name: 'General' },
      },
    ]);
    prisma.product.findMany.mockResolvedValue([
      { id: 'i3', itemCode: 'A3', name: 'C', minStock: D(10) },
    ]);
    prisma.itemWarehouse.groupBy.mockResolvedValue([
      { itemId: 'i3', _sum: { onHand: D(2) } },
    ]);
    const svc = new InventoryService(prisma);
    const rows = await svc.findLowStock(CID);
    expect(rows.map((r) => [r.level, r.itemCode])).toEqual([
      ['ITEM', 'A3'],
      ['WAREHOUSE', 'A1'],
    ]);
  });
});

const inactiveWhen =
  (isInactive: (id: string) => boolean) =>
  ({ where }: { where: Record<string, unknown> }) =>
    Promise.resolve(where.isActive && isInactive(where.id as string) ? 0 : 1);

describe('Fixed property definitions', () => {
  const seeded = (prisma: any, model: string) => {
    prisma[model].count.mockResolvedValue(64);
    prisma[model].findFirst.mockResolvedValue({
      id: 'p5',
      companyId: CID,
      number: 5,
      name: 'Items Property 5',
    });
  };

  it('refuses to add or delete an item or business partner property', async () => {
    for (const [Svc, model] of [
      [ItemPropertiesService, 'itemPropertyDefinition'],
      [BpPropertiesService, 'bpPropertyDefinition'],
    ] as const) {
      const prisma = makePrisma();
      seeded(prisma, model);
      const svc = new Svc(prisma);
      const created = await svc.create().catch((e: unknown) => e);
      expect(created).toBeInstanceOf(BadRequestException);
      expect((created as Error).message).toBe(
        'Properties are fixed at 64. Rename or deactivate them instead.',
      );
      await expect(svc.remove()).rejects.toThrow(
        'Properties are fixed at 64. Rename or deactivate them instead.',
      );
      expect(prisma[model].create).not.toHaveBeenCalled();
      expect(prisma[model].delete).not.toHaveBeenCalled();
    }
  });

  it('refuses to change a property number but allows a rename', async () => {
    const prisma = makePrisma();
    seeded(prisma, 'itemPropertyDefinition');
    const svc = new ItemPropertiesService(prisma);
    await expect(
      svc.update(CID, 'p5', { number: 9, name: 'Colour' }),
    ).rejects.toThrow('A property number cannot be changed.');
    expect(prisma.itemPropertyDefinition.update).not.toHaveBeenCalled();
    await svc.update(CID, 'p5', { number: 5, name: 'Colour', isActive: false });
    expect(prisma.itemPropertyDefinition.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'p5' },
        data: { name: 'Colour', isActive: false },
      }),
    );
  });
});

describe('Inactive and title references', () => {
  it('refuses an inactive account and a title account', async () => {
    const prisma = makePrisma();
    prisma.account.count.mockImplementation(inactiveWhen(() => true));
    await expect(
      assertAccounts(prisma, CID, { cogsAccountId: 'acc-1' }),
    ).rejects.toThrow(
      'Cost of goods sold account acc-1 is inactive and cannot be selected.',
    );
    prisma.account.count.mockImplementation(
      ({ where }: { where: Record<string, unknown> }) =>
        Promise.resolve(where.isTitle === false ? 0 : 1),
    );
    await expect(
      assertAccounts(prisma, CID, { inventoryAccountId: 'acc-2' }),
    ).rejects.toThrow(
      'Inventory account acc-2 is a title account. Choose a posting account.',
    );
  });

  it('keeps an account that is already saved even if it is now inactive', async () => {
    const prisma = makePrisma();
    prisma.account.count.mockImplementation(inactiveWhen(() => true));
    await expect(
      assertAccounts(
        prisma,
        CID,
        { cogsAccountId: 'acc-1' },
        { cogsAccountId: 'acc-1' },
      ),
    ).resolves.toBeUndefined();
  });

  it('refuses a new item in an inactive item group', async () => {
    const prisma = makePrisma();
    prisma.itemGroup.count.mockImplementation(inactiveWhen(() => true));
    const svc = makeItems(prisma);
    await expect(
      svc.create(CID, {
        itemCode: 'X1',
        name: 'X',
        itemGroupId: 'g-old',
        warehouses: [],
      } as any),
    ).rejects.toThrow('Item group g-old is inactive and cannot be selected.');
    expect(prisma.product.create).not.toHaveBeenCalled();
  });

  it('still saves an old item whose saved group, UoM, manufacturer and warehouse are now inactive', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(
      existingItem({
        itemGroupId: 'g-old',
        inventoryUomId: 'u-old',
        manufacturerId: 'm-old',
        cogsAccountId: 'acc-old',
      }),
    );
    for (const m of [
      'itemGroup',
      'unitOfMeasure',
      'manufacturer',
      'warehouse',
      'account',
    ])
      prisma[m].count.mockImplementation(inactiveWhen(() => true));
    prisma.itemWarehouse.findMany.mockResolvedValue([
      { warehouseId: 'wh-1', inventoryAccountId: null },
    ]);
    const svc = makeItems(prisma);
    jest.spyOn(svc, 'get').mockResolvedValue({} as any);
    await svc.update(CID, 'item-1', {
      name: 'Widget 2',
      itemGroupId: 'g-old',
      inventoryUomId: 'u-old',
      manufacturerId: 'm-old',
      cogsAccountId: 'acc-old',
      warehouses: [{ warehouseId: 'wh-1' }],
    });
    expect(prisma.product.update).toHaveBeenCalled();
  });

  it('refuses a changed manufacturer, UoM or shipping type that is inactive', async () => {
    for (const [model, field, label] of [
      ['manufacturer', 'manufacturerId', 'Manufacturer'],
      ['unitOfMeasure', 'salesUomId', 'Sales UoM'],
      ['shippingType', 'shippingTypeId', 'Shipping type'],
      ['customsGroup', 'customsGroupId', 'Customs group'],
    ]) {
      const prisma = makePrisma();
      prisma.product.findFirst.mockResolvedValue(
        existingItem({ [field]: 'old' }),
      );
      prisma[model].count.mockImplementation(
        inactiveWhen((id) => id === 'new'),
      );
      const svc = makeItems(prisma);
      await expect(
        svc.update(CID, 'item-1', { [field]: 'new' } as any),
      ).rejects.toThrow(`${label} new is inactive and cannot be selected.`);
      expect(prisma.product.update).not.toHaveBeenCalled();
    }
  });

  it('refuses to add an inactive warehouse row to an item', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(existingItem());
    prisma.itemWarehouse.findMany.mockResolvedValue([{ warehouseId: 'wh-1' }]);
    prisma.warehouse.count.mockImplementation(
      inactiveWhen((id) => id === 'wh-2'),
    );
    const svc = makeItems(prisma);
    await expect(
      svc.saveWarehouses(CID, 'item-1', [
        { warehouseId: 'wh-1' },
        { warehouseId: 'wh-2' },
      ]),
    ).rejects.toThrow('Warehouse wh-2 is inactive and cannot be selected.');
  });

  it('refuses an inactive account on an item group', async () => {
    const prisma = makePrisma();
    prisma.account.count.mockImplementation(inactiveWhen(() => true));
    const svc = new ItemGroupsService(prisma);
    await expect(
      svc.create(CID, { code: 'RAW', name: 'Raw', inventoryAccountId: 'a1' }),
    ).rejects.toThrow(
      'Inventory account a1 is inactive and cannot be selected.',
    );
    expect(prisma.itemGroup.create).not.toHaveBeenCalled();
  });
});

describe('Default warehouse', () => {
  it('refuses to deactivate the default warehouse', async () => {
    const prisma = makePrisma();
    prisma.warehouse.findFirst.mockResolvedValue({
      id: 'w1',
      code: '01',
      isDefault: true,
      isActive: true,
    });
    const svc = new WarehousesService(prisma);
    const err = await svc
      .update(CID, 'w1', { isActive: false })
      .catch((e) => e);
    expect(err).toBeInstanceOf(BadRequestException);
    expect(err.message).toBe('Set another default warehouse first.');
    await expect(
      svc.create(CID, {
        code: '02',
        name: 'B',
        isDefault: true,
        isActive: false,
      }),
    ).rejects.toThrow('Set another default warehouse first.');
    expect(prisma.warehouse.update).not.toHaveBeenCalled();
    expect(prisma.warehouse.create).not.toHaveBeenCalled();
  });

  it('deactivates a warehouse that is not the default', async () => {
    const prisma = makePrisma();
    prisma.warehouse.findFirst.mockResolvedValue({
      id: 'w2',
      isDefault: false,
      isActive: true,
    });
    const svc = new WarehousesService(prisma);
    await svc.update(CID, 'w2', { isActive: false });
    expect(prisma.warehouse.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { isActive: false } }),
    );
  });

  it('saves the warehouse and clears the old default in one transaction', async () => {
    const prisma = makePrisma();
    prisma.warehouse.findFirst.mockResolvedValue({
      id: 'w2',
      isDefault: false,
    });
    prisma.warehouse.update.mockResolvedValue({ id: 'w2', isDefault: true });
    const svc = new WarehousesService(prisma);
    await svc.update(CID, 'w2', { isDefault: true });
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.warehouse.updateMany).toHaveBeenCalledWith({
      where: { companyId: CID, isDefault: true, NOT: { id: 'w2' } },
      data: { isDefault: false },
    });
    prisma.warehouse.create.mockResolvedValue({ id: 'w3' });
    await svc.create(CID, { code: '03', name: 'C', isDefault: true });
    expect(prisma.$transaction).toHaveBeenCalledTimes(2);
    expect(prisma.warehouse.updateMany).toHaveBeenLastCalledWith({
      where: { companyId: CID, isDefault: true, NOT: { id: 'w3' } },
      data: { isDefault: false },
    });
  });
});

describe('Item input guards', () => {
  it('returns a 400 when the description or item type is sent as null', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(existingItem());
    const svc = makeItems(prisma);
    const err = await svc
      .update(CID, 'item-1', { name: null } as any)
      .catch((e) => e);
    expect(err).toBeInstanceOf(BadRequestException);
    expect(err.message).toBe('Description is required');
    await expect(
      svc.update(CID, 'item-1', { itemType: null } as any),
    ).rejects.toThrow('Item Type is required');
    expect(prisma.product.update).not.toHaveBeenCalled();
  });

  it('clamps the lookup page size between 1 and 200', async () => {
    const prisma = makePrisma();
    prisma.priceList.findFirst.mockResolvedValue({ id: 'pl-1' });
    const svc = makeItems(prisma);
    jest
      .spyOn((svc as any).priceLists, 'effectivePrices')
      .mockResolvedValue(new Map());
    for (const [take, expected] of [
      ['-5', 1],
      ['0', 50],
      ['5000', 200],
      ['abc', 50],
      ['20', 20],
    ] as const) {
      await svc.lookup(CID, { take, priceListId: 'pl-1' });
      expect(prisma.product.findMany).toHaveBeenLastCalledWith(
        expect.objectContaining({ take: expected }),
      );
    }
  });
});

describe('Bar code order', () => {
  it('saves bar codes in list order so the first one stays the header code', async () => {
    const prisma = makePrisma();
    prisma.product.findFirst.mockResolvedValue(existingItem());
    const svc = makeItems(prisma);
    await svc.saveBarcodes(CID, 'item-1', [
      { barcode: 'NEW-1' },
      { barcode: 'OLD-2', uomId: null },
    ]);
    const data = prisma.itemBarcode.createMany.mock.calls[0][0].data;
    expect(data.map((r: { barcode: string }) => r.barcode)).toEqual([
      'NEW-1',
      'OLD-2',
    ]);
    expect(data[0].createdAt.getTime()).toBeLessThan(
      data[1].createdAt.getTime(),
    );
  });
});
