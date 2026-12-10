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
exports.RateLimitService = exports.LIMITS = void 0;
const common_1 = require("@nestjs/common");
const problem_1 = require("../../common/problem");
const redis_service_1 = require("../redis/redis.service");
exports.LIMITS = {
    loginPerIp: { name: 'login-ip', max: 30, windowSeconds: 600 },
    mfaPerIp: { name: 'mfa-ip', max: 30, windowSeconds: 600 },
    refreshPerIp: { name: 'refresh-ip', max: 120, windowSeconds: 600 },
    forgotPerIp: { name: 'forgot-ip', max: 10, windowSeconds: 3600 },
    forgotPerEmail: { name: 'forgot-email', max: 3, windowSeconds: 3600 },
    linkPerIp: { name: 'link-ip', max: 20, windowSeconds: 3600 },
    stepUpPerSession: { name: 'step-up', max: 10, windowSeconds: 600 },
};
let RateLimitService = class RateLimitService {
    redis;
    constructor(redis) {
        this.redis = redis;
    }
    /** Counts one use; false when the limit is already used up. */
    async take(limit, subject) {
        const key = this.redis.key('rl', limit.name, subject);
        const [[, count], [, ttl]] = (await this.redis.client.multi().incr(key).ttl(key).exec());
        if (ttl < 0)
            await this.redis.client.expire(key, limit.windowSeconds);
        const retryAfter = ttl > 0 ? ttl : limit.windowSeconds;
        return { ok: count <= limit.max, remaining: Math.max(0, limit.max - count), retryAfter };
    }
    /** Throws 429 rate_limited when the limit is used up; sets the headers either way. */
    async enforce(limit, subject, response) {
        const result = await this.take(limit, subject);
        response?.setHeader('RateLimit-Limit', String(limit.max));
        response?.setHeader('RateLimit-Remaining', String(result.remaining));
        if (!result.ok) {
            response?.setHeader('Retry-After', String(result.retryAfter));
            throw new problem_1.ProblemException('rate_limited', `Try again in ${result.retryAfter} seconds`);
        }
    }
};
exports.RateLimitService = RateLimitService;
exports.RateLimitService = RateLimitService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService])
], RateLimitService);
//# sourceMappingURL=rate-limit.service.js.map