import 'server-only';
import { getSql } from './sql';
import { AdminAccountId, AdminRole } from './types';

export interface AdminAccount {
  id: AdminAccountId;
  role: AdminRole;
  username: string;
  passwordHash: string;
}

export const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,40}$/;
export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 200;

export class UsernameTakenError extends Error {}

// The logins made with scripts/create-admin-logins.mjs. Once a database is connected they are
// copied into it on first start, and from then on the database decides.
function accountsFromEnv(): AdminAccount[] {
  const accounts: AdminAccount[] = [
    {
      id: 'ceo',
      role: 'SUPER_ADMIN',
      username: process.env.ADMIN_CEO_USERNAME || '',
      passwordHash: process.env.ADMIN_CEO_PASSWORD_HASH || ''
    },
    {
      id: 'editor',
      role: 'ISLAMIC_EDUCATION_ADMIN',
      username: process.env.ADMIN_EDITOR_USERNAME || '',
      passwordHash: process.env.ADMIN_EDITOR_PASSWORD_HASH || ''
    }
  ];
  return accounts.filter(a => a.username && a.passwordHash);
}

let tableReady: Promise<void> | null = null;

function prepareTable(sql: NonNullable<ReturnType<typeof getSql>>): Promise<void> {
  tableReady ??= (async () => {
    await sql`
      create table if not exists admin_accounts (
        id text primary key,
        role text not null,
        username text not null,
        password_hash text not null,
        updated_at timestamptz not null default now()
      )`;
    await sql`create unique index if not exists admin_accounts_username_key on admin_accounts (lower(username))`;
    for (const a of accountsFromEnv()) {
      await sql`
        insert into admin_accounts (id, role, username, password_hash)
        values (${a.id}, ${a.role}, ${a.username}, ${a.passwordHash})
        on conflict do nothing`;
    }
  })().catch(err => {
    tableReady = null;
    throw err;
  });
  return tableReady;
}

type Row = { id: AdminAccountId; role: AdminRole; username: string; password_hash: string };
const toAccount = (r: Row): AdminAccount => ({ id: r.id, role: r.role, username: r.username, passwordHash: r.password_hash });

/** Logins can be changed in the admin only when a database is connected. */
export function canChangeLogins(): boolean {
  return getSql() !== null;
}

export async function listAccounts(): Promise<AdminAccount[]> {
  const sql = getSql();
  if (!sql) return accountsFromEnv();
  await prepareTable(sql);
  const rows = await sql<Row[]>`select id, role, username, password_hash from admin_accounts order by id`;
  return rows.map(toAccount);
}

export async function findAccountById(id: string): Promise<AdminAccount | null> {
  const sql = getSql();
  if (!sql) return accountsFromEnv().find(a => a.id === id) || null;
  await prepareTable(sql);
  const rows = await sql<Row[]>`select id, role, username, password_hash from admin_accounts where id = ${id}`;
  return rows[0] ? toAccount(rows[0]) : null;
}

export async function findAccountByUsername(username: string): Promise<AdminAccount | null> {
  const wanted = username.trim().toLowerCase();
  const sql = getSql();
  if (!sql) return accountsFromEnv().find(a => a.username.toLowerCase() === wanted) || null;
  await prepareTable(sql);
  const rows = await sql<Row[]>`select id, role, username, password_hash from admin_accounts where lower(username) = ${wanted}`;
  return rows[0] ? toAccount(rows[0]) : null;
}

export async function updateAccount(
  id: AdminAccountId,
  changes: { username?: string; passwordHash?: string }
): Promise<AdminAccount> {
  const sql = getSql();
  if (!sql) throw new Error('No database connected');
  await prepareTable(sql);
  try {
    const rows = await sql<Row[]>`
      update admin_accounts
      set username = ${changes.username ?? sql`username`},
          password_hash = ${changes.passwordHash ?? sql`password_hash`},
          updated_at = now()
      where id = ${id}
      returning id, role, username, password_hash`;
    if (!rows[0]) throw new Error(`No account ${id}`);
    return toAccount(rows[0]);
  } catch (err: any) {
    if (err?.code === '23505') throw new UsernameTakenError();
    throw err;
  }
}
