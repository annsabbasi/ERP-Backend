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
var FeatureFlagsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeatureFlagsService = void 0;
exports.parseFlagOverrides = parseFlagOverrides;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
// Release flags (Part 03 §3.15): not entitlements, but switches that keep unfinished
// endpoints and screens hidden until their stage passes QA (ADR 0004).
const CACHE_MS = 30_000;
/**
 * FEATURE_FLAGS overrides the database for this process: "key=on,other=off". Values on,
 * true or 1 switch a flag on; anything else switches it off.
 */
function parseFlagOverrides(value) {
    const overrides = new Map();
    for (const part of (value ?? '').split(',')) {
        const [key, state] = part.split('=').map((s) => s.trim());
        if (key)
            overrides.set(key, ['on', 'true', '1'].includes((state ?? '').toLowerCase()));
    }
    return overrides;
}
let FeatureFlagsService = FeatureFlagsService_1 = class FeatureFlagsService {
    db;
    logger = new common_1.Logger(FeatureFlagsService_1.name);
    cache;
    constructor(db) {
        this.db = db;
    }
    /** Every known flag and whether it is on. Unknown flags are off. */
    async all() {
        const flags = new Map(await this.fromDatabase());
        for (const [key, on] of parseFlagOverrides(process.env.FEATURE_FLAGS))
            flags.set(key, on);
        return Object.fromEntries([...flags].sort(([a], [b]) => a.localeCompare(b)));
    }
    async isEnabled(key) {
        return (await this.all())[key] === true;
    }
    /** Clears the cache, for tests and after a flag is changed in the console. */
    reset() {
        this.cache = undefined;
    }
    async fromDatabase() {
        if (this.cache && Date.now() - this.cache.at < CACHE_MS)
            return this.cache.flags;
        try {
            const rows = await this.db.client.featureFlag.findMany({
                select: { key: true, enabled: true },
            });
            this.cache = { at: Date.now(), flags: new Map(rows.map((r) => [r.key, r.enabled])) };
        }
        catch (error) {
            // Fail closed: if the flags cannot be read, unfinished work stays hidden.
            this.logger.warn(`feature flags could not be read: ${error.message}`);
            return this.cache?.flags ?? new Map();
        }
        return this.cache.flags;
    }
};
exports.FeatureFlagsService = FeatureFlagsService;
exports.FeatureFlagsService = FeatureFlagsService = FeatureFlagsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], FeatureFlagsService);
//# sourceMappingURL=feature-flags.service.js.map