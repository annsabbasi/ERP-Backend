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
var SystemProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const database_1 = require("./database");
const outbox_dispatcher_1 = require("./outbox/outbox-dispatcher");
const queues_1 = require("./queues");
const redis_connection_1 = require("./redis-connection");
/**
 * Scheduled system work. On start it registers the repeatable jobs (BullMQ job schedulers,
 * one per id however many workers run) and then handles them as they come due.
 */
let SystemProcessor = SystemProcessor_1 = class SystemProcessor extends bullmq_1.WorkerHost {
    system;
    logger = new common_1.Logger(SystemProcessor_1.name);
    dispatcher;
    constructor(ops, system, events) {
        super();
        this.system = system;
        this.dispatcher = new outbox_dispatcher_1.OutboxDispatcher(ops, events);
    }
    async onApplicationBootstrap() {
        // Resolves only once the worker's Redis connection is up.
        await this.worker.waitUntilReady();
        await (0, queues_1.registerSchedules)(this.system);
        this.logger.log(`worker ready (queues: ${queues_1.SYSTEM_QUEUE}, ${queues_1.EVENTS_QUEUE}; schedules: ` +
            `${Object.values(queues_1.SCHEDULES)
                .map((s) => s.id)
                .join(', ')}; redis: ${(0, redis_connection_1.redisTarget)()})`);
    }
    async process(job) {
        switch (job.name) {
            case queues_1.SCHEDULES.outboxDispatch.name: {
                const published = await this.dispatcher.dispatchBatch();
                if (published > 0)
                    this.logger.log(`outbox: ${published} event(s) published`);
                return;
            }
            case queues_1.SCHEDULES.maintenanceTick.name:
                // Expiries, reminders and scheduled changes are added by the stages that need them.
                return;
            default:
                this.logger.warn(`job ${job.id} (${job.name}) has no handler`);
        }
    }
};
exports.SystemProcessor = SystemProcessor;
exports.SystemProcessor = SystemProcessor = SystemProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(queues_1.SYSTEM_QUEUE),
    __param(0, (0, common_1.Inject)(database_1.OPS_DB)),
    __param(1, (0, bullmq_1.InjectQueue)(queues_1.SYSTEM_QUEUE)),
    __param(2, (0, bullmq_1.InjectQueue)(queues_1.EVENTS_QUEUE)),
    __metadata("design:paramtypes", [Function, Function, Function])
], SystemProcessor);
//# sourceMappingURL=system.processor.js.map