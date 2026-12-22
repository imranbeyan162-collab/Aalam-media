import 'server-only';
import postgres from 'postgres';

let client: postgres.Sql | null = null;

/** The database Vercel connects to the project (Neon), or null when none is connected yet. */
export function getSql(): postgres.Sql | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  // Neon's pooled address shares connections between requests, so prepared statements are
  // turned off and each server copy keeps at most two connections, as Neon advises.
  // After a failed connection it tries again within a second; the library's own wait grows to 20.
  const backoff = (retries: number) => Math.min(3 ** retries / 100, 1);
  client ??= postgres(url, { prepare: false, max: 2, idle_timeout: 20, connect_timeout: 10, backoff });
  return client;
}
