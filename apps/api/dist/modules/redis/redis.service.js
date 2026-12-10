"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisModule = exports.RedisService = void 0;
const common_1 = require("@nestjs/common");
const ioredis_1 = require("ioredis");
/**
 * The API's Redis connection (rate limits, MFA challenges), opened on first use so /health and
 * the OpenAPI build need no Redis. Keys carry REDIS_KEY_PREFIX, so tests never touch the keys
 * of a local API running beside them.
 */
let RedisService = class RedisService {
    redis;
    prefix = process.env.REDIS_KEY_PREFIX ?? 'erp:';
    get client() {
        if (!this.redis) {
            const url = process.env.REDIS_URL;
            if (!url)
                throw new Error('REDIS_URL is not set');
            // Railway's private network is IPv6 (family 0 = either).
            this.redis = new ioredis_1.Redis(url, { family: 0, maxRetriesPerRequest: 2, lazyConnect: false });
        }
        return this.redis;
    }
    key(...parts) {
        return `${this.prefix}${parts.join(':')}`;
    }
    async onModuleDestroy() {
        await this.redis?.quit().catch(() => undefined);
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = __decorate([
    (0, common_1.Injectable)()
], RedisService);
let RedisModule = class RedisModule {
};
exports.RedisModule = RedisModule;
exports.RedisModule = RedisModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({ providers: [RedisService], exports: [RedisService] })
], RedisModule);
//# sourceMappingURL=redis.service.js.map