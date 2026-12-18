'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { formatDate } from '@/lib/formatDate';
import { initialHegere } from '@/lib/data/seed';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';

export default function HegerePage() {
  const { t, locale } = useLanguage();

  return (
    <PageShell>
      <PageHeader title={t('nav.hegere')} intro={t('pages.hegereIntro')} />

      {initialHegere.map(story => {
        const extra = story.gallery.filter(photo => photo.url && photo.url !== story.coverImage.url);
        return (
          <article key={story.id} className="space-y-8">
            <figure>
              <img src={story.coverImage.url} alt={story.coverImage.alt || ''} className="w-full aspect-video lg:aspect-[2/1] object-cover object-[center_30%] rounded-md bg-gray-900" />
              {story.coverImage.caption && (
                <figcaption dir="auto" className="mt-2 text-sm text-gray-400">
                  {story.coverImage.caption}{story.coverImage.credit && <span className="text-gray-500"> · {story.coverImage.credit}</span>}
                </figcaption>
              )}
            </figure>

            <div className="max-w-3xl mx-auto space-y-5" dir="auto">
              <p className="text-sm font-semibold text-emerald-400">
                {story.destination} · <time dir="auto" dateTime={story.date}>{formatDate(story.date, locale)}</time>
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">{story.title}</h2>
              <p className="text-[1.0625rem] sm:text-lg text-gray-200 leading-[1.75]">{story.summary}</p>
              <blockquote className="border-s-4 border-emerald-600 ps-5 py-1 space-y-2">
                <p className="text-lg sm:text-xl text-white leading-relaxed">“{story.founderNotes}”</p>
                <footer className="text-sm text-gray-400">{t('pages.founderNote')}</footer>
              </blockquote>
            </div>

            {extra.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-5xl mx-auto">
                {extra.map(photo => (
                  <figure key={photo.url} className="space-y-2">
                    <img src={photo.url} alt={photo.alt || ''} loading="lazy" className="w-full aspect-[4/3] object-cover rounded-md bg-gray-900" />
                    {photo.caption && <figcaption dir="auto" className="text-sm text-gray-400">{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
          </article>
        );
      })}
    </PageShell>
  );
}
