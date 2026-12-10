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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var EventsProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsProcessor = exports.EVENT_HANDLERS = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const db_1 = require("@erp/db");
const database_1 = require("./database");
const queues_1 = require("./queues");
/** Handlers by event type. Modules register theirs as they arrive (Stage 2 on). */
exports.EVENT_HANDLERS = [];
/**
 * Runs every handler of an event inside the event's tenant (one transaction each, RLS on),
 * at most once per handler thanks to processed_events.
 */
let EventsProcessor = EventsProcessor_1 = class EventsProcessor extends bullmq_1.WorkerHost {
    db;
    logger = new common_1.Logger(EventsProcessor_1.name);
    constructor(db) {
        super();
        this.db = db;
    }
    async process(job) {
        const event = job.data;
        const handlers = exports.EVENT_HANDLERS.filter((h) => h.type === event.type);
        if (handlers.length === 0) {
            this.logger.debug(`event ${event.type} (${event.eventId}) has no handler`);
            return;
        }
        for (const handler of handlers) {
            const outcome = await (0, db_1.withTenant)(this.db, event.tenantId, (tx) => (0, db_1.runOnce)(tx, handler.consumer, event.eventId, () => handler.handle(event, tx)));
            if (!outcome.ran)
                this.logger.debug(`${handler.consumer} already handled ${event.eventId}`);
        }
    }
};
exports.EventsProcessor = EventsProcessor;
exports.EventsProcessor = EventsProcessor = EventsProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(queues_1.EVENTS_QUEUE),
    __param(0, (0, common_1.Inject)(database_1.APP_DB)),
    __metadata("design:paramtypes", [Object])
], EventsProcessor);
//# sourceMappingURL=events.processor.js.map