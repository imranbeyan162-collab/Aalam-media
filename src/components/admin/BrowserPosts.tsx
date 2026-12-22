'use client';

import React, { useEffect, useState } from 'react';
import { initialArticles, initialEducationLessons } from '@/lib/data/seed';
import { sendJson, shrinkPhoto, uploadPhoto } from '@/lib/newsroom';

// Before the site had a database, posts were kept only in the browser they were written in.
// This offers to copy those posts to the website. It never deletes them from the browser.
const DONE_KEY = 'aalam_browser_posts_done';
const BUILT_IN_IDS = new Set([...initialArticles, ...initialEducationLessons].map(item => item.id));

type Post = { id: string; title: string; copy: () => Promise<unknown> };

function readList(key: string): any[] {
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(list) ? list.filter(item => typeof item?.id === 'string') : [];
  } catch {
    return [];
  }
}

// Old posts carry the whole photo as text; store it as a real photo first.
async function photoAddress(url: unknown): Promise<string> {
  if (typeof url !== 'string' || !url.startsWith('data:image/')) return typeof url === 'string' ? url : '';
  return uploadPhoto(await shrinkPhoto(await (await fetch(url)).blob()));
}

function findPosts(isEditor: boolean): Post[] {
  const lessons = readList('aalam_education_lessons').map(l => ({
    id: l.id, title: l.title, copy: () => sendJson('/api/education', 'POST', l)
  }));
  const news = isEditor ? [] : [
    ...readList('aalam_articles_v2').map(a => ({
      id: a.id,
      title: a.headline,
      copy: async () => sendJson('/api/articles', 'POST', {
        ...a,
        authorName: a.author?.name,
        imageCaption: a.featuredImage?.caption,
        imageUrl: await photoAddress(a.featuredImage?.url)
      })
    })),
    ...readList('aalam_media_uploads').filter(m => m.type === 'image').map(m => ({
      id: m.id, title: m.title, copy: async () => sendJson('/api/media', 'POST', { ...m, url: await photoAddress(m.url) })
    }))
  ];
  const done = new Set(readDone());
  return [...news, ...lessons].filter(p => !BUILT_IN_IDS.has(p.id) && !done.has(p.id));
}

function readDone(): string[] {
  try {
    return JSON.parse(localStorage.getItem(DONE_KEY) || '[]');
  } catch {
    return [];
  }
}
const markDone = (ids: string[]) => localStorage.setItem(DONE_KEY, JSON.stringify([...readDone(), ...ids]));

export default function BrowserPosts({ isEditor }: { isEditor: boolean }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => setPosts(findPosts(isEditor)), [isEditor]);

  const copyAll = async () => {
    setBusy(true);
    setMessage(null);
    const failed: Post[] = [];
    let reason = '';
    for (const post of [...posts].reverse()) {
      try {
        await post.copy();
        markDone([post.id]);
      } catch (err: any) {
        failed.unshift(post);
        reason = err.message;
      }
    }
    setBusy(false);
    setPosts(failed);
    if (failed.length === 0) window.location.reload();
    else setMessage(reason);
  };

  if (posts.length === 0) return null;
  return (
    <section className="mb-6 p-5 rounded-2xl bg-amber-950/40 border border-amber-800 space-y-3">
      <h2 className="text-base font-bold text-white">
        Barruulee {posts.length} meeshaa kana qofa irra jiru (Posts saved only on this device: {posts.length})
      </h2>
      <ul className="text-sm text-gray-300 list-disc ps-5 max-h-40 overflow-y-auto">
        {posts.map(p => <li key={p.id} dir="auto">{p.title}</li>)}
      </ul>
      {message && <p role="alert" className="text-sm font-bold text-red-300">{message}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copyAll} disabled={busy} className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold disabled:opacity-50">
          {busy ? "Olkaa'amaa jira..." : 'Weebsaayitii irra kaa\'i (Copy to the website)'}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => { markDone(posts.map(p => p.id)); setPosts([]); }}
          className="px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 text-sm font-bold"
        >
          Hin barbaachisu (Don&apos;t copy)
        </button>
      </div>
    </section>
  );
}
