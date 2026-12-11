import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInventoryTransactionDto } from './dto/inventory-transaction.dto';
import { InventoryTransactionType, Prisma } from '@prisma/client';

const D = (v: unknown) => new Prisma.Decimal((v as number | string) ?? 0);

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async getStock(companyId: string, productId: string) {
    return this.prisma.inventoryItem.upsert({
      where: { productId },
      create: { companyId, productId, quantity: 0, averageCost: 0 },
      update: {},
    });
  }

  private requireCompany(companyId: string | null | undefined): string {
    if (!companyId) {
      throw new ForbiddenException(
        'This endpoint is company-scoped; choose the company you are administering first.',
      );
    }
    return companyId;
  }

  private stockRow(r: {
    id: string;
    itemId: string;
    warehouseId: string;
    onHand: Prisma.Decimal;
    committed: Prisma.Decimal;
    ordered: Prisma.Decimal;
    avgCost: Prisma.Decimal;
    minStock: Prisma.Decimal;
    maxStock: Prisma.Decimal;
    requiredStock: Prisma.Decimal;
    isLocked: boolean;
    item: { itemCode: string | null; name: string };
    warehouse: { code: string; name: string };
  }) {
    return {
      id: r.id,
      itemId: r.itemId,
      itemCode: r.item.itemCode,
      itemName: r.item.name,
      warehouseId: r.warehouseId,
      warehouseCode: r.warehouse.code,
      warehouseName: r.warehouse.name,
      onHand: r.onHand,
      committed: r.committed,
      ordered: r.ordered,
      available: r.onHand.sub(r.committed).add(r.ordered),
      avgCost: r.avgCost,
      minStock: r.minStock,
      maxStock: r.maxStock,
      requiredStock: r.requiredStock,
      isLocked: r.isLocked,
    };
  }

  private readonly stockInclude = {
    item: { select: { itemCode: true, name: true } },
    warehouse: { select: { code: true, name: true } },
  } as const;

  async findAll(
    companyId: string,
    query: { itemId?: string; warehouseId?: string } = {},
  ) {
    const cid = this.requireCompany(companyId);
    const rows = await this.prisma.itemWarehouse.findMany({
      where: {
        companyId: cid,
        ...(query.itemId ? { itemId: query.itemId } : {}),
        ...(query.warehouseId ? { warehouseId: query.warehouseId } : {}),
      },
      include: this.stockInclude,
      orderBy: [{ item: { itemCode: 'asc' } }, { warehouse: { code: 'asc' } }],
    });
    return rows.map((r) => this.stockRow(r));
  }

  async findLowStock(companyId: string) {
    const cid = this.requireCompany(companyId);
    const rows = await this.prisma.itemWarehouse.findMany({
      where: { companyId: cid, minStock: { gt: 0 } },
      include: this.stockInclude,
      orderBy: [{ item: { itemCode: 'asc' } }, { warehouse: { code: 'asc' } }],
    });
    const warehouseLevel = rows
      .filter((r) => r.onHand.lt(r.minStock))
      .map((r) => ({ level: 'WAREHOUSE' as const, ...this.stockRow(r) }));
    const items = await this.prisma.product.findMany({
      where: { companyId: cid, minStock: { gt: 0 } },
      select: { id: true, itemCode: true, name: true, minStock: true },
    });
    const totals = await this.prisma.itemWarehouse.groupBy({
      by: ['itemId'],
      where: { companyId: cid, itemId: { in: items.map((i) => i.id) } },
      _sum: { onHand: true },
    });
    const onHand = new Map(
      totals.map((t) => [t.itemId, t._sum.onHand ?? D(0)]),
    );
    const itemLevel = items
      .filter((i) => (onHand.get(i.id) ?? D(0)).lt(i.minStock))
      .map((i) => ({
        level: 'ITEM' as const,
        itemId: i.id,
        itemCode: i.itemCode,
        itemName: i.name,
        onHand: onHand.get(i.id) ?? D(0),
        minStock: i.minStock,
      }));
    return [...itemLevel, ...warehouseLevel];
  }

  async findOne(companyId: string, id: string) {
    const cid = this.requireCompany(companyId);
    const row = await this.prisma.itemWarehouse.findFirst({
      where: { id, companyId: cid },
      include: this.stockInclude,
    });
    if (!row) throw new NotFoundException(`Stock row ${id} not found`);
    return this.stockRow(row);
  }

  async create(_companyId: string, _dto: unknown): Promise<never> {
    throw new BadRequestException(
      'Stock cannot be created directly. Add the warehouse to the item in Item Master Data.',
    );
  }

  async update(_companyId: string, _id: string, _dto: unknown): Promise<never> {
    throw new BadRequestException(
      'Stock quantities change only through inventory transactions. Edit warehouse settings in Item Master Data.',
    );
  }

  async remove(_companyId: string, _id: string): Promise<never> {
    throw new BadRequestException(
      'Stock rows cannot be deleted directly. Remove the warehouse from the item in Item Master Data.',
    );
  }

  async recordTransaction(
    companyId: string,
    dto: CreateInventoryTransactionDto,
    txClient?: Prisma.TransactionClient,
  ) {
    const exec = async (tx: Prisma.TransactionClient) => {
      // Prevent duplicates if source is provided
      if (dto.sourceDocType && dto.sourceDocId) {
        const existing = await tx.inventoryTransaction.findFirst({
          where: {
            companyId,
            sourceDocType: dto.sourceDocType,
            sourceDocId: dto.sourceDocId,
            type: dto.type,
          },
        });
        if (existing) {
          throw new ConflictException(
            `Inventory transaction for ${dto.sourceDocType} ${dto.sourceDocId} already exists.`,
          );
        }
      }

      // We must lock the inventory item to prevent concurrent moving average corruption
      // Since prisma doesn't have a direct raw SELECT FOR UPDATE for nested relations easily,
      // we do a direct query or rely on unique constraints, but in PostgreSQL Prisma handles
      // sequential execution well if we rely on it inside the same tx. We can do a dummy update to lock.
      const item = await tx.inventoryItem.upsert({
        where: { productId: dto.productId },
        create: {
          companyId,
          productId: dto.productId,
          quantity: 0,
          averageCost: 0,
        },
        update: { lastUpdated: new Date() }, // Locks the row for this transaction
      });

      let newQuantity = item.quantity;
      let newAverageCost = item.averageCost;
      let transactionUnitCost = D(0);

      const qty = dto.quantity;
      if (qty <= 0)
        throw new BadRequestException('Quantity must be greater than zero');

      if (dto.type === 'RECEIPT' || dto.type === 'ADJUSTMENT_IN') {
        if (dto.unitCost === undefined) {
          throw new BadRequestException(`unitCost is required for ${dto.type}`);
        }
        transactionUnitCost = D(dto.unitCost);
        const currentTotalValue = D(item.quantity).mul(item.averageCost);
        const incomingValue = D(qty).mul(transactionUnitCost);

        newQuantity = item.quantity + qty;
        newAverageCost = currentTotalValue.add(incomingValue).div(newQuantity);
      } else if (dto.type === 'ISSUE' || dto.type === 'ADJUSTMENT_OUT') {
        if (item.quantity < qty) {
          throw new BadRequestException(
            `Insufficient stock. Available: ${item.quantity}, Requested: ${qty}`,
          );
        }
        // Issues always use the current moving average cost
        transactionUnitCost = item.averageCost;
        newQuantity = item.quantity - qty;
        // averageCost remains the same
      }

      const totalCost = transactionUnitCost.mul(qty);

      // Create ledger entry
      const transaction = await tx.inventoryTransaction.create({
        data: {
          companyId,
          productId: dto.productId,
          type: dto.type,
          quantity: qty,
          unitCost: transactionUnitCost,
          totalCost: totalCost,
          sourceDocType: dto.sourceDocType,
          sourceDocId: dto.sourceDocId,
        },
      });

      // Update master stock
      await tx.inventoryItem.update({
        where: { id: item.id },
        data: {
          quantity: newQuantity,
          averageCost: newAverageCost,
        },
      });

      return transaction;
    };

    if (txClient) {
      return exec(txClient);
    } else {
      return this.prisma.$transaction(exec, {
        maxWait: 10000,
        timeout: 30000,
      });
    }
  }
}
