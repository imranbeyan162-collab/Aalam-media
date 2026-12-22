import { NextResponse } from 'next/server';
import { checkLogin, endSession, isLoginConfigured, startSession, UNREACHABLE } from '@/lib/auth';
import { takePasswordAttempt, tooManyAttemptsMessage } from '@/lib/attemptLimit';

const MAX_INPUT_LENGTH = 200;

export async function POST(req: Request) {
  try {
    return await logIn(req);
  } catch (err) {
    console.error('Login failed:', err);
    return NextResponse.json({ error: UNREACHABLE }, { status: 503 });
  }
}

async function logIn(req: Request) {
  if (!(await isLoginConfigured())) {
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

  const attempt = takePasswordAttempt(req);
  if (!attempt.allowed) {
    return NextResponse.json(
      { error: tooManyAttemptsMessage(attempt.retryAfterSeconds) },
      { status: 429, headers: { 'Retry-After': String(attempt.retryAfterSeconds) } }
    );
  }

  const account = await checkLogin(username, password);
  if (!account) {
    return NextResponse.json({ error: "Maqaan yookiin koodiin dogoggora! Irra deebi'aa yaalaa." }, { status: 401 });
  }

  attempt.refund();
  await startSession(account);
  return NextResponse.json({ success: true });
}

// Log out
export async function DELETE() {
  await endSession();
  return NextResponse.json({ success: true });
}
