"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var MailerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailerService = void 0;
const common_1 = require("@nestjs/common");
const contracts_1 = require("@erp/contracts");
const bullmq_1 = require("bullmq");
const redis_connection_1 = require("../../common/redis-connection");
/**
 * Puts e-mails on the worker's `email` queue, which renders and sends them with retries
 * (§10.9.2). The queue opens on first use, so the OpenAPI build needs no Redis. Callers send
 * after their transaction commits; a failure to queue is logged and never shown to the user,
 * who can ask again.
 */
let MailerService = MailerService_1 = class MailerService {
    logger = new common_1.Logger(MailerService_1.name);
    queue;
    get emails() {
        if (!this.queue) {
            this.queue = new bullmq_1.Queue(contracts_1.EMAIL_QUEUE, {
                connection: (0, redis_connection_1.redisConnection)(),
                prefix: process.env.QUEUE_PREFIX ?? 'bull',
            });
        }
        return this.queue;
    }
    async send(job) {
        const data = contracts_1.EmailJobSchema.parse(job);
        try {
            await this.emails.add(data.template, data, {
                attempts: 5,
                backoff: { type: 'exponential', delay: 2_000 },
                removeOnComplete: 1_000,
                removeOnFail: 5_000,
            });
        }
        catch (error) {
            this.logger.error(`could not queue the ${data.template} e-mail: ${error.message}`);
        }
    }
    async onModuleDestroy() {
        await this.queue?.close();
    }
};
exports.MailerService = MailerService;
exports.MailerService = MailerService = MailerService_1 = __decorate([
    (0, common_1.Injectable)()
], MailerService);
//# sourceMappingURL=mailer.service.js.map