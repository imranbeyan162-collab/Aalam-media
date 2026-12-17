import 'server-only';
import postgres from 'postgres';

let client: postgres.Sql | null = null;

/** The database Vercel connects to the project (Neon), or null when none is connected yet. */
export function getSql(): postgres.Sql | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  // Neon's pooled address shares connections between requests, so prepared statements are
  // turned off and each server copy keeps at most two connections, as Neon advises.
  client ??= postgres(url, { prepare: false, max: 2, idle_timeout: 20, connect_timeout: 10 });
  return client;
}
