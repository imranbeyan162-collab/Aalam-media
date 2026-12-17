import 'server-only';

const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

// Held in this server's memory, so on Vercel each running copy counts separately.
const attempts = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: Request): string {
  // Only Vercel's own header is trustworthy; elsewhere a visitor could fake it to dodge the limit.
  return (process.env.VERCEL && req.headers.get('x-real-ip')) || 'shared';
}

/**
 * Counts one password check for this visitor, before the slow check runs, so parallel guesses
 * cannot slip past the limit. Call refund() when the password was right.
 */
export function takePasswordAttempt(req: Request): { allowed: boolean; retryAfterSeconds: number; refund: () => void } {
  const now = Date.now();
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(key);
  }
  const key = getClientKey(req);
  const entry = attempts.get(key) || { count: 0, resetAt: now + WINDOW_MS };
  if (entry.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000), refund: () => {} };
  }
  entry.count += 1;
  attempts.set(key, entry);
  return { allowed: true, retryAfterSeconds: 0, refund: () => { entry.count = Math.max(0, entry.count - 1); } };
}

export function tooManyAttemptsMessage(retryAfterSeconds: number): string {
  return `Yaalii baay'ee! Daqiiqaa ${Math.ceil(retryAfterSeconds / 60)} booda irra deebi'aa yaalaa.`;
}
