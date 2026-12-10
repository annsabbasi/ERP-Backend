"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SCHEDULES = exports.EVENTS_QUEUE = exports.SYSTEM_QUEUE = void 0;
exports.registerSchedules = registerSchedules;
/** Scheduled system work: outbox dispatch, expiries, reminders, scheduled changes. */
exports.SYSTEM_QUEUE = 'system';
/** Domain events published from the outbox (Part 10 §10.9.1); one job per event. */
exports.EVENTS_QUEUE = 'events';
/** Repeatable jobs on the system queue (BullMQ job schedulers). */
exports.SCHEDULES = {
    outboxDispatch: { id: 'outbox-dispatch', name: 'outbox.dispatch', every: 2_000 },
    // Expiries, reminders and scheduled entitlement changes plug in here from Stage 5 on.
    maintenanceTick: { id: 'maintenance-tick', name: 'maintenance.tick', every: 60_000 },
};
/**
 * Registers the schedules on the system queue. Upserting by id means every worker can call
 * this on start and there is still one scheduler per schedule. Finished runs are trimmed:
 * the outbox schedule alone runs 43,200 times a day.
 */
async function registerSchedules(system) {
    for (const schedule of Object.values(exports.SCHEDULES)) {
        await system.upsertJobScheduler(schedule.id, { every: schedule.every }, {
            name: schedule.name,
            opts: { removeOnComplete: { count: 100 }, removeOnFail: { count: 1_000 } },
        });
    }
}
//# sourceMappingURL=queues.js.map