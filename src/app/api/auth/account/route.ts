import { NextResponse } from 'next/server';
import { checkPassword, getSessionAccount, startSession } from '@/lib/auth';
import {
  canChangeLogins,
  findAccountById,
  listAccounts,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  updateAccount,
  USERNAME_PATTERN,
  UsernameTakenError
} from '@/lib/accounts';
import { takePasswordAttempt, tooManyAttemptsMessage } from '@/lib/attemptLimit';
import { hashPassword } from '@/lib/password.mjs';
import { AdminAccountSummary } from '@/lib/types';

const LOGGED_OUT = { error: 'Maaloo dura seenaa (Please log in).' };

// The logins this person may manage: the CEO sees both, the editor only their own.
export async function GET() {
  const found = await getSessionAccount();
  if (!found) return NextResponse.json(LOGGED_OUT, { status: 401 });
  const me = found.account;

  const visible = me.role === 'SUPER_ADMIN' ? await listAccounts() : [me];
  const accounts: AdminAccountSummary[] = visible.map(a => ({ id: a.id, role: a.role, username: a.username }));
  return NextResponse.json(
    { myAccountId: me.id, canChange: canChangeLogins(), accounts },
    { headers: { 'Cache-Control': 'private, no-store' } }
  );
}

// Change a username and/or password. Always needs the current password of the person logged in.
export async function PATCH(req: Request) {
  const found = await getSessionAccount();
  if (!found) return NextResponse.json(LOGGED_OUT, { status: 401 });
  const me = found.account;

  if (!canChangeLogins()) {
    return NextResponse.json(
      { error: 'Kuusaan odeeffannoo (database) hin jiru. Seensa jijjiiruun hin danda\'amu.' },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => null);
  const targetId = typeof body?.accountId === 'string' ? body.accountId : me.id;
  if (targetId !== me.id && me.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Hayyama hin qabdani (Access restricted).' }, { status: 403 });
  }
  const target = targetId === me.id ? me : await findAccountById(targetId);
  if (!target) return NextResponse.json({ error: 'Seensi kun hin jiru.' }, { status: 404 });

  const currentPassword = body?.currentPassword;
  const newUsername = typeof body?.newUsername === 'string' ? body.newUsername.trim() : '';
  const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
  if (typeof currentPassword !== 'string' || !currentPassword || currentPassword.length > MAX_PASSWORD_LENGTH) {
    return NextResponse.json({ error: 'Koodii keessan isa ammaa galchaa.' }, { status: 400 });
  }
  const usernameChanged = newUsername !== '' && newUsername !== target.username;
  if (!usernameChanged && !newPassword) {
    return NextResponse.json({ error: 'Wanti jijjiirame hin jiru (Nothing to change).' }, { status: 400 });
  }
  if (usernameChanged && !USERNAME_PATTERN.test(newUsername)) {
    return NextResponse.json(
      { error: 'Maqaan fayyadamaa qubee, lakkoofsa, . _ - qofa, 3 hanga 40 ta\'uu qaba.' },
      { status: 400 }
    );
  }
  if (newPassword && (newPassword.length < MIN_PASSWORD_LENGTH || newPassword.length > MAX_PASSWORD_LENGTH)) {
    return NextResponse.json(
      { error: `Koodiin haaraa yoo xiqqaate qubee/lakkoofsa ${MIN_PASSWORD_LENGTH} ta'uu qaba.` },
      { status: 400 }
    );
  }

  const attempt = takePasswordAttempt(req);
  if (!attempt.allowed) {
    return NextResponse.json(
      { error: tooManyAttemptsMessage(attempt.retryAfterSeconds) },
      { status: 429, headers: { 'Retry-After': String(attempt.retryAfterSeconds) } }
    );
  }
  if (!(await checkPassword(me, currentPassword))) {
    return NextResponse.json({ error: 'Koodiin ammaa (Current Password) dogoggora!' }, { status: 401 });
  }
  attempt.refund();

  try {
    const updated = await updateAccount(target.id, {
      username: usernameChanged ? newUsername : undefined,
      passwordHash: newPassword ? await hashPassword(newPassword) : undefined
    });
    // The change ends every session of that account. Keep the person who made it logged in.
    if (updated.id === me.id) await startSession(updated);
    return NextResponse.json({ success: true, username: updated.username });
  } catch (err) {
    if (err instanceof UsernameTakenError) {
      return NextResponse.json({ error: 'Maqaan kun duraan jira (Username already taken).' }, { status: 409 });
    }
    throw err;
  }
}
