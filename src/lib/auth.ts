import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { verifyPassword } from './password.mjs';
import { AdminAccount, findAccountById, findAccountByUsername, listAccounts } from './accounts';
import { AdminRole, AdminSession } from './types';

const COOKIE_NAME = 'aalam_session';
const SESSION_SECONDS = 12 * 60 * 60;
const MIN_SECRET_LENGTH = 32;

// Checked when the username is unknown, so a wrong username takes as long as a wrong password.
const DUMMY_HASH = `${'0'.repeat(32)}:${'0'.repeat(128)}`;

function getSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET || '';
  return secret.length >= MIN_SECRET_LENGTH ? secret : null;
}

export async function isLoginConfigured(): Promise<boolean> {
  return getSecret() !== null && (await listAccounts()).length > 0;
}

export async function checkLogin(username: string, password: string): Promise<AdminAccount | null> {
  const account = await findAccountByUsername(username);
  const passwordMatches = await verifyPassword(password, account?.passwordHash || DUMMY_HASH);
  return account && passwordMatches ? account : null;
}

/** Re-checks the password of someone already logged in, before a login change. */
export async function checkPassword(account: AdminAccount, password: string): Promise<boolean> {
  return verifyPassword(password, account.passwordHash);
}

// The username and password hash are part of the signature, so changing either one ends
// that account's sessions on every phone and computer.
function sign(payload: string, account: AdminAccount, secret: string): string {
  return createHmac('sha256', secret)
    .update(`${payload}\n${account.username}\n${account.passwordHash}`)
    .digest('base64url');
}

export async function startSession(account: AdminAccount): Promise<void> {
  const secret = getSecret();
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is missing or too short');

  const expiresAt = Date.now() + SESSION_SECONDS * 1000;
  const payload = `${account.id}.${expiresAt}`;
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, `${payload}.${sign(payload, account, secret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_SECONDS
  });
}

export async function endSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/** The logged-in account, re-read from storage so a changed login is seen at once. */
export async function getSessionAccount(): Promise<{ account: AdminAccount; expiresAt: number } | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  const secret = getSecret();
  if (!token || !secret) return null;

  const [accountId, expiresText, signature] = token.split('.');
  if (!accountId || !expiresText || !signature) return null;
  const expiresAt = Number(expiresText);
  if (!(expiresAt > Date.now())) return null;

  const account = await findAccountById(accountId);
  if (!account) return null;

  const expected = Buffer.from(sign(`${accountId}.${expiresText}`, account, secret));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

  return { account, expiresAt };
}

export async function getSession(): Promise<AdminSession | null> {
  const found = await getSessionAccount();
  if (!found) return null;
  const { account, expiresAt } = found;
  return { accountId: account.id, username: account.username, role: account.role, expiresAt };
}

export const UNREACHABLE = "Kuusaan deetaa yeroof hin argamne. Daqiiqaa muraasa booda irra deebi'aa yaalaa (The database cannot be reached right now. Try again in a few minutes).";

/** Call first in every protected API handler: `const denied = await denyUnless('SUPER_ADMIN'); if (denied) return denied;` */
export async function denyUnless(...allowed: AdminRole[]): Promise<NextResponse | null> {
  let session: AdminSession | null;
  try {
    session = await getSession();
  } catch (err) {
    console.error('Could not check the login:', err);
    return NextResponse.json({ error: UNREACHABLE }, { status: 503 });
  }
  if (!session) {
    return NextResponse.json({ error: 'Maaloo dura seenaa (Please log in).' }, { status: 401 });
  }
  if (!allowed.includes(session.role)) {
    return NextResponse.json({ error: 'Hayyama hin qabdani (Access restricted).' }, { status: 403 });
  }
  return null;
}
