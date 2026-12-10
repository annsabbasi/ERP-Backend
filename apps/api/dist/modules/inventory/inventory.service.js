"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const db_1 = require("@erp/db");
const etag_1 = require("../../common/etag");
const problem_1 = require("../../common/problem");
const records_1 = require("../../common/records");
const database_service_1 = require("../database/database.service");
const stock_ledger_1 = require("./stock-ledger");
const COSTS = 'inventory.costs.view';
function search(q) {
    return q
        ? {
            OR: [
                { code: { contains: q.toUpperCase() } },
                { name: { contains: q, mode: 'insensitive' } },
            ],
        }
        : {};
}
let InventoryService = class InventoryService {
    db;
    records;
    ledger;
    constructor(db, records, ledger) {
        this.db = db;
        this.records = records;
        this.ledger = ledger;
    }
    // ───────────────────────────── units, categories, warehouses ─────────────────────────────
    async units(query) {
        const rows = await this.db.tx.unit.findMany({
            where: { AND: [{ archivedAt: query.archived ? { not: null } : null }, search(query.q)] },
            orderBy: [{ code: 'asc' }],
        });
        return { data: rows.map(toUnit) };
    }
    async saveUnit(id, ifMatch, input) {
        const row = await this.saveMaster('unit', id, ifMatch, input.code, {
            code: input.code,
            name: input.name,
            decimals: input.decimals,
        });
        return toUnit(row);
    }
    async categories(query) {
        const rows = await this.db.tx.itemCategory.findMany({
            where: { AND: [{ archivedAt: query.archived ? { not: null } : null }, search(query.q)] },
            orderBy: [{ code: 'asc' }],
        });
        return { data: await this.toCategories(rows) };
    }
    async saveCategory(id, ifMatch, input) {
        if (input.parent_id) {
            if (input.parent_id === id)
                throw (0, records_1.fieldInvalid)('parent_id', 'A category cannot be its own parent');
            await this.assertActive('itemCategory', 'parent_id', input.parent_id);
        }
        const row = await this.saveMaster('itemCategory', id, ifMatch, input.code, {
            code: input.code,
            name: input.name,
            parentId: input.parent_id,
        });
        return (await this.toCategories([row]))[0];
    }
    async warehouses(query) {
        const rows = await this.db.tx.warehouse.findMany({
            where: { AND: [{ archivedAt: query.archived ? { not: null } : null }, search(query.q)] },
            orderBy: [{ code: 'asc' }],
        });
        return { data: await this.toWarehouses(rows) };
    }
    async saveWarehouse(id, ifMatch, input) {
        if (input.branch_id) {
            const branch = await this.db.tx.branch.findFirst({
                where: { id: input.branch_id, archivedAt: null },
                select: { id: true },
            });
            if (!branch)
                throw (0, records_1.fieldInvalid)('branch_id', 'Choose an active branch');
        }
        const row = await this.saveMaster('warehouse', id, ifMatch, input.code, {
            code: input.code,
            name: input.name,
            type: input.type,
            branchId: input.branch_id,
        });
        return (await this.toWarehouses([row]))[0];
    }
    /** Archive (true) or restore (false) a unit, category or warehouse. */
    async archive(model, id, ifMatch, archived) {
        (0, records_1.assertId)(id);
        const delegate = this.delegate(model);
        const current = await delegate.findUnique({ where: { id } });
        if (!current)
            throw new problem_1.ProblemException('not_found');
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (archived === (current.archivedAt !== null)) {
            throw new problem_1.ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
        }
        await this.bump(model, id, current.version, { archivedAt: archived ? new Date() : null });
        await this.records.audit(`${model}.${archived ? 'archived' : 'restored'}`, model, id, null, null);
        return delegate.findUniqueOrThrow({ where: { id } });
    }
    async archived(model, id, ifMatch, archived) {
        const row = await this.archive(model, id, ifMatch, archived);
        switch (model) {
            case 'unit':
                return toUnit(row);
            case 'itemCategory':
                return (await this.toCategories([row]))[0];
            case 'warehouse':
                return (await this.toWarehouses([row]))[0];
        }
    }
    // ───────────────────────────── stock ─────────────────────────────
    /** Goods receipt (GR): on hand goes up, the average cost moves towards the receipt's cost. */
    async receive(input) {
        await this.ledger.assertWarehouse('warehouse_id', input.warehouse_id);
        const items = await this.ledger.items(input.lines.map((l) => l.item_id));
        const lines = this.ledger.resolve(input.lines, items);
        for (const l of lines) {
            await this.ledger.into(l.item_id, input.warehouse_id, l.base_quantity, l.unit_cost);
        }
        const document = await this.ledger.document({
            kind: 'receipt',
            status: 'posted',
            warehouseId: input.warehouse_id,
            reference: input.reference,
            note: input.note,
            value: valueOf(lines.map((l) => [l.base_quantity, l.unit_cost])),
        }, lines.map((l) => ({
            itemId: l.item_id,
            unitId: l.unit_id,
            factor: l.factor,
            quantity: l.quantity,
            baseQuantity: l.base_quantity,
            unitCost: l.unit_cost,
        })));
        await this.ledger.moves(document.id, lines.map((l) => ({
            kind: 'receipt',
            itemId: l.item_id,
            warehouseId: input.warehouse_id,
            quantity: l.base_quantity,
            unitCost: l.unit_cost,
            reference: input.reference,
            note: input.note,
        })));
        await this.records.audit('stock.received', 'stock_document', document.id, null, {
            number: document.number,
            warehouse_id: input.warehouse_id,
            lines: input.lines.length,
            reference: input.reference,
        });
        return {
            document_id: document.id,
            number: document.number,
            moves: await this.moves({}, document.id),
        };
    }
    /** Goods issue (GI) at the current average cost; refused when the warehouse holds less. */
    async issue(input) {
        await this.ledger.assertWarehouse('warehouse_id', input.warehouse_id);
        const items = await this.ledger.items(input.lines.map((l) => l.item_id));
        const lines = this.ledger.resolve(input.lines, items);
        const costs = [];
        for (const [i, l] of lines.entries()) {
            costs.push(await this.ledger.outOf(items.get(l.item_id), input.warehouse_id, l.base_quantity, `lines.${i}.quantity`));
        }
        const document = await this.ledger.document({
            kind: 'issue',
            status: 'posted',
            warehouseId: input.warehouse_id,
            reference: input.reference,
            note: input.note,
            value: valueOf(lines.map((l, i) => [l.base_quantity, costs[i]])),
        }, lines.map((l, i) => ({
            itemId: l.item_id,
            unitId: l.unit_id,
            factor: l.factor,
            quantity: l.quantity,
            baseQuantity: l.base_quantity,
            unitCost: costs[i],
        })));
        await this.ledger.moves(document.id, lines.map((l, i) => ({
            kind: 'issue',
            itemId: l.item_id,
            warehouseId: input.warehouse_id,
            quantity: l.base_quantity.negated(),
            unitCost: costs[i],
            reference: input.reference,
            note: input.note,
        })));
        await this.records.audit('stock.issued', 'stock_document', document.id, null, {
            number: document.number,
            warehouse_id: input.warehouse_id,
            lines: input.lines.length,
            reference: input.reference,
        });
        return {
            document_id: document.id,
            number: document.number,
            moves: await this.moves({}, document.id),
        };
    }
    async stock(query) {
        const rows = await this.db.tx.stockBalance.findMany({
            where: {
                ...(query.warehouse_id ? { warehouseId: query.warehouse_id } : {}),
                ...(query.item_id ? { itemId: query.item_id } : {}),
            },
            include: {
                item: { select: { id: true, code: true, name: true, reorderLevel: true, unit: true } },
                warehouse: { select: { id: true, code: true, name: true } },
            },
            orderBy: [{ item: { code: 'asc' } }, { warehouse: { code: 'asc' } }],
            take: 2000,
        });
        const costs = this.records.can(COSTS);
        return {
            data: rows.map((b) => ({
                item: { id: b.item.id, code: b.item.code, name: b.item.name },
                warehouse: b.warehouse,
                unit: { id: b.item.unit.id, code: b.item.unit.code, name: b.item.unit.name },
                quantity: (0, records_1.quantityText)(b.quantity),
                average_cost: costs ? (0, records_1.moneyText)(b.averageCost) : null,
                value: costs ? (0, records_1.moneyText)(b.quantity.times(b.averageCost)) : null,
                below_reorder_level: b.item.reorderLevel !== null && b.quantity.lt(b.item.reorderLevel),
            })),
        };
    }
    /** The stock ledger, newest first. */
    async moves(query, documentId) {
        const rows = await this.db.tx.stockMove.findMany({
            where: {
                ...(documentId ? { documentId } : {}),
                ...(query.warehouse_id ? { warehouseId: query.warehouse_id } : {}),
                ...(query.item_id ? { itemId: query.item_id } : {}),
            },
            include: {
                item: { select: { id: true, code: true, name: true } },
                warehouse: { select: { id: true, code: true, name: true } },
                document: { select: { number: true } },
            },
            orderBy: [{ movedAt: 'desc' }, { id: 'desc' }],
            take: 500,
        });
        const costs = this.records.can(COSTS);
        const names = await this.records.memberNames(rows.map((r) => r.createdBy));
        return rows.map((m) => ({
            id: m.id,
            document_id: m.documentId,
            document_number: m.document.number,
            moved_at: m.movedAt.toISOString(),
            kind: m.kind,
            item: m.item,
            warehouse: m.warehouse,
            quantity: (0, records_1.quantityText)(m.quantity),
            unit_cost: costs ? (0, records_1.moneyText)(m.unitCost) : null,
            reference: m.reference,
            note: m.note,
            by: (0, records_1.ref)(m.createdBy, names),
        }));
    }
    // ───────────────────────────── helpers ─────────────────────────────
    delegate(model) {
        return this.db.tx[model];
    }
    /** Create (id null) or update a master record with a unique code, If-Match and audit. */
    async saveMaster(model, id, ifMatch, code, data) {
        const delegate = this.delegate(model);
        const { tenantId, membershipId } = this.records.access();
        const taken = await delegate.findFirst({
            where: { code, ...(id ? { id: { not: id } } : {}) },
            select: { id: true },
        });
        if (taken)
            throw (0, records_1.fieldConflict)('code', 'This code is already used');
        if (!id) {
            const row = (await delegate.create({
                data: { ...data, tenantId, createdBy: membershipId, updatedBy: membershipId },
            }));
            await this.records.audit(`${model}.created`, model, row.id, null, data);
            return row;
        }
        (0, records_1.assertId)(id);
        const current = await delegate.findUnique({ where: { id } });
        if (!current)
            throw new problem_1.ProblemException('not_found');
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (current.archivedAt)
            throw new problem_1.ProblemException('conflict', 'Restore it first');
        await this.bump(model, id, current.version, { ...data, updatedBy: membershipId });
        await this.records.audit(`${model}.updated`, model, id, null, data);
        return delegate.findUniqueOrThrow({ where: { id } });
    }
    async bump(model, id, version, data) {
        const { count } = await this.delegate(model).updateMany({
            where: { id, version },
            data: { ...data, version: { increment: 1 } },
        });
        if (count !== 1) {
            throw new problem_1.ProblemException('precondition_failed', 'The record was changed by someone else; reload it');
        }
    }
    async assertActive(model, field, id) {
        const found = await this.delegate(model).findFirst({
            where: { id, archivedAt: null },
            select: { id: true },
        });
        if (!found)
            throw (0, records_1.fieldInvalid)(field, 'Choose an active record');
    }
    async toCategories(rows) {
        const parentIds = rows.flatMap((r) => (r.parentId ? [r.parentId] : []));
        const parents = parentIds.length
            ? await this.db.tx.itemCategory.findMany({
                where: { id: { in: parentIds } },
                select: { id: true, code: true, name: true },
            })
            : [];
        const byId = new Map(parents.map((p) => [p.id, p]));
        return rows.map((r) => ({
            id: r.id,
            code: r.code,
            name: r.name,
            parent: r.parentId ? (byId.get(r.parentId) ?? null) : null,
            archived_at: r.archivedAt?.toISOString() ?? null,
            version: r.version,
        }));
    }
    async toWarehouses(rows) {
        const branchIds = rows.flatMap((r) => (r.branchId ? [r.branchId] : []));
        const branches = branchIds.length
            ? await this.db.tx.branch.findMany({
                where: { id: { in: branchIds } },
                select: { id: true, code: true, name: true },
            })
            : [];
        const byId = new Map(branches.map((b) => [b.id, b]));
        return rows.map((r) => ({
            id: r.id,
            code: r.code,
            name: r.name,
            type: r.type,
            branch: r.branchId ? (byId.get(r.branchId) ?? null) : null,
            archived_at: r.archivedAt?.toISOString() ?? null,
            version: r.version,
        }));
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        records_1.Records,
        stock_ledger_1.StockLedger])
], InventoryService);
function toUnit(r) {
    return {
        id: r.id,
        code: r.code,
        name: r.name,
        decimals: r.decimals,
        archived_at: r.archivedAt?.toISOString() ?? null,
        version: r.version,
    };
}
/** Σ quantity × cost, the value of what moved. */
function valueOf(pairs) {
    return pairs
        .reduce((sum, [q, c]) => sum.plus(q.abs().times(c)), new db_1.Decimal(0))
        .toDecimalPlaces(4);
}
//# sourceMappingURL=inventory.service.js.map