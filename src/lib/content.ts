import 'server-only';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import postgres from 'postgres';
import { getSql } from './sql';
import { initialArticles, initialEducationLessons } from './data/seed';
import { Article, EducationLesson, MediaItem } from './types';

// Everything the newsroom publishes lives in one table, one row per story, lesson or gallery photo.
type ContentTypes = { article: Article; lesson: EducationLesson; photo: MediaItem };
export type ContentKind = keyof ContentTypes;

export class NoDatabaseError extends Error {}

const isVisible: { [K in ContentKind]: (item: ContentTypes[K]) => boolean } = {
  article: a => a.status === 'PUBLISHED',
  lesson: l => l.published !== false,
  photo: p => p.published !== false
};
const sortDate: { [K in ContentKind]: (item: ContentTypes[K]) => string } = {
  article: a => a.publishedAt,
  lesson: l => l.publishedAt,
  photo: p => p.createdAt
};

// The stories and lessons that ship with the site.
const BUILT_IN: { [K in ContentKind]: ContentTypes[K][] } = {
  article: initialArticles,
  lesson: initialEducationLessons,
  photo: []
};

let ready: Promise<void> | null = null;

// Creates the tables and copies the built-in stories and lessons in, once. The marker row keeps
// a deleted story from coming back, and the lock keeps two servers from doing this at the same time.
function prepare(sql: postgres.Sql): Promise<void> {
  ready ??= sql.begin(async tx => {
    await tx`select pg_advisory_xact_lock(72110001)`;
    await tx`create table if not exists site_setup (step text primary key, done_at timestamptz not null default now())`;
    await tx`
      create table if not exists site_content (
        kind text not null,
        id text not null,
        data jsonb not null,
        visible boolean not null,
        sort_at timestamptz not null,
        updated_at timestamptz not null default now(),
        primary key (kind, id)
      )`;
    await tx`
      create table if not exists site_photos (
        file text primary key,
        mime text not null,
        bytes bytea not null,
        created_at timestamptz not null default now()
      )`;
    const first = await tx`insert into site_setup (step) values ('built-in-content') on conflict do nothing returning step`;
    if (first.length === 0) return;
    for (const kind of ['article', 'lesson'] as const) {
      for (const item of BUILT_IN[kind]) await insertRow(tx, kind, item);
    }
  }).then(() => undefined, err => {
    ready = null;
    throw err;
  });
  return ready;
}

async function insertRow<K extends ContentKind>(sql: postgres.Sql | postgres.TransactionSql, kind: K, item: ContentTypes[K]) {
  return sql`
    insert into site_content (kind, id, data, visible, sort_at)
    values (${kind}, ${item.id}, ${sql.json(item as any)}, ${isVisible[kind](item)}, ${sortDate[kind](item)})
    on conflict do nothing
    returning id`;
}

async function connect(): Promise<postgres.Sql> {
  const sql = getSql();
  if (!sql) throw new NoDatabaseError();
  await prepare(sql);
  return sql;
}

/** Newest first. Without a database (local development) this is the built-in content. */
export async function listContent<K extends ContentKind>(kind: K, options: { hidden?: boolean } = {}): Promise<ContentTypes[K][]> {
  if (!getSql()) {
    return BUILT_IN[kind]
      .filter(item => options.hidden || isVisible[kind](item))
      .sort((a, b) => sortDate[kind](b).localeCompare(sortDate[kind](a)));
  }
  const sql = await connect();
  const rows = await sql<{ data: ContentTypes[K] }[]>`
    select data from site_content
    where kind = ${kind} and (visible or ${!!options.hidden})
    order by sort_at desc, id desc`;
  return rows.map(r => r.data);
}

export async function getContent<K extends ContentKind>(kind: K, id: string): Promise<ContentTypes[K] | null> {
  const sql = await connect();
  const rows = await sql<{ data: ContentTypes[K] }[]>`select data from site_content where kind = ${kind} and id = ${id}`;
  return rows[0]?.data ?? null;
}

/** Adds a new item. Returns false, changing nothing, when that id is already saved. */
export async function addContent<K extends ContentKind>(kind: K, item: ContentTypes[K]): Promise<boolean> {
  const rows = await insertRow(await connect(), kind, item);
  if (rows.length > 0) refreshSite();
  return rows.length > 0;
}

export async function updateContent<K extends ContentKind>(kind: K, item: ContentTypes[K]): Promise<void> {
  const sql = await connect();
  await sql`
    update site_content
    set data = ${sql.json(item as any)}, visible = ${isVisible[kind](item)}, sort_at = ${sortDate[kind](item)}, updated_at = now()
    where kind = ${kind} and id = ${item.id}`;
  refreshSite();
}

export async function removeContent(kind: ContentKind, id: string): Promise<void> {
  const sql = await connect();
  await sql`delete from site_content where kind = ${kind} and id = ${id}`;
  refreshSite();
}

/** True when a story already uses this web address. */
export async function isSlugTaken(slug: string): Promise<boolean> {
  const sql = await connect();
  const rows = await sql`select 1 from site_content where kind = 'article' and data->>'slug' = ${slug} limit 1`;
  return rows.length > 0;
}

export async function savePhoto(file: string, mime: string, bytes: Buffer): Promise<void> {
  const sql = await connect();
  await sql`insert into site_photos (file, mime, bytes) values (${file}, ${mime}, ${bytes})`;
}

export async function readPhoto(file: string): Promise<{ mime: string; bytes: Buffer } | null> {
  const sql = await connect();
  const rows = await sql<{ mime: string; bytes: Buffer }[]>`select mime, bytes from site_photos where file = ${file}`;
  return rows[0] ?? null;
}

// The public pages are kept ready-made and rebuilt after every change, so readers see a new
// story on their next visit without the database being asked every time. If the database cannot be
// reached, reading throws and Next.js keeps showing the last page it made. Never catch that error in
// a page: showing the built-in stories instead would look as if every new post had been deleted.
function refreshSite() {
  revalidatePath('/', 'layout');
}

/** Runs a newsroom save and turns a failure into a message the newsroom can show. */
export async function savedOr503(save: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await save();
  } catch (err) {
    console.error('Newsroom save failed:', err);
    const error = err instanceof NoDatabaseError
      ? 'Kuusaan deetaa hin qabsiifamne. Hin olkaa\'amne (Database not connected. Nothing was saved).'
      : 'Hin olkaa\'amne. Irra deebi\'aa yaalaa (Not saved. Please try again).';
    return NextResponse.json({ error }, { status: 503 });
  }
}

const LOCAL_IMAGE = /^\/(images|photos|brand)\/[A-Za-z0-9._-]+$/;

/** Only pictures that are on this site, never a link to somewhere else. */
export function localImage(value: unknown): string {
  return typeof value === 'string' && LOCAL_IMAGE.test(value) ? value : '';
}

/** Keeps the original id and date of a post that is copied over from a browser; otherwise makes new ones. */
export function idAndDate(prefix: 'art' | 'edu' | 'media', body: any): { id: string; date: string } {
  const now = new Date();
  const id = typeof body?.id === 'string' && new RegExp(`^${prefix}-[A-Za-z0-9-]{1,40}$`).test(body.id)
    ? body.id
    : `${prefix}-${now.getTime()}`;
  const given = new Date(body?.publishedAt || body?.createdAt || now);
  const date = given <= now ? given : now;
  return { id, date: date.toISOString() };
}
