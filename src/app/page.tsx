'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { useArticles } from '@/lib/articlesStore';
import { initialAlbums, initialEducationLessons, initialPodcasts, initialScholars } from '@/lib/data/seed';
import { Article, EducationLesson, MediaItem } from '@/lib/types';
import BreakingNewsTicker from '@/components/home/BreakingNewsTicker';
import NewsCard, { SectionHeading } from '@/components/news/NewsCard';

const YOUTUBE_CHANNEL = 'https://www.youtube.com/@AalamMedia-cc8lij';

// Which stories belong to which homepage section, by the category the newsroom picked.
const NEWS_SECTIONS = [
  { key: 'nationalSection', match: (c: string) => c.includes('Biyyoolessaa') || c.includes('Biyya') },
  { key: 'muslimSection', match: (c: string) => c.includes('Muslim') },
  { key: 'worldSection', match: (c: string) => c.includes('Addunyaa') }
];

// "Fiqhii (Islamic Jurisprudence)" -> "Fiqhii": the page language already picks the wording.
const withoutBracketNote = (label: string) => label.replace(/\s*\([^)]*\)\s*$/, '');

const ALBUM_PHOTOS = (() => {
  const longest = Math.max(...initialAlbums.map(album => album.photos.length));
  const list: { id: string; url: string; title: string }[] = [];
  for (let i = 0; i < longest; i++) {
    for (const album of initialAlbums) {
      const photo = album.photos[i];
      if (photo?.url && !list.some(item => item.url === photo.url)) {
        list.push({ id: `${album.id}-${i}`, url: photo.url, title: photo.caption || photo.alt || album.title });
      }
    }
  }
  return list;
})();

const newestFirst = (a: Article, b: Article) => b.publishedAt.localeCompare(a.publishedAt);

