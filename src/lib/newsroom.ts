'use client';

import { useCallback, useEffect, useState } from 'react';
import { Article } from '@/lib/types';

const NO_CONNECTION = "Hin olkaa'amne. Interneetii keessan ilaalaatii irra deebi'aa yaalaa (Not saved. Check your internet and try again).";

/** Every newsroom save goes through here: it either returns what was saved or throws a message to show. */
export async function newsroomFetch<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new Error(NO_CONNECTION);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || NO_CONNECTION);
  return data as T;
}

export function sendJson<T>(url: string, method: 'POST' | 'PATCH' | 'PUT', body: unknown): Promise<T> {
  return newsroomFetch<T>(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

const MAX_SIDE = 1600;

/** Makes a phone photo small enough for the web (and drops the location phones hide inside photos). */
export async function shrinkPhoto(file: Blob): Promise<Blob> {
  const source = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = source;
    await img.decode();
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d')!;
    // JPEG has no transparency; without this, see-through logos would turn black.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/jpeg', 0.82));
    if (!blob) throw new Error();
    return blob;
  } catch {
    throw new Error('Suuraan kun hin banamne. JPG, PNG ykn WebP filadhaa (This photo could not be opened. Choose JPG, PNG or WebP).');
  } finally {
    URL.revokeObjectURL(source);
  }
}

/** Saves a shrunk photo on the site and returns its address. */
export async function uploadPhoto(photo: Blob): Promise<string> {
  const { url } = await newsroomFetch<{ url: string }>('/api/photos', { method: 'POST', headers: { 'Content-Type': photo.type }, body: photo });
  return url;
}

export interface StoryFields {
  headline: string;
  subtitle: string;
  category: string;
  content: string;
  authorName: string;
  imageUrl: string;
  isBreaking: boolean;
  isFeatured: boolean;
}

export const publishStory = (story: StoryFields) => sendJson<Article>('/api/articles', 'POST', { ...story, status: 'PUBLISHED' });
export const updateStory = (id: string, story: StoryFields) => sendJson<Article>('/api/articles', 'PATCH', { id, ...story });

/** All stories, drafts included, for the newsroom pages. */
export function useNewsroomStories() {
  const [stories, setStories] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    newsroomFetch<Article[]>('/api/articles')
      .then(setStories)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const attempt = useCallback(async (action: () => Promise<void>): Promise<boolean> => {
    setError(null);
    try {
      await action();
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  }, []);

  const removeStory = (id: string) => attempt(async () => {
    await newsroomFetch(`/api/articles?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    setStories(list => list.filter(s => s.id !== id));
  });

  const setStatus = (id: string, status: Article['status']) => attempt(async () => {
    const saved = await sendJson<Article>('/api/articles', 'PATCH', { id, status });
    setStories(list => list.map(s => (s.id === id ? saved : s)));
  });

  return { stories, loading, error, removeStory, setStatus };
}
