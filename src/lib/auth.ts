import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { verifyPassword } from './password.mjs';
import { AdminRole, AdminSession } from './types';

const COOKIE_NAME = 'aalam_session';
const SESSION_SECONDS = 12 * 60 * 60;
const MIN_SECRET_LENGTH = 32;

// Checked when the username is unknown, so a wrong username takes as long as a wrong password.
const DUMMY_HASH = `${'0'.repeat(32)}:${'0'.repeat(128)}`;

interface AdminAccount {
  username: string;
  passwordHash: string;
  role: AdminRole;
}

// Accounts come from environment variables (see README) until they move to the database.
function getAccounts(): AdminAccount[] {
  const accounts: AdminAccount[] = [
    {
      username: process.env.ADMIN_CEO_USERNAME || '',
      passwordHash: process.env.ADMIN_CEO_PASSWORD_HASH || '',
      role: 'SUPER_ADMIN'
    },
    {
      username: process.env.ADMIN_EDITOR_USERNAME || '',
      passwordHash: process.env.ADMIN_EDITOR_PASSWORD_HASH || '',
      role: 'ISLAMIC_EDUCATION_ADMIN'
    }
  ];
  return accounts.filter(a => a.username && a.passwordHash);
}

function getSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET || '';
  return secret.length >= MIN_SECRET_LENGTH ? secret : null;
}

export function isLoginConfigured(): boolean {
  return getSecret() !== null && getAccounts().length > 0;
}

export async function checkLogin(username: string, password: string): Promise<AdminAccount | null> {
  const wanted = username.trim().toLowerCase();
  const account = getAccounts().find(a => a.username.toLowerCase() === wanted);
  const passwordMatches = await verifyPassword(password, account?.passwordHash || DUMMY_HASH);
  return account && passwordMatches ? account : null;
}

// The password hash is part of the signature, so changing a password ends that account's sessions.
function sign(payload: string, account: AdminAccount, secret: string): string {
  return createHmac('sha256', secret)
    .update(`${payload}\n${account.username}\n${account.passwordHash}`)
    .digest('base64url');
}

export async function startSession(account: AdminAccount): Promise<void> {
  const secret = getSecret();
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is missing or too short');

  const expiresAt = Date.now() + SESSION_SECONDS * 1000;
  const payload = `${account.role}.${expiresAt}`;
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

export async function getSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  const secret = getSecret();
  if (!token || !secret) return null;

  const [role, expiresText, signature] = token.split('.');
  const account = getAccounts().find(a => a.role === role);
  if (!account || !expiresText || !signature) return null;

  const expected = Buffer.from(sign(`${role}.${expiresText}`, account, secret));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

  const expiresAt = Number(expiresText);
  if (!(expiresAt > Date.now())) return null;

  return { username: account.username, role: account.role, expiresAt };
}

/** Call first in every protected API handler: `const denied = await denyUnless('SUPER_ADMIN'); if (denied) return denied;` */
export async function denyUnless(...allowed: AdminRole[]): Promise<NextResponse | null> {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Maaloo dura seenaa (Please log in).' }, { status: 401 });
  }
  if (!allowed.includes(session.role)) {
    return NextResponse.json({ error: 'Hayyama hin qabdani (Access restricted).' }, { status: 403 });
  }
  return null;
}
