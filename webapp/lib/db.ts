import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

// Один маленький пул на инстанс функции: в serverless много инстансов,
// поэтому держим 3 соединения и просим строку пула (pgbouncer) у провайдера.
export const pool: Pool =
  globalThis.__pgPool ??
  (globalThis.__pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 5_000,
    ssl: /sslmode=disable|localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL ?? "")
      ? undefined
      : { rejectUnauthorized: false },
  }));

type Entry<T> = { at: number; v: T };
const store = new Map<string, Entry<unknown>>();

/** Крошечный TTL-кэш в памяти инстанса: повторные клики не ходят в БД. */
export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key) as Entry<T> | undefined;
  if (hit && Date.now() - hit.at < ttlMs) return hit.v;
  const v = await load();
  if (store.size > 2000) store.clear();
  store.set(key, { at: Date.now(), v });
  return v;
}
