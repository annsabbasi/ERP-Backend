"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinksService = void 0;
const common_1 = require("@nestjs/common");
const problem_1 = require("../../common/problem");
const crypto_1 = require("./crypto");
let LinksService = class LinksService {
    /** Issues a link token valid for `minutes`; returns the raw token for the e-mail. */
    async issue(store, userId, kind, minutes) {
        const now = new Date();
        await store.t.linkToken.updateMany({
            where: { userId, usedAt: null, expiresAt: { gt: now } },
            data: { usedAt: now },
        });
        const raw = (0, crypto_1.randomToken)();
        await store.t.linkToken.create({
            data: {
                userId,
                kind,
                tokenHash: (0, crypto_1.sha256)(raw),
                expiresAt: new Date(now.getTime() + minutes * 60_000),
            },
        });
        return raw;
    }
    /** The link if it is unused, unexpired and of one of `kinds`; else 400 link_invalid. */
    async peek(store, raw, kinds) {
        const row = await store.t.linkToken.findUnique({ where: { tokenHash: (0, crypto_1.sha256)(raw) } });
        if (!row ||
            row.usedAt ||
            row.expiresAt <= new Date() ||
            !kinds.includes(row.kind)) {
            throw new problem_1.ProblemException('link_invalid');
        }
        return row;
    }
    /** Uses the link up; of two requests with the same link only one succeeds. */
    async consume(store, id) {
        const used = await store.t.linkToken.updateMany({
            where: { id, usedAt: null, expiresAt: { gt: new Date() } },
            data: { usedAt: new Date() },
        });
        if (used.count !== 1)
            throw new problem_1.ProblemException('link_invalid');
    }
};
exports.LinksService = LinksService;
exports.LinksService = LinksService = __decorate([
    (0, common_1.Injectable)()
], LinksService);
//# sourceMappingURL=links.service.js.map