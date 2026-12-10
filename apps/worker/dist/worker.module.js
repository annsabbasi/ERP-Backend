"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkerModule = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const contracts_1 = require("@erp/contracts");
const database_1 = require("./database");
const email_processor_1 = require("./email/email.processor");
const events_processor_1 = require("./events.processor");
const queues_1 = require("./queues");
const redis_connection_1 = require("./redis-connection");
const system_processor_1 = require("./system.processor");
let WorkerModule = class WorkerModule {
};
exports.WorkerModule = WorkerModule;
exports.WorkerModule = WorkerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            bullmq_1.BullModule.forRootAsync({
                useFactory: () => ({ connection: (0, redis_connection_1.redisConnection)() }),
            }),
            bullmq_1.BullModule.registerQueue({ name: queues_1.SYSTEM_QUEUE }, { name: queues_1.EVENTS_QUEUE }, { name: contracts_1.EMAIL_QUEUE }),
        ],
        providers: [...database_1.databaseProviders, system_processor_1.SystemProcessor, events_processor_1.EventsProcessor, email_processor_1.EmailProcessor],
    })
], WorkerModule);
//# sourceMappingURL=worker.module.js.map