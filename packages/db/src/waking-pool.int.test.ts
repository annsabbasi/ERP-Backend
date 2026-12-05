import net from 'node:net';
import { beforeAll, describe, expect, it } from 'vitest';
import { prepareTestDatabase } from './testing';
import { isDatabaseWaking, WakingPool } from './waking-pool';

// A sleeping database (the test server's, ADR 0011) refuses connections until it is up. Here a
// proxy in front of the test database plays that part: nothing listens on its port at first,
// then it starts forwarding. The pool must wait for it instead of failing the first request.

let target: URL;

/** A port that refuses connections now and forwards to the database after `delayMs`. */
async function sleepingDatabase(delayMs: number) {
  const free = net.createServer();
  await new Promise<void>((resolve) => free.listen(0, '127.0.0.1', resolve));
  const port = (free.address() as net.AddressInfo).port;
  await new Promise<void>((resolve) => free.close(() => resolve()));
  const proxy = net.createServer((socket) => {
    const upstream = net.connect(Number(target.port || 5432), target.hostname);
    socket.pipe(upstream).pipe(socket);
    socket.on('error', () => upstream.destroy());
    upstream.on('error', () => socket.destroy());
  });
  const timer = setTimeout(() => proxy.listen(port, '127.0.0.1'), delayMs);
  const url = new URL(target.toString());
  url.hostname = '127.0.0.1';
  url.port = String(port);
  return {
    url: url.toString(),
    close: () => {
      clearTimeout(timer);
      return new Promise<void>((resolve) => proxy.close(() => resolve()));
    },
  };
}

beforeAll(async () => {
  const db = await prepareTestDatabase('erp_test_waking_pool');
  target = new URL(db.ownerUrl);
  target.searchParams.delete('schema');
}, 120_000);

describe('a database that is still waking', () => {
  it('is waited for: the first query succeeds once it is up', async () => {
    const database = await sleepingDatabase(1_500);
    const pool = new WakingPool({ connectionString: database.url, max: 1 }, 15_000, 250);
    try {
      const started = Date.now();
      const { rows } = await pool.query('SELECT 1 AS one');
      expect(rows).toEqual([{ one: 1 }]);
      expect(Date.now() - started).toBeGreaterThanOrEqual(1_000);
    } finally {
      await pool.end();
      await database.close();
    }
  }, 30_000);

  it('gives up after its patience with the error it last had', async () => {
    const database = await sleepingDatabase(60_000);
    const pool = new WakingPool({ connectionString: database.url, max: 1 }, 1_200, 300);
    try {
      const started = Date.now();
      const error = await pool.query('SELECT 1').catch((e: unknown) => e);
      expect(isDatabaseWaking(error)).toBe(true);
      expect(Date.now() - started).toBeGreaterThanOrEqual(900);
    } finally {
      await pool.end();
      await database.close();
    }
  }, 30_000);

  it('does not retry errors that waiting cannot fix', async () => {
    const wrong = new URL(target.toString());
    wrong.password = 'not-the-password';
    const pool = new WakingPool({ connectionString: wrong.toString(), max: 1 }, 15_000, 250);
    try {
      const started = Date.now();
      const error = (await pool.query('SELECT 1').catch((e: unknown) => e)) as { code?: string };
      expect(error.code).toBe('28P01');
      expect(Date.now() - started).toBeLessThan(5_000);
    } finally {
      await pool.end();
    }
  }, 30_000);

  it('tells waking errors from the others', () => {
    expect(isDatabaseWaking({ code: 'ECONNREFUSED' })).toBe(true);
    expect(isDatabaseWaking({ code: '57P03' })).toBe(true);
    expect(isDatabaseWaking({ errors: [{ code: 'ETIMEDOUT' }, { code: 'ECONNREFUSED' }] })).toBe(
      true,
    );
    expect(isDatabaseWaking({ code: '28P01' })).toBe(false);
    expect(isDatabaseWaking({ code: '42P01' })).toBe(false);
    expect(isDatabaseWaking(null)).toBe(false);
  });
});