export default function HomePage() {
  const { t } = useLanguage();
  const { articles } = useArticles();
  const [lessons, setLessons] = useState<EducationLesson[]>(initialEducationLessons);
  const [photos, setPhotos] = useState<MediaItem[]>([]);
  const [brokenPhotos, setBrokenPhotos] = useState<string[]>([]);

  useEffect(() => {
    fetch('/api/education')
      .then(res => (res.ok ? res.json() : null))
      .then(data => { if (Array.isArray(data)) setLessons(data); })
      .catch(() => {});
    fetch('/api/media')
      .then(res => (res.ok ? res.json() : null))
      .then(data => { if (Array.isArray(data)) setPhotos(data.filter((m: MediaItem) => m.type === 'image' && m.published !== false)); })
      .catch(() => {});
  }, []);

  const published = useMemo(
    () => articles.filter(a => a.status === 'PUBLISHED').sort(newestFirst),
    [articles]
  );
  const lead = published.find(a => a.isFeatured) || published[0];
  const topStories = published.filter(a => a !== lead).slice(0, 4);
  const shown = new Set([lead, ...topStories].filter(Boolean).map(a => a.id));
  // The strip only adds something when the breaking story is not already the lead.
  const breaking = published.filter(a => a.isBreaking && a !== lead);
  const publicLessons = lessons.filter(l => l.published !== false).slice(0, 3);
  const podcast = initialPodcasts[0];

  // Newest uploads first, topped up with album photos (taking from each album in turn) so the row is always full.
  const gallery = [
    ...photos.map(p => ({ id: p.id, url: p.url, title: p.title })),
    ...ALBUM_PHOTOS
  ].filter(photo => !brokenPhotos.includes(photo.id)).slice(0, 4);

  return (
    <div className="w-full">
      <BreakingNewsTicker articles={breaking} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-14">
        {/* Top stories: the lead and the next four, on the first screen. */}
        {lead && (
          <section aria-label={t('sections.topStories')} className="grid grid-cols-1 lg:grid-cols-3 gap-x-8 gap-y-6">
            <div className="lg:col-span-2">
              <NewsCard article={lead} variant="lead" />
            </div>
            <div className="divide-y divide-gray-800 border-t border-gray-800 lg:border-t-0 lg:-mt-4">
              {topStories.map(article => (
                <NewsCard key={article.id} article={article} variant="compact" />
              ))}
            </div>
          </section>
        )}

        {NEWS_SECTIONS.map(section => {
          const items = published.filter(a => !shown.has(a.id) && section.match(a.category)).slice(0, 4);
          if (items.length === 0) return null;
          return (
            <section key={section.key}>
              <SectionHeading title={t(`sections.${section.key}`)} href="/news" linkLabel={t('sections.viewAll')} />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {items.map(article => <NewsCard key={article.id} article={article} />)}
              </div>
            </section>
          );
        })}

        {publicLessons.length > 0 && (
          <section>
            <SectionHeading title={t('sections.educationSection')} href="/education" linkLabel={t('sections.allLessons')} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {publicLessons.map(lesson => (
                <Link
                  key={lesson.id}
                  href={`/education?sub=${lesson.sector}`}
                  dir="auto" className="group block p-5 rounded-md bg-gray-900/60 border border-gray-800 hover:border-emerald-700 transition space-y-3"
                >
                  <p className="text-sm font-semibold text-emerald-400">{withoutBracketNote(lesson.sectorLabel)}</p>
                  <h3 className="text-lg font-bold leading-snug text-white group-hover:underline decoration-emerald-500 decoration-2 underline-offset-4">
                    {lesson.title}
                  </h3>
                  {lesson.arabicText && (
                    <p dir="rtl" lang="ar" className="text-xl leading-loose text-gray-200 line-clamp-2">{lesson.arabicText}</p>
                  )}
                  <p className="text-sm text-gray-400">{lesson.authorName}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section>
          <SectionHeading title={t('sections.mediaSection')} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/podcast" className="group block space-y-3">
              <img src={podcast.coverImage.url} alt="" loading="lazy" className="w-full aspect-video object-cover rounded-md bg-gray-900" />
              <p className="text-sm font-semibold text-emerald-400">{t('nav.podcast')} · {t('sections.episodes')} {podcast.episodeNumber}</p>
              <h3 dir="auto" className="text-xl font-bold leading-snug text-white group-hover:underline decoration-emerald-500 decoration-2 underline-offset-4">
                {podcast.title}
              </h3>
              <p className="text-sm text-gray-400">{podcast.guest} · {podcast.duration}</p>
            </Link>
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className="group block space-y-3">
              <img src="/images/studio-interview-wide.jpg" alt="" loading="lazy" className="w-full aspect-video object-cover rounded-md bg-gray-900" />
              <p className="text-sm font-semibold text-emerald-400">{t('nav.video')} · YouTube</p>
              <h3 className="text-xl font-bold leading-snug text-white group-hover:underline decoration-emerald-500 decoration-2 underline-offset-4">
                {t('sections.videoSection')}
              </h3>
              <p className="text-sm text-gray-400">{t('sections.watchNow')}</p>
            </a>
          </div>
        </section>

        <section>
          <SectionHeading title={t('nav.scholars')} href="/ulamaa" linkLabel={t('sections.viewAll')} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-8">
            {initialScholars.slice(0, 3).map(scholar => (
              <Link key={scholar.id} href="/ulamaa" dir="auto" className="group block space-y-2">
                <p className="text-sm font-semibold text-emerald-400">{scholar.era}</p>
                <h3 className="text-lg font-bold text-white group-hover:underline decoration-emerald-500 decoration-2 underline-offset-4">{scholar.name}</h3>
                <p className="text-base text-gray-300 leading-relaxed line-clamp-3">{scholar.bio}</p>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <SectionHeading title={t('sections.gallerySection')} href="/gallery" linkLabel={t('sections.viewAll')} />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {gallery.map(photo => (
              <Link key={photo.id} href="/gallery" className="group block space-y-2">
                <img
                  src={photo.url}
                  alt={photo.title}
                  loading="lazy"
                  onError={() => setBrokenPhotos(ids => [...ids, photo.id])}
                  className="w-full aspect-[4/3] object-cover rounded-md bg-gray-900"
                />
                <p dir="auto" className="text-sm text-gray-300 line-clamp-2 group-hover:text-white">{photo.title}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* About, membership and support in one calm band instead of separate banners. */}
        <section className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-10 items-center border-t-2 border-emerald-600 pt-8">
          <img
            src="/images/founder-misbah.jpg"
            alt="Misbah Sheikh Husein"
            loading="lazy"
            className="md:col-span-2 w-full aspect-[4/3] object-cover object-top rounded-md bg-gray-900"
          />
          <div className="md:col-span-3 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">{t('sections.aboutTitle')}</h2>
            <p className="text-lg text-gray-300 leading-relaxed">{t('brand.tagline')}</p>
            <p className="text-base text-gray-400">
              Misbah Sheikh Husein — {t('sections.founderShowcase')} · <span className="italic">{t('brand.slogan')}</span>
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/about" className="px-4 py-2.5 rounded-md border border-gray-700 hover:border-gray-500 text-white text-sm font-semibold">
                {t('nav.aboutUs')}
              </Link>
              <Link href="/member" className="px-4 py-2.5 rounded-md border border-gray-700 hover:border-gray-500 text-white text-sm font-semibold">
                {t('nav.becomeMember')}
              </Link>
              <Link href="/support" className="px-4 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold">
                {t('nav.supportUs')}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
