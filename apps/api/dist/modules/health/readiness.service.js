"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ReadinessService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReadinessService = void 0;
const common_1 = require("@nestjs/common");
const ioredis_1 = require("ioredis");
const pg_1 = require("pg");
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
const TIMEOUT_MS = 3000;
/**
 * Database and Redis checks for /health/ready. Connections are opened on the
 * first check, so /health and the tests never need either service.
 */
let ReadinessService = ReadinessService_1 = class ReadinessService {
    logger = new common_1.Logger(ReadinessService_1.name);
    pool;
    redis;
    async checkDatabase() {
        const url = process.env.DATABASE_URL;
        if (!url)
            return 'error';
        try {
            this.pool ??= new pg_1.Pool({
                connectionString: url,
                max: 1,
                connectionTimeoutMillis: TIMEOUT_MS,
                // Hosted databases use TLS with full certificate checks. DATABASE_CA_CERT
                // (PEM; line breaks may be written as \n) adds the provider's CA when it is
                // not in Node's built-in list, as with Supabase.
                ssl: LOCAL_HOSTS.has(new URL(url).hostname)
                    ? false
                    : { ca: process.env.DATABASE_CA_CERT?.replace(/\\n/g, '\n') || undefined },
            });
            await this.pool.query('SELECT 1');
            return 'ok';
        }
        catch (error) {
            this.logger.warn(`database check failed: ${error.message}`);
            return 'error';
        }
    }
    async checkRedis() {
        const url = process.env.REDIS_URL;
        if (!url)
            return 'error';
        try {
            this.redis ??= new ioredis_1.Redis(url, {
                lazyConnect: true,
                connectTimeout: TIMEOUT_MS,
                maxRetriesPerRequest: 1,
                // Railway's private network is IPv6
                family: 0,
            });
            if (this.redis.status === 'wait')
                await this.redis.connect();
            return (await this.redis.ping()) === 'PONG' ? 'ok' : 'error';
        }
        catch (error) {
            this.logger.warn(`redis check failed: ${error.message}`);
            return 'error';
        }
    }
    async onModuleDestroy() {
        await Promise.allSettled([this.pool?.end(), this.redis?.quit()]);
    }
};
exports.ReadinessService = ReadinessService;
exports.ReadinessService = ReadinessService = ReadinessService_1 = __decorate([
    (0, common_1.Injectable)()
], ReadinessService);
//# sourceMappingURL=readiness.service.js.map