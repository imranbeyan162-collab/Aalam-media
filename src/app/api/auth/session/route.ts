import { NextResponse } from 'next/server';
import { checkLogin, endSession, isLoginConfigured, startSession } from '@/lib/auth';

const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_INPUT_LENGTH = 200;

// Held in this server's memory, so on Vercel each running copy counts separately.
const attempts = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: Request): string {
  // Only Vercel's own header is trustworthy; elsewhere a visitor could fake it to dodge the limit.
  return (process.env.VERCEL && req.headers.get('x-real-ip')) || 'shared';
}

// Log in
export async function POST(req: Request) {
  if (!isLoginConfigured()) {
    console.error('Admin login is not set up: the ADMIN_* environment variables are missing (see README).');
    return NextResponse.json({ error: 'Seensi hin qophoofne (Login is not set up yet).' }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const username = body?.username;
  const password = body?.password;
  if (
    typeof username !== 'string' || typeof password !== 'string' ||
    !username || !password ||
    username.length > MAX_INPUT_LENGTH || password.length > MAX_INPUT_LENGTH
  ) {
    return NextResponse.json({ error: 'Maqaa fayyadamaa fi koodii iccitii galchaa.' }, { status: 400 });
  }

  const now = Date.now();
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(key);
  }
  const clientKey = getClientKey(req);
  const entry = attempts.get(clientKey) || { count: 0, resetAt: now + WINDOW_MS };
  if (entry.count >= MAX_ATTEMPTS) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return NextResponse.json(
      { error: `Yaalii baay'ee! Daqiiqaa ${Math.ceil(retryAfter / 60)} booda irra deebi'aa yaalaa.` },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    );
  }
  // Counted before the slow password check, so parallel guesses cannot slip past the limit.
  entry.count += 1;
  attempts.set(clientKey, entry);

  const account = await checkLogin(username, password);
  if (!account) {
    return NextResponse.json({ error: "Maqaan yookiin koodiin dogoggora! Irra deebi'aa yaalaa." }, { status: 401 });
  }

  entry.count -= 1;
  await startSession(account);
  return NextResponse.json({ success: true });
}

// Log out
export async function DELETE() {
  await endSession();
  return NextResponse.json({ success: true });
}
