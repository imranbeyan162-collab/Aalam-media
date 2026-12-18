'use client';

import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/lib/i18n';
import { formatDate } from '@/lib/formatDate';
import { initialAlbums } from '@/lib/data/seed';
import { MediaItem } from '@/lib/types';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';
import { SectionHeading } from '@/components/news/NewsCard';
import Dialog from '@/components/ui/Dialog';

type Viewed = { url: string; title: string; text?: string; date?: string };

function Thumb({ url, alt, onOpen, onBroken }: { url: string; alt: string; onOpen: () => void; onBroken?: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="block w-full rounded-md overflow-hidden bg-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500">
      <img src={url} alt={alt} loading="lazy" onError={onBroken} className="w-full aspect-[4/3] object-cover transition duration-300 hover:opacity-90" />
    </button>
  );
}

export default function GalleryPage() {
  const { t, locale } = useLanguage();
  const [uploads, setUploads] = useState<MediaItem[]>([]);
  const [broken, setBroken] = useState<string[]>([]);
  const [viewed, setViewed] = useState<Viewed | null>(null);

  useEffect(() => {
    const onlyPublicImages = (items: MediaItem[]) => items.filter(m => m.type === 'image' && m.published !== false);
    // Photos this browser uploaded show at once; the server list then fills in the rest.
    try {
      const saved = JSON.parse(localStorage.getItem('aalam_media_uploads') || '[]');
      if (Array.isArray(saved)) setUploads(onlyPublicImages(saved));
    } catch {}
    fetch('/api/media')
      .then(res => (res.ok ? res.json() : []))
      .then((data: MediaItem[]) => {
        if (!Array.isArray(data)) return;
        setUploads(prev => {
          const byId = new Map<string, MediaItem>();
          onlyPublicImages(data).forEach(item => byId.set(item.id, item));
          prev.forEach(item => { if (!byId.has(item.id)) byId.set(item.id, item); });
          return Array.from(byId.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        });
      })
      .catch(() => {});
  }, []);

  const visibleUploads = uploads.filter(photo => !broken.includes(photo.id));

  return (
    <PageShell>
      <PageHeader title={t('nav.gallery')} intro={t('pages.galleryIntro')} />

      {visibleUploads.length > 0 && (
        <section>
          <SectionHeading title={t('pages.newPhotos')} />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6">
            {visibleUploads.map(photo => (
              <figure key={photo.id} className="space-y-2">
                <Thumb
                  url={photo.url}
                  alt={photo.title}
                  onOpen={() => setViewed({ url: photo.url, title: photo.title, text: photo.description, date: photo.createdAt })}
                  onBroken={() => setBroken(ids => [...ids, photo.id])}
                />
                <figcaption dir="auto" className="space-y-1">
                  <span className="block text-base font-semibold text-white line-clamp-2">{photo.title}</span>
                  {photo.description && <span className="block text-sm text-gray-400 line-clamp-2">{photo.description}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {initialAlbums.map(album => {
        const photos = [album.coverImage, ...album.photos.filter(p => p.url !== album.coverImage.url)].filter(p => p.url);
        return (
          <section key={album.id}>
            <SectionHeading title={album.title} />
            <p dir="auto" className="-mt-2 mb-5 text-base text-gray-400">
              {album.caption} · {album.location} · <time dir="auto" dateTime={album.date}>{formatDate(album.date, locale)}</time>
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {photos.map(photo => (
                <Thumb
                  key={photo.url}
                  url={photo.url}
                  alt={photo.alt || album.title}
                  onOpen={() => setViewed({ url: photo.url, title: photo.caption || photo.alt || album.title, text: photo.credit })}
                />
              ))}
            </div>
          </section>
        );
      })}

      <Dialog open={!!viewed} onClose={() => setViewed(null)} label={viewed?.title || ''} closeLabel={t('common.close')} wide>
        {viewed && (
          <figure>
            <img src={viewed.url} alt={viewed.title} className="w-full max-h-[70vh] object-contain bg-black" />
            <figcaption dir="auto" className="p-5 space-y-1">
              <span className="block text-lg font-semibold text-white">{viewed.title}</span>
              {viewed.text && <span className="block text-base text-gray-300 leading-relaxed">{viewed.text}</span>}
              {viewed.date && <time dir="auto" dateTime={viewed.date} className="block text-sm text-gray-500">{formatDate(viewed.date, locale)}</time>}
            </figcaption>
          </figure>
        )}
      </Dialog>
    </PageShell>
  );
}
