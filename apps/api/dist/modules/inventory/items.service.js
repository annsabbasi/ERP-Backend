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
exports.ItemsService = void 0;
const common_1 = require("@nestjs/common");
const db_1 = require("@erp/db");
const etag_1 = require("../../common/etag");
const pagination_1 = require("../../common/pagination");
const problem_1 = require("../../common/problem");
const records_1 = require("../../common/records");
const database_service_1 = require("../database/database.service");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COSTS = 'inventory.costs.view';
const ZERO = new db_1.Decimal(0);
const refSelect = { id: true, code: true, name: true };
const nullableQty = (v) => (v === null ? null : (0, records_1.quantityText)(v));
let ItemsService = class ItemsService {
    db;
    records;
    constructor(db, records) {
        this.db = db;
        this.records = records;
    }
    // ───────────────────────────── item master data ─────────────────────────────
    async items(query) {
        const and = [
            { archivedAt: query.archived ? { not: null } : null },
            query.type ? { type: query.type } : {},
            query.status ? { status: query.status } : {},
            query.category_id ? { categoryId: query.category_id } : {},
        ];
        if (query.q) {
            and.push({
                OR: [
                    { code: { contains: query.q.toUpperCase() } },
                    { name: { contains: query.q, mode: 'insensitive' } },
                    { otherName: { contains: query.q, mode: 'insensitive' } },
                    { barcodes: { some: { barcode: query.q } } },
                ],
            });
        }
        if (query.cursor) {
            const c = (0, pagination_1.decodeCursor)(query.cursor);
            const id = typeof c.id === 'string' && UUID.test(c.id) ? c.id : null;
            if (!id)
                throw (0, records_1.fieldInvalid)('cursor', 'Use the next_cursor value of the previous page');
            and.push({
                OR: [{ code: { gt: String(c.code) } }, { code: String(c.code), id: { gt: id } }],
            });
        }
        const rows = await this.db.tx.item.findMany({
            where: { AND: and },
            orderBy: [{ code: 'asc' }, { id: 'asc' }],
            take: query.limit + 1,
        });
        const page = (0, pagination_1.toPage)(rows, query.limit, (r) => ({ code: r.code, id: r.id }));
        return { data: await this.toItems(page.data), next_cursor: page.next_cursor };
    }
    async item(id) {
        return this.detail(await this.itemById(id));
    }
    async createItem(input) {
        const { tenantId, membershipId } = this.records.access();
        await this.checkCode(input.code, null);
        await this.checkReferences(input, null);
        const row = await this.db.tx.item.create({
            data: {
                tenantId,
                ...this.fields(input, null),
                createdBy: membershipId,
                updatedBy: membershipId,
            },
        });
        await this.writeChildren(row.id, input);
        await this.records.audit('item.created', 'item', row.id, null, this.auditView(input));
        return this.item(row.id);
    }
    async updateItem(id, ifMatch, input) {
        const current = await this.itemById(id);
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (current.archivedAt)
            throw new problem_1.ProblemException('conflict', 'Restore the item first');
        await this.checkCode(input.code, id);
        await this.checkReferences(input, current);
        const moved = await this.db.tx.stockMove.count({ where: { itemId: id } });
        if (moved && input.unit_id !== current.unitId) {
            throw (0, records_1.fieldInvalid)('unit_id', 'An item with stock movements keeps its base unit');
        }
        if (moved && (input.type === 'service') !== (current.type === 'service')) {
            throw (0, records_1.fieldInvalid)('type', 'An item with stock movements cannot become or stop being a service');
        }
        const { count } = await this.db.tx.item.updateMany({
            where: { id, version: current.version },
            data: {
                ...this.fields(input, current),
                updatedBy: this.records.access().membershipId,
                version: { increment: 1 },
            },
        });
        if (count !== 1) {
            throw new problem_1.ProblemException('precondition_failed', 'The record was changed by someone else; reload it');
        }
        await this.writeChildren(id, input);
        await this.records.audit('item.updated', 'item', id, { code: current.code, name: current.name, status: current.status, unit_id: current.unitId }, this.auditView(input));
        return this.item(id);
    }
    async archiveItem(id, ifMatch, archived) {
        const current = await this.itemById(id);
        (0, etag_1.assertIfMatch)(ifMatch, current.version);
        if (archived === (current.archivedAt !== null)) {
            throw new problem_1.ProblemException('conflict', archived ? 'Already archived' : 'Not archived');
        }
        await this.db.tx.item.updateMany({
            where: { id, version: current.version },
            data: {
                archivedAt: archived ? new Date() : null,
                updatedBy: this.records.access().membershipId,
                version: { increment: 1 },
            },
        });
        await this.records.audit(archived ? 'item.archived' : 'item.restored', 'item', id, null, null);
        return this.item(id);
    }
    // ───────────────────────────── item management ─────────────────────────────
    /** The item a scanned barcode belongs to, with the unit printed on the pack. */
    async barcode(barcode) {
        const found = await this.db.tx.itemBarcode.findFirst({ where: { barcode: barcode.trim() } });
        if (!found)
            throw new problem_1.ProblemException('not_found');
        const item = await this.itemById(found.itemId);
        const unitId = found.unitId ?? item.unitId;
        const [unit, conversion] = await Promise.all([
            this.db.tx.unit.findUniqueOrThrow({ where: { id: unitId }, select: refSelect }),
            unitId === item.unitId
                ? null
                : this.db.tx.itemUnit.findFirst({ where: { itemId: item.id, unitId } }),
        ]);
        return {
            item: (await this.toItems([item]))[0],
            unit,
            factor: conversion ? (0, records_1.quantityText)(conversion.factor) : '1',
        };
    }
    async alternatives(itemId) {
        const item = await this.itemById(itemId);
        const rows = await this.db.tx.itemAlternative.findMany({
            where: { itemId },
            include: { alternative: true },
            orderBy: [{ matchPct: 'desc' }],
        });
        const onHand = await this.onHand(rows.map((r) => r.alternativeId));
        return {
            item: { id: item.id, code: item.code, name: item.name },
            alternatives: rows.map((r) => ({
                item: { id: r.alternative.id, code: r.alternative.code, name: r.alternative.name },
                status: r.alternative.status,
                on_hand: (0, records_1.quantityText)(onHand.get(r.alternativeId) ?? ZERO),
                match_pct: r.matchPct,
                remarks: r.remarks,
            })),
        };
    }
    /** Replaces the item's alternatives: other items in use, not the item itself. */
    async saveAlternatives(itemId, input) {
        const item = await this.itemById(itemId);
        if (item.archivedAt)
            throw new problem_1.ProblemException('conflict', 'Restore the item first');
        const ids = input.alternatives.map((a) => a.item_id);
        const found = new Set((await this.db.tx.item.findMany({
            where: { id: { in: ids }, archivedAt: null },
            select: { id: true },
        })).map((r) => r.id));
        const errors = input.alternatives.flatMap((a, i) => a.item_id === itemId
            ? [{ field: `alternatives.${i}.item_id`, message: 'An item is not its own alternative' }]
            : found.has(a.item_id)
                ? []
                : [{ field: `alternatives.${i}.item_id`, message: 'Choose an item in use' }]);
        if (errors.length)
            throw new problem_1.ProblemException('validation_failed', undefined, { errors });
        const { tenantId } = this.records.access();
        await this.db.tx.itemAlternative.deleteMany({ where: { itemId } });
        if (input.alternatives.length) {
            await this.db.tx.itemAlternative.createMany({
                data: input.alternatives.map((a) => ({
                    tenantId,
                    itemId,
                    alternativeId: a.item_id,
                    matchPct: a.match_pct,
                    remarks: a.remarks,
                })),
            });
        }
        await this.records.audit('item.alternatives_saved', 'item', itemId, null, {
            alternatives: input.alternatives,
        });
        return this.alternatives(itemId);
    }
    async catalogNumbers(query) {
        const rows = await this.db.tx.supplierCatalogNumber.findMany({
            where: {
                ...(query.supplier_id ? { supplierId: query.supplier_id } : {}),
                ...(query.item_id ? { itemId: query.item_id } : {}),
                ...(query.q
                    ? {
                        OR: [
                            { catalogNumber: { contains: query.q, mode: 'insensitive' } },
                            { item: { code: { contains: query.q.toUpperCase() } } },
                            { item: { name: { contains: query.q, mode: 'insensitive' } } },
                        ],
                    }
                    : {}),
            },
            include: {
                supplier: { select: { id: true, name: true } },
                item: { select: refSelect },
            },
            orderBy: [{ supplier: { name: 'asc' } }, { item: { code: 'asc' } }],
            take: 2000,
        });
        return {
            data: rows.map((r) => ({
                id: r.id,
                supplier: r.supplier,
                item: r.item,
                catalog_number: r.catalogNumber,
                description: r.description,
            })),
        };
    }
    /** Replaces one supplier's catalog numbers. The supplier must be a party with the supplier role. */
    async saveSupplierCatalog(supplierId, input) {
        (0, records_1.assertId)(supplierId);
        const supplier = await this.db.tx.party.findFirst({
            where: { id: supplierId, roles: { some: { role: 'supplier' } } },
            select: { id: true, archivedAt: true },
        });
        if (!supplier)
            throw new problem_1.ProblemException('not_found');
        if (supplier.archivedAt)
            throw new problem_1.ProblemException('conflict', 'Restore the supplier first');
        const before = await this.db.tx.supplierCatalogNumber.findMany({ where: { supplierId } });
        const kept = new Set(before.map((b) => b.itemId));
        const found = new Map((await this.db.tx.item.findMany({
            where: { id: { in: input.items.map((x) => x.item_id) } },
            select: { id: true, archivedAt: true },
        })).map((r) => [r.id, r.archivedAt === null]));
        const errors = input.items.flatMap((x, i) => found.get(x.item_id) || (found.has(x.item_id) && kept.has(x.item_id))
            ? []
            : [{ field: `items.${i}.item_id`, message: 'Choose an item in use' }]);
        if (errors.length)
            throw new problem_1.ProblemException('validation_failed', undefined, { errors });
        const { tenantId } = this.records.access();
        await this.db.tx.supplierCatalogNumber.deleteMany({ where: { supplierId } });
        if (input.items.length) {
            await this.db.tx.supplierCatalogNumber.createMany({
                data: input.items.map((x) => ({
                    tenantId,
                    supplierId,
                    itemId: x.item_id,
                    catalogNumber: x.catalog_number,
                    description: x.description,
                })),
            });
        }
        await this.records.audit('supplier.catalog_saved', 'party', supplierId, {
            items: before.length,
        }, { items: input.items.length });
        return this.catalogNumbers({ supplier_id: supplierId });
    }
    /**
     * inventory.reorder: item and warehouse pairs at or below their reorder point (the warehouse's
     * own, else the item's reorder level), with the quantity that brings them to their maximum
     * (or back to the reorder point when no maximum is set).
     */
    async reorder(query) {
        const items = await this.db.tx.item.findMany({
            where: { archivedAt: null, status: 'active', type: { not: 'service' } },
            include: { warehouseLevels: true, balances: true, unit: { select: refSelect } },
        });
        const warehouses = await this.db.tx.warehouse.findMany({
            where: { archivedAt: null, ...(query.warehouse_id ? { id: query.warehouse_id } : {}) },
            select: refSelect,
            orderBy: [{ code: 'asc' }],
        });
        const warehouseById = new Map(warehouses.map((w) => [w.id, w]));
        const suppliers = await this.partyNames(items.map((i) => i.preferredSupplierId));
        const out = [];
        for (const item of items) {
            const levelOf = new Map(item.warehouseLevels.map((l) => [l.warehouseId, l]));
            const qtyOf = new Map(item.balances.map((b) => [b.warehouseId, b.quantity]));
            const candidates = new Set([...levelOf.keys(), ...(item.reorderLevel ? qtyOf.keys() : [])]);
            for (const warehouseId of candidates) {
                const warehouse = warehouseById.get(warehouseId);
                if (!warehouse)
                    continue;
                const level = levelOf.get(warehouseId);
                const point = level?.reorderPoint ?? (level ? null : item.reorderLevel);
                if (point === null || point === undefined)
                    continue;
                const onHand = qtyOf.get(warehouseId) ?? ZERO;
                if (onHand.gt(point))
                    continue;
                const target = level?.maxQty ?? point;
                const suggested = db_1.Decimal.max(target.minus(onHand), ZERO);
                out.push({
                    item: { id: item.id, code: item.code, name: item.name },
                    warehouse,
                    unit: item.unit,
                    on_hand: (0, records_1.quantityText)(onHand),
                    reorder_point: (0, records_1.quantityText)(point),
                    min_qty: nullableQty(level?.minQty ?? null),
                    max_qty: nullableQty(level?.maxQty ?? null),
                    suggested_quantity: (0, records_1.quantityText)(suggested),
                    preferred_supplier: item.preferredSupplierId
                        ? { id: item.preferredSupplierId, name: suppliers.get(item.preferredSupplierId) ?? '' }
                        : null,
                });
            }
        }
        out.sort((a, b) => a.item.code.localeCompare(b.item.code) || a.warehouse.code.localeCompare(b.warehouse.code));
        return { data: out };
    }
    // ───────────────────────────── helpers ─────────────────────────────
    async itemById(id) {
        (0, records_1.assertId)(id);
        const row = await this.db.tx.item.findUnique({ where: { id } });
        if (!row)
            throw new problem_1.ProblemException('not_found');
        return row;
    }
    async checkCode(code, exceptId) {
        const taken = await this.db.tx.item.findFirst({
            where: { code, ...(exceptId ? { id: { not: exceptId } } : {}) },
            select: { id: true },
        });
        if (taken)
            throw (0, records_1.fieldConflict)('code', 'Another item already uses this code');
    }
    /** The row's own fields; the purchase price stays as it was for members who cannot see it. */
    fields(input, current) {
        const costs = this.records.can(COSTS);
        return {
            code: input.code,
            name: input.name,
            otherName: input.other_name,
            type: input.type,
            status: input.status,
            categoryId: input.category_id,
            unitId: input.unit_id,
            manufacturer: input.manufacturer,
            description: input.description,
            purchaseUnitId: input.purchase_unit_id,
            preferredSupplierId: input.preferred_supplier_id,
            purchasePrice: costs ? input.purchase_price : (current?.purchasePrice ?? null),
            salesUnitId: input.sales_unit_id,
            salesPrice: input.sales_price,
            weightKg: input.weight_kg,
            reorderLevel: input.reorder_level,
        };
    }
    /**
     * Every unit, category, warehouse and the supplier must be in use — or already on the item, so
     * an archived record it points at does not block other changes. Purchase, sales and barcode
     * units must be the base unit or one of the item's other units. Barcodes are unique.
     */
    async checkReferences(input, current) {
        const errors = [];
        const itemId = current?.id ?? null;
        const [units, keptUnits, keptLevels] = await Promise.all([
            this.db.tx.unit.findMany({
                where: { id: { in: [input.unit_id, ...input.units.map((u) => u.unit_id)] } },
                select: { id: true, archivedAt: true },
            }),
            itemId ? this.db.tx.itemUnit.findMany({ where: { itemId }, select: { unitId: true } }) : [],
            itemId
                ? this.db.tx.itemWarehouse.findMany({ where: { itemId }, select: { warehouseId: true } })
                : [],
        ]);
        const unitActive = new Map(units.map((u) => [u.id, u.archivedAt === null]));
        const usable = (id, kept) => unitActive.get(id) === true || (unitActive.has(id) && kept);
        if (!usable(input.unit_id, current?.unitId === input.unit_id)) {
            errors.push({ field: 'unit_id', message: 'Choose a unit in use' });
        }
        const keptUnit = new Set(keptUnits.map((u) => u.unitId));
        input.units.forEach((u, i) => {
            if (!usable(u.unit_id, keptUnit.has(u.unit_id))) {
                errors.push({ field: `units.${i}.unit_id`, message: 'Choose a unit in use' });
            }
        });
        const countable = new Set([input.unit_id, ...input.units.map((u) => u.unit_id)]);
        const notCountable = 'Add this unit under the item’s units first';
        if (input.purchase_unit_id && !countable.has(input.purchase_unit_id)) {
            errors.push({ field: 'purchase_unit_id', message: notCountable });
        }
        if (input.sales_unit_id && !countable.has(input.sales_unit_id)) {
            errors.push({ field: 'sales_unit_id', message: notCountable });
        }
        input.barcodes.forEach((b, i) => {
            if (b.unit_id && !countable.has(b.unit_id)) {
                errors.push({ field: `barcodes.${i}.unit_id`, message: notCountable });
            }
        });
        if (input.category_id && input.category_id !== current?.categoryId) {
            const found = await this.db.tx.itemCategory.findFirst({
                where: { id: input.category_id, archivedAt: null },
                select: { id: true },
            });
            if (!found)
                errors.push({ field: 'category_id', message: 'Choose a category in use' });
        }
        if (input.preferred_supplier_id &&
            input.preferred_supplier_id !== current?.preferredSupplierId) {
            const supplier = await this.db.tx.party.findFirst({
                where: {
                    id: input.preferred_supplier_id,
                    archivedAt: null,
                    roles: { some: { role: 'supplier' } },
                },
                select: { id: true },
            });
            if (!supplier) {
                errors.push({ field: 'preferred_supplier_id', message: 'Choose a supplier in use' });
            }
        }
        const keptWarehouse = new Set(keptLevels.map((l) => l.warehouseId));
        const warehouses = new Map((await this.db.tx.warehouse.findMany({
            where: { id: { in: input.warehouses.map((w) => w.warehouse_id) } },
            select: { id: true, archivedAt: true },
        })).map((w) => [w.id, w.archivedAt === null]));
        input.warehouses.forEach((w, i) => {
            const id = w.warehouse_id;
            if (!(warehouses.get(id) || (warehouses.has(id) && keptWarehouse.has(id)))) {
                errors.push({
                    field: `warehouses.${i}.warehouse_id`,
                    message: 'Choose a warehouse in use',
                });
            }
        });
        const taken = input.barcodes.length
            ? await this.db.tx.itemBarcode.findMany({
                where: {
                    barcode: { in: input.barcodes.map((b) => b.barcode) },
                    ...(itemId ? { itemId: { not: itemId } } : {}),
                },
                include: { item: { select: { code: true } } },
            })
            : [];
        const takenBy = new Map(taken.map((t) => [t.barcode, t.item.code]));
        input.barcodes.forEach((b, i) => {
            const owner = takenBy.get(b.barcode);
            if (owner) {
                errors.push({
                    field: `barcodes.${i}.barcode`,
                    message: `Item ${owner} already has this barcode`,
                    code: 'unique',
                });
            }
        });
        if (errors.length) {
            const conflict = errors.every((e) => e.code === 'unique');
            throw new problem_1.ProblemException(conflict ? 'conflict' : 'validation_failed', undefined, {
                errors,
            });
        }
    }
    /** Units, barcodes and warehouse levels are saved with the item: what is sent replaces them. */
    async writeChildren(itemId, input) {
        const { tenantId } = this.records.access();
        await Promise.all([
            this.db.tx.itemUnit.deleteMany({ where: { itemId } }),
            this.db.tx.itemBarcode.deleteMany({ where: { itemId } }),
            this.db.tx.itemWarehouse.deleteMany({ where: { itemId } }),
        ]);
        if (input.units.length) {
            await this.db.tx.itemUnit.createMany({
                data: input.units.map((u) => ({ tenantId, itemId, unitId: u.unit_id, factor: u.factor })),
            });
        }
        if (input.barcodes.length) {
            await this.db.tx.itemBarcode.createMany({
                data: input.barcodes.map((b) => ({
                    tenantId,
                    itemId,
                    barcode: b.barcode,
                    unitId: b.unit_id,
                })),
            });
        }
        const levels = input.warehouses.filter((w) => w.min_qty !== null || w.max_qty !== null || w.reorder_point !== null);
        if (levels.length) {
            await this.db.tx.itemWarehouse.createMany({
                data: levels.map((w) => ({
                    tenantId,
                    itemId,
                    warehouseId: w.warehouse_id,
                    minQty: w.min_qty,
                    maxQty: w.max_qty,
                    reorderPoint: w.reorder_point,
                })),
            });
        }
    }
    /** What the audit log keeps of a save: never the purchase price in clear. */
    auditView(input) {
        const { purchase_price, ...rest } = input;
        return { ...rest, purchase_price_set: purchase_price !== null };
    }
    async onHand(itemIds) {
        if (!itemIds.length)
            return new Map();
        const rows = await this.db.tx.stockBalance.groupBy({
            by: ['itemId'],
            where: { itemId: { in: itemIds } },
            _sum: { quantity: true },
        });
        return new Map(rows.map((r) => [r.itemId, r._sum.quantity ?? ZERO]));
    }
    async partyNames(ids) {
        const wanted = [...new Set(ids.filter((v) => Boolean(v)))];
        if (!wanted.length)
            return new Map();
        const rows = await this.db.tx.party.findMany({
            where: { id: { in: wanted } },
            select: { id: true, name: true },
        });
        return new Map(rows.map((r) => [r.id, r.name]));
    }
    async unitRefs(ids) {
        const wanted = [...new Set(ids.filter((v) => Boolean(v)))];
        if (!wanted.length)
            return new Map();
        const rows = await this.db.tx.unit.findMany({
            where: { id: { in: wanted } },
            select: refSelect,
        });
        return new Map(rows.map((r) => [r.id, r]));
    }
    async toItems(rows) {
        const ids = rows.map((r) => r.id);
        const [categories, barcodes, onHand] = await Promise.all([
            this.db.tx.itemCategory.findMany({
                where: { id: { in: rows.flatMap((r) => (r.categoryId ? [r.categoryId] : [])) } },
                select: refSelect,
            }),
            this.db.tx.itemBarcode.findMany({
                where: { itemId: { in: ids } },
                orderBy: [{ barcode: 'asc' }],
            }),
            this.onHand(ids),
        ]);
        const units = await this.unitRefs([
            ...rows.map((r) => r.unitId),
            ...barcodes.map((b) => b.unitId),
        ]);
        const categoryById = new Map(categories.map((c) => [c.id, c]));
        const costs = this.records.can(COSTS);
        return rows.map((r) => ({
            id: r.id,
            code: r.code,
            name: r.name,
            other_name: r.otherName,
            type: r.type,
            status: r.status,
            category: r.categoryId ? (categoryById.get(r.categoryId) ?? null) : null,
            unit: units.get(r.unitId),
            manufacturer: r.manufacturer,
            barcodes: barcodes
                .filter((b) => b.itemId === r.id)
                .map((b) => ({
                barcode: b.barcode,
                unit: b.unitId ? (units.get(b.unitId) ?? null) : null,
            })),
            description: r.description,
            purchase_price: costs && r.purchasePrice !== null ? (0, records_1.moneyText)(r.purchasePrice) : null,
            sales_price: r.salesPrice === null ? null : (0, records_1.moneyText)(r.salesPrice),
            reorder_level: nullableQty(r.reorderLevel),
            on_hand: (0, records_1.quantityText)(onHand.get(r.id) ?? ZERO),
            archived_at: r.archivedAt?.toISOString() ?? null,
            updated_at: r.updatedAt.toISOString(),
            version: r.version,
        }));
    }
    async detail(r) {
        const [base] = await this.toItems([r]);
        const [conversions, levels, balances, alternatives, suppliers] = await Promise.all([
            this.db.tx.itemUnit.findMany({ where: { itemId: r.id } }),
            this.db.tx.itemWarehouse.findMany({ where: { itemId: r.id } }),
            this.db.tx.stockBalance.findMany({ where: { itemId: r.id } }),
            this.db.tx.itemAlternative.count({ where: { itemId: r.id } }),
            this.partyNames([r.preferredSupplierId]),
        ]);
        const units = await this.unitRefs([
            r.purchaseUnitId,
            r.salesUnitId,
            ...conversions.map((c) => c.unitId),
        ]);
        const warehouseIds = [
            ...new Set([...levels.map((l) => l.warehouseId), ...balances.map((b) => b.warehouseId)]),
        ];
        const warehouses = await this.db.tx.warehouse.findMany({
            where: { id: { in: warehouseIds } },
            select: refSelect,
            orderBy: [{ code: 'asc' }],
        });
        const levelOf = new Map(levels.map((l) => [l.warehouseId, l]));
        const balanceOf = new Map(balances.map((b) => [b.warehouseId, b]));
        const costs = this.records.can(COSTS);
        return {
            ...base,
            purchase_unit: r.purchaseUnitId ? (units.get(r.purchaseUnitId) ?? null) : null,
            sales_unit: r.salesUnitId ? (units.get(r.salesUnitId) ?? null) : null,
            preferred_supplier: r.preferredSupplierId
                ? { id: r.preferredSupplierId, name: suppliers.get(r.preferredSupplierId) ?? '' }
                : null,
            weight_kg: r.weightKg === null ? null : (0, records_1.quantityText)(r.weightKg),
            units: conversions
                .map((c) => ({ unit: units.get(c.unitId), factor: (0, records_1.quantityText)(c.factor) }))
                .sort((a, b) => a.unit.code.localeCompare(b.unit.code)),
            warehouses: warehouses.map((w) => {
                const level = levelOf.get(w.id);
                const balance = balanceOf.get(w.id);
                return {
                    warehouse: w,
                    on_hand: (0, records_1.quantityText)(balance?.quantity ?? ZERO),
                    average_cost: costs && balance ? (0, records_1.moneyText)(balance.averageCost) : null,
                    min_qty: nullableQty(level?.minQty ?? null),
                    max_qty: nullableQty(level?.maxQty ?? null),
                    reorder_point: nullableQty(level?.reorderPoint ?? null),
                };
            }),
            alternatives,
            created_at: r.createdAt.toISOString(),
        };
    }
};
exports.ItemsService = ItemsService;
exports.ItemsService = ItemsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        records_1.Records])
], ItemsService);
//# sourceMappingURL=items.service.js.map