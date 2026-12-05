import pg from 'pg';

// A connection pool that waits for a database that is still starting. A hosted database that
// sleeps when idle (the test server's, ADR 0011) refuses or times out the first connections
// while it wakes, and Postgres answers 57P03 "the database system is starting up"; without
// waiting, the first request after a quiet spell fails (a sign-in on the test server did, on
// 5 December 2026, one second before the database was ready). Other errors are not retried.

type ConnectCallback = Parameters<pg.Pool['connect']>[0];

const WAKING_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'EAI_AGAIN',
  '57P03', // cannot_connect_now: the database system is starting up
]);

/** Whether a connection error means the database is not up yet (worth trying again). */
export function isDatabaseWaking(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: unknown; errors?: unknown; message?: unknown };
  if (typeof e.code === 'string' && WAKING_CODES.has(e.code)) return true;
  // Node reports a refused IPv4 and IPv6 attempt together as an AggregateError.
  if (Array.isArray(e.errors)) return e.errors.some(isDatabaseWaking);
  return (
    typeof e.message === 'string' &&
    /timeout expired|Connection terminated unexpectedly/i.test(e.message)
  );
}

export class WakingPool extends pg.Pool {
  constructor(
    config: pg.PoolConfig,
    /** How long to keep trying while the database wakes. */
    private readonly patienceMs = 60_000,
    private readonly retryEveryMs = 1_000,
  ) {
    super(config);
  }

  override connect(): Promise<pg.PoolClient>;
  override connect(callback: ConnectCallback): void;
  override connect(callback?: ConnectCallback): Promise<pg.PoolClient> | void {
    const connected = this.connectWhenAwake();
    if (!callback) return connected;
    connected.then(
      (client) => callback(undefined, client, (release) => client.release(release)),
      (error: Error) => callback(error, undefined, () => undefined),
    );
  }

  private async connectWhenAwake(): Promise<pg.PoolClient> {
    const deadline = Date.now() + this.patienceMs;
    for (;;) {
      try {
        return await super.connect();
      } catch (error) {
        if (!isDatabaseWaking(error) || Date.now() + this.retryEveryMs > deadline) throw error;
        await new Promise((resolve) => setTimeout(resolve, this.retryEveryMs));
      }
    }
  }
}
