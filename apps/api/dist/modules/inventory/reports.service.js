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
exports.ReportsService = void 0;
exports.toCsv = toCsv;
const common_1 = require("@nestjs/common");
const db_1 = require("@erp/db");
const problem_1 = require("../../common/problem");
const records_1 = require("../../common/records");
const database_service_1 = require("../database/database.service");
const COSTS = 'inventory.costs.view';
const ZERO = new db_1.Decimal(0);
const DAY_MS = 86_400_000;
const refSelect = { id: true, code: true, name: true };
const dayOf = (d) => d.toISOString().slice(0, 10);
/** The period's first instant and the instant after its last day. */
function period(from, to) {
    const end = to ?? dayOf(new Date());
    const start = from ?? dayOf(new Date(Date.parse(`${end}T00:00:00Z`) - 29 * DAY_MS));
    if (start > end)
        throw (0, records_1.fieldInvalid)('from', 'The start cannot be after the end');
    return {
        from: start,
        to: end,
        gte: new Date(`${start}T00:00:00Z`),
        lt: new Date(Date.parse(`${end}T00:00:00Z`) + DAY_MS),
    };
}
/** CSV text: a header row, then the rows; fields quoted when they need it. */
function toCsv(header, rows) {
    const cell = (v) => {
        const s = v === null ? '' : String(v);
        return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}
let ReportsService = class ReportsService {
    db;
    records;
    constructor(db, records) {
        this.db = db;
        this.records = records;
    }
    /** One item's movements with the balance after each, from the opening balance of the period. */
    async ledger(query) {
        const p = period(query.from, query.to);
        const item = await this.db.tx.item.findFirst({
            where: { id: query.item_id },
            include: { unit: { select: refSelect } },
        });
        if (!item)
            throw (0, records_1.fieldInvalid)('item_id', 'Choose an item');
        const warehouse = query.warehouse_id
            ? await this.db.tx.warehouse.findFirst({
                where: { id: query.warehouse_id },
                select: refSelect,
            })
            : null;
        if (query.warehouse_id && !warehouse)
            throw (0, records_1.fieldInvalid)('warehouse_id', 'Choose a warehouse');
        const where = { itemId: item.id, ...(warehouse ? { warehouseId: warehouse.id } : {}) };
        const opening = await this.db.tx.stockMove.aggregate({
            where: { ...where, movedAt: { lt: p.gte } },
            _sum: { quantity: true },
        });
        const moves = await this.db.tx.stockMove.findMany({
            where: { ...where, movedAt: { gte: p.gte, lt: p.lt } },
            include: { warehouse: { select: refSelect }, document: { select: { number: true } } },
            orderBy: [{ movedAt: 'asc' }, { id: 'asc' }],
            take: 20_000,
        });
        const costs = this.records.can(COSTS);
        let balance = new db_1.Decimal(opening._sum.quantity ?? 0);
        const start = balance;
        const rows = moves.map((m) => {
            balance = balance.plus(m.quantity);
            return {
                moved_at: m.movedAt.toISOString(),
                document_number: m.document.number,
                kind: m.kind,
                warehouse: m.warehouse,
                quantity: (0, records_1.quantityText)(m.quantity),
                balance: (0, records_1.quantityText)(balance),
                unit_cost: costs ? (0, records_1.moneyText)(m.unitCost) : null,
                reference: m.reference,
            };
        });
        return {
            item: { id: item.id, code: item.code, name: item.name },
            unit: item.unit,
            warehouse,
            from: p.from,
            to: p.to,
            opening: (0, records_1.quantityText)(start),
            closing: (0, records_1.quantityText)(balance),
            rows,
        };
    }
    /** Stock value now, by item, warehouse or category, largest first. Needs inventory.costs.view. */
    async valuation(query) {
        if (!this.records.can(COSTS)) {
            throw new problem_1.ProblemException('permission_denied', 'Valuation shows cost prices: it needs inventory.costs.view');
        }
        const balances = await this.db.tx.stockBalance.findMany({
            where: {
                ...(query.warehouse_id ? { warehouseId: query.warehouse_id } : {}),
                ...(query.category_id ? { item: { categoryId: query.category_id } } : {}),
            },
            include: {
                item: { select: { ...refSelect, categoryId: true, unit: { select: refSelect } } },
                warehouse: { select: refSelect },
            },
        });
        const categories = new Map((await this.db.tx.itemCategory.findMany({
            where: {
                id: { in: balances.flatMap((b) => (b.item.categoryId ? [b.item.categoryId] : [])) },
            },
            select: refSelect,
        })).map((c) => [c.id, c]));
        const groups = new Map();
        for (const b of balances) {
            const value = new db_1.Decimal(b.quantity).times(b.averageCost);
            const key = query.group_by === 'item'
                ? { id: b.item.id, code: b.item.code, name: b.item.name }
                : query.group_by === 'warehouse'
                    ? b.warehouse
                    : b.item.categoryId
                        ? (categories.get(b.item.categoryId) ?? null)
                        : null;
            const id = key?.id ?? 'none';
            const g = groups.get(id) ?? {
                key,
                unit: query.group_by === 'item' ? b.item.unit : null,
                quantity: ZERO,
                value: ZERO,
            };
            g.quantity = g.quantity.plus(b.quantity);
            g.value = g.value.plus(value);
            groups.set(id, g);
        }
        const total = [...groups.values()].reduce((s, g) => s.plus(g.value), ZERO);
        const rows = [...groups.values()]
            .sort((a, b) => b.value.comparedTo(a.value) || (a.key?.code ?? '').localeCompare(b.key?.code ?? ''))
            .map((g) => ({
            key: g.key,
            unit: g.unit,
            quantity: query.group_by === 'item' ? (0, records_1.quantityText)(g.quantity) : null,
            average_cost: query.group_by === 'item' && g.quantity.gt(0)
                ? (0, records_1.moneyText)(g.value.dividedBy(g.quantity).toDecimalPlaces(4))
                : null,
            value: (0, records_1.moneyText)(g.value.toDecimalPlaces(4)),
            share_pct: total.isZero() ? '0.00' : g.value.dividedBy(total).times(100).toFixed(2),
        }));
        return { group_by: query.group_by, rows, total_value: (0, records_1.moneyText)(total.toDecimalPlaces(4)) };
    }
    /**
     * Fast, slow or non-moving, by how long ago an item was last issued (as of the period's end);
     * with what came in and went out during the period and what is on hand now.
     */
    async movement(query) {
        if (query.fast_days > query.slow_days) {
            throw (0, records_1.fieldInvalid)('fast_days', 'Fast moving cannot reach further back than slow moving');
        }
        const p = period(query.from, query.to);
        const scope = query.warehouse_id ? { warehouseId: query.warehouse_id } : {};
        const [items, flows, issues, balances] = await Promise.all([
            this.db.tx.item.findMany({
                where: { archivedAt: null, type: { not: 'service' } },
                include: { unit: { select: refSelect } },
                orderBy: [{ code: 'asc' }],
            }),
            this.db.tx.stockMove.findMany({
                where: { ...scope, movedAt: { gte: p.gte, lt: p.lt } },
                select: { itemId: true, quantity: true },
            }),
            this.db.tx.stockMove.groupBy({
                by: ['itemId'],
                where: { ...scope, kind: 'issue', movedAt: { lt: p.lt } },
                _max: { movedAt: true },
            }),
            this.db.tx.stockBalance.groupBy({ by: ['itemId'], where: scope, _sum: { quantity: true } }),
        ]);
        const inOf = new Map();
        const outOf = new Map();
        for (const f of flows) {
            const q = new db_1.Decimal(f.quantity);
            const map = q.isPositive() ? inOf : outOf;
            map.set(f.itemId, (map.get(f.itemId) ?? ZERO).plus(q.abs()));
        }
        const lastIssue = new Map(issues.map((i) => [i.itemId, i._max.movedAt]));
        const onHand = new Map(balances.map((b) => [b.itemId, new db_1.Decimal(b._sum.quantity ?? 0)]));
        const counts = { fast: 0, slow: 0, non_moving: 0 };
        const rows = items
            .filter((i) => (onHand.get(i.id) ?? ZERO).gt(0) || inOf.has(i.id) || outOf.has(i.id))
            .map((i) => {
            const last = lastIssue.get(i.id) ?? null;
            const days = last
                ? Math.floor((p.lt.getTime() - DAY_MS - startOfDay(last)) / DAY_MS)
                : null;
            const cls = days === null
                ? 'non_moving'
                : days <= query.fast_days
                    ? 'fast'
                    : days <= query.slow_days
                        ? 'slow'
                        : 'non_moving';
            counts[cls]++;
            return {
                item: { id: i.id, code: i.code, name: i.name },
                unit: i.unit,
                quantity_in: (0, records_1.quantityText)(inOf.get(i.id) ?? ZERO),
                quantity_out: (0, records_1.quantityText)(outOf.get(i.id) ?? ZERO),
                on_hand: (0, records_1.quantityText)(onHand.get(i.id) ?? ZERO),
                last_issue: last ? dayOf(last) : null,
                days_since_issue: days,
                class: cls,
            };
        });
        return { from: p.from, to: p.to, rows, counts };
    }
    /** Posted adjustments in the period, line by line and totalled by reason. */
    async adjustments(query) {
        const p = period(query.from, query.to);
        const documents = await this.db.tx.stockDocument.findMany({
            where: {
                kind: 'adjustment',
                status: 'posted',
                postedAt: { gte: p.gte, lt: p.lt },
                ...(query.warehouse_id ? { warehouseId: query.warehouse_id } : {}),
                ...(query.reason ? { reason: query.reason } : {}),
            },
            include: {
                warehouse: { select: refSelect },
                lines: { include: { item: { select: refSelect } }, orderBy: [{ sortOrder: 'asc' }] },
            },
            orderBy: [{ postedAt: 'asc' }, { number: 'asc' }],
        });
        const costs = this.records.can(COSTS);
        const totals = new Map();
        const rows = documents.flatMap((d) => {
            const reason = d.reason;
            const t = totals.get(reason) ?? { documents: 0, added: ZERO, removed: ZERO, value: ZERO };
            t.documents++;
            const out = d.lines.map((l) => {
                const q = new db_1.Decimal(l.baseQuantity);
                const value = q.abs().times(l.unitCost ?? 0);
                if (q.isPositive())
                    t.added = t.added.plus(q);
                else
                    t.removed = t.removed.plus(q.abs());
                t.value = t.value.plus(value);
                return {
                    document_number: d.number,
                    posted_at: d.postedAt.toISOString(),
                    reason,
                    warehouse: d.warehouse,
                    item: l.item,
                    quantity: (0, records_1.quantityText)(q),
                    value: costs ? (0, records_1.moneyText)(value.toDecimalPlaces(4)) : null,
                };
            });
            totals.set(reason, t);
            return out;
        });
        return {
            from: p.from,
            to: p.to,
            by_reason: [...totals.entries()]
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([reason, t]) => ({
                reason,
                documents: t.documents,
                quantity_added: (0, records_1.quantityText)(t.added),
                quantity_removed: (0, records_1.quantityText)(t.removed),
                value: costs ? (0, records_1.moneyText)(t.value.toDecimalPlaces(4)) : null,
            })),
            rows,
        };
    }
    /** Transfers dispatched and not yet received: what is on the road, and for how long. */
    async inTransit() {
        const documents = await this.db.tx.stockDocument.findMany({
            where: { kind: 'transfer', status: 'dispatched' },
            include: {
                warehouse: { select: refSelect },
                lines: {
                    include: { item: { select: { ...refSelect, unit: { select: refSelect } } } },
                    orderBy: [{ sortOrder: 'asc' }],
                },
            },
            orderBy: [{ dispatchedAt: 'asc' }],
        });
        const destinations = new Map((await this.db.tx.warehouse.findMany({
            where: {
                id: { in: documents.flatMap((d) => (d.toWarehouseId ? [d.toWarehouseId] : [])) },
            },
            select: refSelect,
        })).map((w) => [w.id, w]));
        const costs = this.records.can(COSTS);
        const today = Date.parse(`${dayOf(new Date())}T00:00:00Z`);
        let total = ZERO;
        const rows = documents.flatMap((d) => d.lines.map((l) => {
            const value = new db_1.Decimal(l.baseQuantity).times(l.unitCost ?? 0);
            total = total.plus(value);
            return {
                document_number: d.number,
                dispatched_at: d.dispatchedAt.toISOString(),
                days_in_transit: Math.max(0, Math.floor((today - startOfDay(d.dispatchedAt)) / DAY_MS)),
                from_warehouse: d.warehouse,
                to_warehouse: destinations.get(d.toWarehouseId),
                item: { id: l.item.id, code: l.item.code, name: l.item.name },
                unit: l.item.unit,
                quantity: (0, records_1.quantityText)(l.baseQuantity),
                value: costs ? (0, records_1.moneyText)(value.toDecimalPlaces(4)) : null,
            };
        }));
        return { rows, total_value: costs ? (0, records_1.moneyText)(total.toDecimalPlaces(4)) : null };
    }
    /** What posted counts found different from what the system expected. */
    async countVariances(query) {
        const p = period(query.from, query.to);
        const documents = await this.db.tx.stockDocument.findMany({
            where: {
                kind: 'count',
                status: 'posted',
                postedAt: { gte: p.gte, lt: p.lt },
                ...(query.warehouse_id ? { warehouseId: query.warehouse_id } : {}),
            },
            include: {
                warehouse: { select: refSelect },
                lines: {
                    where: { countedQuantity: { not: null } },
                    include: { item: { select: { ...refSelect, unit: { select: refSelect } } } },
                    orderBy: [{ sortOrder: 'asc' }],
                },
            },
            orderBy: [{ postedAt: 'asc' }],
        });
        const costs = this.records.can(COSTS);
        let total = ZERO;
        const rows = documents.flatMap((d) => d.lines
            .filter((l) => !new db_1.Decimal(l.countedQuantity).eq(l.expectedQuantity ?? 0))
            .map((l) => {
            const variance = new db_1.Decimal(l.countedQuantity).minus(l.expectedQuantity ?? 0);
            const value = variance.times(l.unitCost ?? 0);
            total = total.plus(value);
            return {
                document_number: d.number,
                posted_at: d.postedAt.toISOString(),
                warehouse: d.warehouse,
                item: { id: l.item.id, code: l.item.code, name: l.item.name },
                unit: l.item.unit,
                expected: (0, records_1.quantityText)(new db_1.Decimal(l.expectedQuantity ?? 0)),
                counted: (0, records_1.quantityText)(l.countedQuantity),
                variance: (0, records_1.quantityText)(variance),
                value: costs ? (0, records_1.moneyText)(value.toDecimalPlaces(4)) : null,
            };
        }));
        return {
            from: p.from,
            to: p.to,
            rows,
            total_variance_value: costs ? (0, records_1.moneyText)(total.toDecimalPlaces(4)) : null,
        };
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        records_1.Records])
], ReportsService);
function startOfDay(d) {
    return Date.parse(`${dayOf(d)}T00:00:00Z`);
}
//# sourceMappingURL=reports.service.js.map