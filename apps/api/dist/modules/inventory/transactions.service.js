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
exports.TransactionsService = exports.DEFAULT_APPROVAL_VALUE = void 0;
const common_1 = require("@nestjs/common");
const db_1 = require("@erp/db");
const etag_1 = require("../../common/etag");
const problem_1 = require("../../common/problem");
const records_1 = require("../../common/records");
const database_service_1 = require("../database/database.service");
const stock_ledger_1 = require("./stock-ledger");
const COSTS = 'inventory.costs.view';
const ZERO = new db_1.Decimal(0);
const refSelect = { id: true, code: true, name: true };
/** Adjustments worth more than this need approval, unless the company sets its own value. */
exports.DEFAULT_APPROVAL_VALUE = new db_1.Decimal(25000);
const value = (pairs) => pairs.reduce((sum, [q, c]) => sum.plus(q.abs().times(c ?? ZERO)), ZERO).toDecimalPlaces(4);
let TransactionsService = class TransactionsService {
    db;
    records;
    ledger;
    constructor(db, records, ledger) {
        this.db = db;
        this.records = records;
        this.ledger = ledger;
    }
    // ─────────────────────────────────── documents ───────────────────────────────────
    async documents(query) {
        const rows = await this.db.tx.stockDocument.findMany({
            where: {
                AND: [
                    query.kind ? { kind: query.kind } : {},
                    query.status ? { status: query.status } : {},
                    query.warehouse_id
                        ? { OR: [{ warehouseId: query.warehouse_id }, { toWarehouseId: query.warehouse_id }] }
                        : {},
                    query.q
                        ? {
                            OR: [
                                { number: { contains: query.q.toUpperCase() } },
                                { reference: { contains: query.q, mode: 'insensitive' } },
                            ],
                        }
                        : {},
                ],
            },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            include: { _count: { select: { lines: true } } },
            take: 500,
        });
        const warehouses = await this.warehouses(rows);
        return { data: rows.map((r) => this.summary(r, r._count.lines, warehouses)) };
    }
    async document(id, kind) {
        return this.detail(await this.documentById(id, kind));
    }
    // ─────────────────────────────────── transfers ───────────────────────────────────
    async createTransfer(input) {
        const lines = await this.transferLines(input);
        const document = await this.ledger.document({
            kind: 'transfer',
            status: 'draft',
            warehouseId: input.from_warehouse_id,
            toWarehouseId: input.to_warehouse_id,
            reference: input.reference,
            note: input.note,
        }, lines);
        await this.audit('created', document, { ...input });
        return this.document(document.id);
    }
    async updateTransfer(id, ifMatch, input) {
        const current = await this.open(id, 'transfer', ifMatch, ['draft']);
        const lines = await this.transferLines(input);
        await this.bump(current, {
            warehouseId: input.from_warehouse_id,
            toWarehouseId: input.to_warehouse_id,
            reference: input.reference,
            note: input.note,
        });
        await this.replaceLines(id, lines);
        await this.audit('updated', current, { ...input });
        return this.document(id);
    }
    /** Stock leaves the source warehouse at its average cost and is in transit. */
    async dispatch(id, ifMatch) {
        const current = await this.open(id, 'transfer', ifMatch, ['draft']);
        await this.ledger.assertWarehouse('from_warehouse_id', current.warehouseId);
        await this.ledger.assertWarehouse('to_warehouse_id', current.toWarehouseId ?? '');
        const lines = await this.linesOf(id);
        const items = await this.ledger.items(lines.map((l) => l.itemId));
        this.assertMovable(lines, items);
        const costs = [];
        for (const [i, l] of lines.entries()) {
            costs.push(await this.ledger.outOf(items.get(l.itemId), current.warehouseId, new db_1.Decimal(l.baseQuantity), `lines.${i}.quantity`));
        }
        for (const [i, l] of lines.entries()) {
            await this.db.tx.stockDocumentLine.updateMany({
                where: { id: l.id },
                data: { unitCost: costs[i].toFixed() },
            });
        }
        await this.ledger.moves(id, lines.map((l, i) => ({
            kind: 'transfer_out',
            itemId: l.itemId,
            warehouseId: current.warehouseId,
            quantity: new db_1.Decimal(l.baseQuantity).negated(),
            unitCost: costs[i],
            reference: current.number,
            note: current.note,
        })));
        const { membershipId } = this.records.access();
        await this.bump(current, {
            status: 'dispatched',
            value: value(lines.map((l, i) => [new db_1.Decimal(l.baseQuantity), costs[i]])).toFixed(),
            dispatchedAt: new Date(),
            dispatchedBy: membershipId,
        });
        await this.audit('dispatched', current, null);
        return this.document(id);
    }
    /** What arrived goes into the destination at the cost it left with; the rest is recorded short. */
    async receive(id, ifMatch, input) {
        const current = await this.open(id, 'transfer', ifMatch, ['dispatched']);
        const lines = await this.linesOf(id);
        const units = await this.unitsOf(lines);
        const given = new Map(input.lines.map((l) => [l.line_id, l.received_quantity]));
        const errors = [];
        const received = lines.map((l, i) => {
            const entered = given.get(l.id);
            if (entered === undefined)
                return new db_1.Decimal(l.baseQuantity);
            const unit = units.get(l.unitId);
            const base = new db_1.Decimal(entered).times(l.factor);
            if ((entered.split('.')[1] ?? '').length > unit.decimals) {
                errors.push({
                    field: `lines.${i}.received_quantity`,
                    message: `${unit.name} allows ${unit.decimals} decimal place(s)`,
                });
            }
            else if (base.gt(l.baseQuantity)) {
                errors.push({
                    field: `lines.${i}.received_quantity`,
                    message: 'More cannot arrive than was dispatched',
                });
            }
            return base;
        });
        const known = new Set(lines.map((l) => l.id));
        input.lines.forEach((l, i) => {
            if (!known.has(l.line_id))
                errors.push({ field: `lines.${i}.line_id`, message: 'Not a line of this transfer' });
        });
        if (errors.length)
            throw new problem_1.ProblemException('validation_failed', undefined, { errors });
        const destination = current.toWarehouseId;
        for (const [i, l] of lines.entries()) {
            if (received[i].gt(0)) {
                await this.ledger.into(l.itemId, destination, received[i], new db_1.Decimal(l.unitCost ?? 0));
            }
            await this.db.tx.stockDocumentLine.updateMany({
                where: { id: l.id },
                data: { receivedQuantity: received[i].toFixed() },
            });
        }
        await this.ledger.moves(id, lines.flatMap((l, i) => received[i].gt(0)
            ? [
                {
                    kind: 'transfer_in',
                    itemId: l.itemId,
                    warehouseId: destination,
                    quantity: received[i],
                    unitCost: new db_1.Decimal(l.unitCost ?? 0),
                    reference: current.number,
                    note: input.note ?? current.note,
                },
            ]
            : []));
        const { membershipId } = this.records.access();
        const short = lines.some((l, i) => received[i].lt(l.baseQuantity));
        await this.bump(current, {
            status: 'received',
            receivedAt: new Date(),
            receivedBy: membershipId,
            note: input.note ?? current.note,
        });
        await this.audit('received', current, { short });
        return this.document(id);
    }
    // ────────────────────────────────── adjustments ──────────────────────────────────
    async createAdjustment(input) {
        const lines = await this.adjustmentLines(input);
        const document = await this.ledger.document({
            kind: 'adjustment',
            status: 'draft',
            warehouseId: input.warehouse_id,
            reason: input.reason,
            reference: input.reference,
            note: input.note,
        }, lines);
        await this.audit('created', document, { ...input });
        return this.document(document.id);
    }
    async updateAdjustment(id, ifMatch, input) {
        const current = await this.open(id, 'adjustment', ifMatch, ['draft']);
        const lines = await this.adjustmentLines(input);
        await this.bump(current, {
            warehouseId: input.warehouse_id,
            reason: input.reason,
            reference: input.reference,
            note: input.note,
        });
        await this.replaceLines(id, lines);
        await this.audit('updated', current, { ...input });
        return this.document(id);
    }
    /**
     * Sent for approval. Its value is what it moves at cost (stock taken away at the average
     * cost); at or below the company's approval value it is approved at once.
     */
    async submitAdjustment(id, ifMatch) {
        const current = await this.open(id, 'adjustment', ifMatch, ['draft']);
        const lines = await this.linesOf(id);
        const worth = await this.adjustmentValue(current.warehouseId, lines);
        const threshold = await this.approvalValue();
        const { membershipId } = this.records.access();
        const now = new Date();
        const automatic = worth.lte(threshold);
        await this.bump(current, {
            status: automatic ? 'approved' : 'submitted',
            value: worth.toFixed(),
            submittedAt: now,
            submittedBy: membershipId,
            approvedAt: automatic ? now : null,
            approvedBy: null,
            decisionRemark: null,
        });
        await this.audit('submitted', current, { value: worth.toFixed(), automatic });
        return this.document(id);
    }
    /** Approved by someone other than who sent it; returned to draft with the reason. */
    async decideAdjustment(id, ifMatch, decision, remark) {
        const current = await this.open(id, 'adjustment', ifMatch, ['submitted']);
        const { membershipId } = this.records.access();
        if (decision === 'approve' && current.submittedBy === membershipId) {
            throw new problem_1.ProblemException('permission_denied', 'You sent this adjustment for approval; someone else approves it');
        }
        if (decision === 'return' && !remark) {
            throw (0, records_1.fieldInvalid)('remark', 'Say why the adjustment goes back');
        }
        await this.bump(current, decision === 'approve'
            ? {
                status: 'approved',
                approvedAt: new Date(),
                approvedBy: membershipId,
                decisionRemark: remark,
            }
            : { status: 'draft', decisionRemark: remark, submittedAt: null, submittedBy: null });
        await this.audit(decision === 'approve' ? 'approved' : 'returned', current, { remark });
        return this.document(id);
    }
    /** Stock goes in or out: added at the entered cost (else the average cost), taken at the average. */
    async postAdjustment(id, ifMatch) {
        const current = await this.open(id, 'adjustment', ifMatch, ['approved']);
        await this.ledger.assertWarehouse('warehouse_id', current.warehouseId);
        const lines = await this.linesOf(id);
        const items = await this.ledger.items(lines.map((l) => l.itemId));
        this.assertMovable(lines, items);
        const costs = [];
        for (const [i, l] of lines.entries()) {
            const quantity = new db_1.Decimal(l.baseQuantity);
            if (quantity.isNegative()) {
                costs.push(await this.ledger.outOf(items.get(l.itemId), current.warehouseId, quantity.abs(), `lines.${i}.quantity`));
                continue;
            }
            const cost = l.unitCost !== null
                ? new db_1.Decimal(l.unitCost)
                : await this.ledger.averageCost(l.itemId, current.warehouseId);
            if (cost === null) {
                throw new problem_1.ProblemException('validation_failed', undefined, {
                    errors: [
                        {
                            field: `lines.${i}.unit_cost`,
                            message: 'This warehouse never held the item; enter the cost of the stock added',
                        },
                    ],
                });
            }
            await this.ledger.into(l.itemId, current.warehouseId, quantity, cost);
            costs.push(cost);
        }
        for (const [i, l] of lines.entries()) {
            await this.db.tx.stockDocumentLine.updateMany({
                where: { id: l.id },
                data: { unitCost: costs[i].toFixed() },
            });
        }
        await this.ledger.moves(id, lines.map((l, i) => ({
            kind: 'adjustment',
            itemId: l.itemId,
            warehouseId: current.warehouseId,
            quantity: new db_1.Decimal(l.baseQuantity),
            unitCost: costs[i],
            reference: current.number,
            note: current.reason,
        })));
        await this.posted(current, value(lines.map((l, i) => [new db_1.Decimal(l.baseQuantity), costs[i]])));
        return this.document(id);
    }
    // ──────────────────────────────────── counts ────────────────────────────────────
    /** Starts a count: the items to count, with what the system holds now frozen as expected. */
    async createCount(input) {
        await this.ledger.assertWarehouse('warehouse_id', input.warehouse_id);
        const where = {
            archivedAt: null,
            status: 'active',
            type: { not: 'service' },
            ...(input.scope === 'full'
                ? { balances: { some: { warehouseId: input.warehouse_id } } }
                : {
                    OR: [
                        ...(input.item_ids.length ? [{ id: { in: input.item_ids } }] : []),
                        ...(input.category_id ? [{ categoryId: input.category_id }] : []),
                    ],
                }),
        };
        const items = await this.db.tx.item.findMany({ where, orderBy: [{ code: 'asc' }], take: 5000 });
        if (input.scope === 'partial') {
            const found = new Set(items.map((i) => i.id));
            const missing = input.item_ids.findIndex((id) => !found.has(id));
            if (missing >= 0)
                throw (0, records_1.fieldInvalid)(`item_ids.${missing}`, 'Choose an active stock item');
        }
        if (!items.length) {
            throw (0, records_1.fieldInvalid)(input.scope === 'full' ? 'warehouse_id' : 'item_ids', input.scope === 'full' ? 'This warehouse holds no stock to count' : 'No items to count');
        }
        const balances = await this.db.tx.stockBalance.findMany({
            where: { warehouseId: input.warehouse_id, itemId: { in: items.map((i) => i.id) } },
        });
        const onHand = new Map(balances.map((b) => [b.itemId, new db_1.Decimal(b.quantity)]));
        const document = await this.ledger.document({
            kind: 'count',
            status: 'counting',
            warehouseId: input.warehouse_id,
            countScope: input.scope,
            blind: input.blind,
            reference: input.reference,
            note: input.note,
        }, items.map((i) => ({
            itemId: i.id,
            unitId: i.unitId,
            factor: new db_1.Decimal(1),
            quantity: ZERO,
            baseQuantity: ZERO,
            unitCost: null,
            expectedQuantity: onHand.get(i.id) ?? ZERO,
        })));
        await this.audit('created', document, { scope: input.scope, items: items.length });
        return this.document(document.id);
    }
    /** Counted quantities in base units; an item that is not on the count yet is added to it. */
    async enterCounts(id, ifMatch, input) {
        const current = await this.open(id, 'count', ifMatch, ['counting']);
        const lines = await this.linesOf(id);
        const lineOf = new Map(lines.map((l) => [l.itemId, l]));
        const items = await this.ledger.items(input.lines.map((l) => l.item_id));
        const errors = [];
        input.lines.forEach((l, i) => {
            const item = items.get(l.item_id);
            if (!item || item.archivedAt || item.type === 'service') {
                errors.push({ field: `lines.${i}.item_id`, message: 'Choose an active stock item' });
            }
            else if (l.counted_quantity !== null &&
                (l.counted_quantity.split('.')[1] ?? '').length > item.unit.decimals) {
                errors.push({
                    field: `lines.${i}.counted_quantity`,
                    message: `${item.unit.name} allows ${item.unit.decimals} decimal place(s)`,
                });
            }
        });
        if (errors.length)
            throw new problem_1.ProblemException('validation_failed', undefined, { errors });
        const added = [];
        for (const l of input.lines) {
            const line = lineOf.get(l.item_id);
            if (line) {
                await this.db.tx.stockDocumentLine.updateMany({
                    where: { id: line.id },
                    data: { countedQuantity: l.counted_quantity },
                });
            }
            else if (l.counted_quantity !== null) {
                const item = items.get(l.item_id);
                added.push({
                    itemId: item.id,
                    unitId: item.unitId,
                    factor: new db_1.Decimal(1),
                    quantity: ZERO,
                    baseQuantity: ZERO,
                    unitCost: null,
                    expectedQuantity: await this.ledger.onHand(item.id, current.warehouseId),
                });
            }
        }
        if (added.length) {
            await this.ledger.lines(id, added);
            for (const l of input.lines) {
                if (!lineOf.has(l.item_id) && l.counted_quantity !== null) {
                    await this.db.tx.stockDocumentLine.updateMany({
                        where: { documentId: id, itemId: l.item_id },
                        data: { countedQuantity: l.counted_quantity },
                    });
                }
            }
        }
        await this.bump(current, {});
        await this.audit('counted', current, { lines: input.lines.length });
        return this.document(id);
    }
    /** Counting is over: reviewers see the differences and post them. */
    async finishCount(id, ifMatch) {
        const current = await this.open(id, 'count', ifMatch, ['counting']);
        const counted = await this.db.tx.stockDocumentLine.count({
            where: { documentId: id, countedQuantity: { not: null } },
        });
        if (!counted)
            throw new problem_1.ProblemException('conflict', 'Nothing has been counted yet');
        await this.bump(current, { status: 'counted' });
        await this.audit('finished', current, null);
        return this.document(id);
    }
    /**
     * Posts each difference (counted − expected) against today's stock, so movements made while
     * counting are kept: more is added at the average cost (else the item's purchase price), less
     * is taken at the average cost.
     */
    async postCount(id, ifMatch) {
        const current = await this.open(id, 'count', ifMatch, ['counted']);
        const lines = (await this.linesOf(id)).filter((l) => l.countedQuantity !== null);
        const items = await this.ledger.items(lines.map((l) => l.itemId));
        const moves = [];
        const pairs = [];
        for (const [i, l] of lines.entries()) {
            const variance = new db_1.Decimal(l.countedQuantity).minus(l.expectedQuantity ?? 0);
            const item = items.get(l.itemId);
            let cost = ZERO;
            if (variance.isNegative()) {
                cost = await this.ledger.outOf(item, current.warehouseId, variance.abs(), `lines.${i}.counted_quantity`);
            }
            else if (variance.isPositive()) {
                cost =
                    (await this.ledger.averageCost(l.itemId, current.warehouseId)) ??
                        new db_1.Decimal(item.purchasePrice ?? 0);
                await this.ledger.into(l.itemId, current.warehouseId, variance, cost);
            }
            await this.db.tx.stockDocumentLine.updateMany({
                where: { id: l.id },
                data: {
                    quantity: variance.toFixed(),
                    baseQuantity: variance.toFixed(),
                    unitCost: cost.toFixed(),
                },
            });
            if (!variance.isZero()) {
                moves.push({
                    kind: 'count',
                    itemId: l.itemId,
                    warehouseId: current.warehouseId,
                    quantity: variance,
                    unitCost: cost,
                    reference: current.number,
                    note: null,
                });
                pairs.push([variance, cost]);
            }
        }
        await this.ledger.moves(id, moves);
        await this.posted(current, value(pairs));
        return this.document(id);
    }
    /** A transfer or adjustment still in draft, or a count not yet posted, is cancelled. */
    async cancel(id, kind, ifMatch) {
        const allowed = kind === 'count'
            ? ['counting', 'counted']
            : kind === 'adjustment'
                ? ['draft', 'submitted', 'approved']
                : ['draft'];
        const current = await this.open(id, kind, ifMatch, allowed);
        await this.bump(current, { status: 'cancelled' });
        await this.audit('cancelled', current, null);
        return this.document(id);
    }
    // ───────────────────────────────────── helpers ─────────────────────────────────────
    async documentById(id, kind) {
        (0, records_1.assertId)(id);
        const row = await this.db.tx.stockDocument.findFirst({
            where: { id, ...(kind ? { kind } : {}) },
        });
        if (!row)
            throw new problem_1.ProblemException('not_found');
        return row;
    }
    /** The document, at the version read, in one of the statuses the step starts from. */
    async open(id, kind, ifMatch, statuses) {
        const row = await this.documentById(id, kind);
        (0, etag_1.assertIfMatch)(ifMatch, row.version);
        if (!statuses.includes(row.status)) {
            throw new problem_1.ProblemException('conflict', `This ${kind} is ${row.status}; that cannot be done now`);
        }
        return row;
    }
    async bump(current, data) {
        const { count } = await this.db.tx.stockDocument.updateMany({
            where: { id: current.id, version: current.version },
            data: { ...data, updatedBy: this.records.access().membershipId, version: { increment: 1 } },
        });
        if (count !== 1) {
            throw new problem_1.ProblemException('precondition_failed', 'The record was changed by someone else; reload it');
        }
    }
    async posted(current, worth) {
        await this.bump(current, {
            status: 'posted',
            value: worth.toFixed(),
            postedAt: new Date(),
            postedBy: this.records.access().membershipId,
        });
        await this.audit('posted', current, { value: worth.toFixed() });
    }
    linesOf(documentId) {
        return this.db.tx.stockDocumentLine.findMany({
            where: { documentId },
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        });
    }
    async replaceLines(documentId, lines) {
        await this.db.tx.stockDocumentLine.deleteMany({ where: { documentId } });
        await this.ledger.lines(documentId, lines);
    }
    async unitsOf(lines) {
        const rows = await this.db.tx.unit.findMany({
            where: { id: { in: [...new Set(lines.map((l) => l.unitId))] } },
        });
        return new Map(rows.map((u) => [u.id, u]));
    }
    /** Items saved on a draft may have been archived or deactivated since. */
    assertMovable(lines, items) {
        const errors = lines.flatMap((l, i) => {
            const item = items.get(l.itemId);
            return !item || item.archivedAt || item.status !== 'active'
                ? [{ field: `lines.${i}.item_id`, message: 'This item is no longer active' }]
                : [];
        });
        if (errors.length)
            throw new problem_1.ProblemException('validation_failed', undefined, { errors });
    }
    async transferLines(input) {
        await this.ledger.assertWarehouse('from_warehouse_id', input.from_warehouse_id);
        await this.ledger.assertWarehouse('to_warehouse_id', input.to_warehouse_id);
        const items = await this.ledger.items(input.lines.map((l) => l.item_id));
        const lines = this.ledger.resolve(input.lines, items);
        return lines.map((l, i) => ({
            itemId: l.item_id,
            unitId: l.unit_id,
            factor: l.factor,
            quantity: l.quantity,
            baseQuantity: l.base_quantity,
            unitCost: null,
            note: input.lines[i].note,
        }));
    }
    async adjustmentLines(input) {
        await this.ledger.assertWarehouse('warehouse_id', input.warehouse_id);
        const items = await this.ledger.items(input.lines.map((l) => l.item_id));
        const lines = this.ledger.resolve(input.lines, items);
        return lines.map((l, i) => ({
            itemId: l.item_id,
            unitId: l.unit_id,
            factor: l.factor,
            quantity: l.quantity,
            baseQuantity: l.base_quantity,
            unitCost: l.unit_cost,
            note: input.lines[i].note,
        }));
    }
    async adjustmentValue(warehouseId, lines) {
        const pairs = [];
        for (const l of lines) {
            const cost = l.unitCost !== null && !new db_1.Decimal(l.baseQuantity).isNegative()
                ? new db_1.Decimal(l.unitCost)
                : await this.ledger.averageCost(l.itemId, warehouseId);
            pairs.push([new db_1.Decimal(l.baseQuantity), cost]);
        }
        return value(pairs);
    }
    /** The company's setting inventory.adjustment_approval_value, else the default. */
    async approvalValue() {
        const setting = await this.db.tx.setting.findFirst({
            where: { scopeType: 'company', moduleKey: 'inventory', key: 'adjustment_approval_value' },
        });
        const raw = setting?.value;
        return typeof raw === 'number' || (typeof raw === 'string' && /^\d+(\.\d+)?$/.test(raw))
            ? new db_1.Decimal(raw)
            : exports.DEFAULT_APPROVAL_VALUE;
    }
    async audit(action, document, after) {
        await this.records.audit(`stock_${document.kind}.${action}`, 'stock_document', document.id, null, {
            number: document.number,
            ...(after ?? {}),
        });
    }
    async warehouses(rows) {
        const ids = [
            ...new Set(rows.flatMap((r) => [r.warehouseId, ...(r.toWarehouseId ? [r.toWarehouseId] : [])])),
        ];
        const found = await this.db.tx.warehouse.findMany({
            where: { id: { in: ids } },
            select: refSelect,
        });
        return new Map(found.map((w) => [w.id, w]));
    }
    summary(r, lines, warehouses) {
        return {
            id: r.id,
            number: r.number,
            kind: r.kind,
            status: r.status,
            warehouse: warehouses.get(r.warehouseId),
            to_warehouse: r.toWarehouseId ? (warehouses.get(r.toWarehouseId) ?? null) : null,
            reason: r.reason,
            reference: r.reference,
            lines,
            value: this.records.can(COSTS) ? (0, records_1.moneyText)(r.value) : null,
            created_at: r.createdAt.toISOString(),
            posted_at: r.postedAt?.toISOString() ?? null,
            version: r.version,
        };
    }
    async detail(r) {
        const lines = await this.db.tx.stockDocumentLine.findMany({
            where: { documentId: r.id },
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
            include: {
                item: { select: { ...refSelect, unit: { select: refSelect } } },
                unit: { select: refSelect },
            },
        });
        const warehouses = await this.warehouses([r]);
        const names = await this.records.memberNames([
            r.createdBy,
            r.submittedBy,
            r.approvedBy,
            r.dispatchedBy,
            r.receivedBy,
            r.postedBy,
        ]);
        const costs = this.records.can(COSTS);
        // Blind counts: counters do not see what the system expects until the count is posted.
        const hideExpected = r.kind === 'count' &&
            r.blind &&
            r.status !== 'posted' &&
            !this.records.can('inventory.counts.post');
        const showCount = r.kind === 'count';
        return {
            ...this.summary(r, lines.length, warehouses),
            note: r.note,
            blind: r.blind,
            count_scope: r.countScope ?? null,
            document_lines: lines.map((l) => {
                const expected = l.expectedQuantity === null ? null : new db_1.Decimal(l.expectedQuantity);
                const counted = l.countedQuantity === null ? null : new db_1.Decimal(l.countedQuantity);
                const received = l.receivedQuantity === null ? null : new db_1.Decimal(l.receivedQuantity);
                return {
                    id: l.id,
                    item: { id: l.item.id, code: l.item.code, name: l.item.name },
                    unit: l.unit,
                    factor: (0, records_1.quantityText)(l.factor),
                    base_unit: l.item.unit,
                    quantity: (0, records_1.quantityText)(l.quantity),
                    base_quantity: (0, records_1.quantityText)(l.baseQuantity),
                    unit_cost: costs && l.unitCost !== null ? (0, records_1.moneyText)(l.unitCost) : null,
                    received_quantity: received === null ? null : (0, records_1.quantityText)(received),
                    short_quantity: received === null ? null : (0, records_1.quantityText)(new db_1.Decimal(l.baseQuantity).minus(received)),
                    expected_quantity: !showCount || hideExpected || expected === null ? null : (0, records_1.quantityText)(expected),
                    counted_quantity: counted === null ? null : (0, records_1.quantityText)(counted),
                    variance: !showCount || hideExpected || counted === null || expected === null
                        ? null
                        : (0, records_1.quantityText)(counted.minus(expected)),
                    note: l.note,
                };
            }),
            approval_threshold: r.kind === 'adjustment' ? (0, records_1.moneyText)(await this.approvalValue()) : null,
            decision_remark: r.decisionRemark,
            created_by: (0, records_1.ref)(r.createdBy, names),
            submitted_by: (0, records_1.ref)(r.submittedBy, names),
            approved_by: (0, records_1.ref)(r.approvedBy, names),
            dispatched_by: (0, records_1.ref)(r.dispatchedBy, names),
            dispatched_at: r.dispatchedAt?.toISOString() ?? null,
            received_by: (0, records_1.ref)(r.receivedBy, names),
            received_at: r.receivedAt?.toISOString() ?? null,
            posted_by: (0, records_1.ref)(r.postedBy, names),
        };
    }
};
exports.TransactionsService = TransactionsService;
exports.TransactionsService = TransactionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        records_1.Records,
        stock_ledger_1.StockLedger])
], TransactionsService);
//# sourceMappingURL=transactions.service.js.map