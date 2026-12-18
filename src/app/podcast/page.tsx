'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { formatDate } from '@/lib/formatDate';
import { initialPodcasts } from '@/lib/data/seed';
import { PodcastEpisode } from '@/lib/types';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';
import { SectionHeading } from '@/components/news/NewsCard';

const YOUTUBE_CHANNEL = 'https://www.youtube.com/@AalamMedia-cc8lij';
// A YouTube video id is exactly 11 characters; anything else (like the channel handle) cannot be embedded.
const isVideoId = (id?: string) => !!id && /^[A-Za-z0-9_-]{11}$/.test(id);

/** Plays the episode itself when the newsroom has attached audio or a YouTube video; otherwise links to the channel. */
function EpisodeMedia({ episode }: { episode: PodcastEpisode }) {
  const { t } = useLanguage();
  if (isVideoId(episode.youtubeId)) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-md bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${episode.youtubeId}`}
          title={episode.title}
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          className="w-full h-full"
        />
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <img src={episode.coverImage.url} alt={episode.coverImage.alt || ''} className="w-full aspect-video object-cover rounded-md bg-gray-900" />
      {episode.audioUrl && <audio controls preload="none" src={episode.audioUrl} className="w-full" />}
      {!episode.audioUrl && (
        <a
          href={YOUTUBE_CHANNEL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-4 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
        >
          {t('pages.watchOnYoutube')}
        </a>
      )}
    </div>
  );
}

export default function PodcastPage() {
  const { t, locale } = useLanguage();
  const [latest, ...older] = [...initialPodcasts].sort((a, b) => b.date.localeCompare(a.date));

  const details = (episode: PodcastEpisode) => (
    <p className="text-sm text-gray-400">
      {t('pages.guest')}: <span dir="auto" className="text-gray-200">{episode.guest}</span>
      {' · '}{t('pages.host')}: <span dir="auto" className="text-gray-200">{episode.host}</span>
    </p>
  );
  const meta = (episode: PodcastEpisode) => (
    <p className="text-sm font-semibold text-emerald-400">
      {t('pages.episode')} {episode.episodeNumber} · <time dir="auto" dateTime={episode.date}>{formatDate(episode.date, locale)}</time> · {episode.duration}
    </p>
  );

  return (
    <PageShell>
      <PageHeader title={t('nav.podcast')} intro={t('pages.podcastIntro')} />

      {latest && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <EpisodeMedia episode={latest} />
          <div className="space-y-4">
            {meta(latest)}
            <h2 dir="auto" className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{latest.title}</h2>
            {details(latest)}
            <p dir="auto" className="text-base sm:text-lg text-gray-300 leading-relaxed">{latest.description}</p>
            <p className="text-sm text-gray-500">{t('pages.youtubeNote')}</p>
          </div>
        </section>
      )}

      {older.length > 0 && (
        <section>
          <SectionHeading title={t('pages.allEpisodes')} />
          <div className="divide-y divide-gray-800">
            {older.map(episode => (
              <article key={episode.id} className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 py-6 first:pt-0">
                <img src={episode.coverImage.url} alt="" loading="lazy" className="w-full aspect-video object-cover rounded-md bg-gray-900" />
                <div className="sm:col-span-2 space-y-2">
                  {meta(episode)}
                  <h3 dir="auto" className="text-xl font-bold text-white leading-snug">{episode.title}</h3>
                  {details(episode)}
                  <p dir="auto" className="text-base text-gray-300 leading-relaxed line-clamp-3">{episode.description}</p>
                  {episode.audioUrl ? (
                    <audio controls preload="none" src={episode.audioUrl} className="w-full max-w-md" />
                  ) : (
                    <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-semibold text-emerald-400 hover:underline">
                      {t('pages.watchOnYoutube')}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}
