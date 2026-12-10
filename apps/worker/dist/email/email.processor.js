"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var EmailProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const contracts_1 = require("@erp/contracts");
const nodemailer_1 = require("nodemailer");
const templates_1 = require("./templates");
/**
 * Sends the e-mails the API queues (§10.9.2). SMTP to Mailpit locally (D4); the provider's SMTP
 * at go-live. A failure throws, so BullMQ retries with back-off (5 attempts).
 */
let EmailProcessor = EmailProcessor_1 = class EmailProcessor extends bullmq_1.WorkerHost {
    logger = new common_1.Logger(EmailProcessor_1.name);
    transport;
    get smtp() {
        this.transport ??= (0, nodemailer_1.createTransport)(process.env.MAIL_SMTP_URL ?? 'smtp://localhost:1025');
        return this.transport;
    }
    async process(job) {
        const email = contracts_1.EmailJobSchema.parse(job.data);
        const { subject, text, html, version } = (0, templates_1.render)(email.template, email.data);
        await this.smtp.sendMail({
            from: process.env.MAIL_FROM ?? 'ERP System <no-reply@erp.invalid>',
            to: email.to,
            subject,
            text,
            html,
            headers: { 'X-ERP-Template': version, 'Content-Language': 'en' },
        });
        // The address is personal data: the log names the template and job only (§10.15).
        this.logger.log(`sent ${version} (job ${job.id})`);
    }
};
exports.EmailProcessor = EmailProcessor;
exports.EmailProcessor = EmailProcessor = EmailProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(contracts_1.EMAIL_QUEUE)
], EmailProcessor);
//# sourceMappingURL=email.processor.js.map