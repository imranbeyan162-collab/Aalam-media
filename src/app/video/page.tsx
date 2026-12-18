'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';
import { SectionHeading } from '@/components/news/NewsCard';
import ChannelLinks from '@/components/ui/ChannelLinks';

const STUDIO_PHOTOS = [
  { url: '/images/studio-main.jpg', alt: 'Istaadiyoo qophii sagantaalee' },
  { url: '/images/studio-neon.jpg', alt: 'Wiirtuu tamsaasa oduu' },
  { url: '/images/studio-editing.jpg', alt: "Qophii da'awaa fi barnootaa" }
];

export default function VideoPage() {
  const { t } = useLanguage();
  return (
    <PageShell>
      <PageHeader title={t('nav.video')} intro={t('pages.videoIntro')} />

      <section>
        <SectionHeading title={t('pages.channels')} />
        <ChannelLinks />
      </section>

      <section>
        <SectionHeading title={t('pages.studio')} href="/gallery" linkLabel={t('nav.gallery')} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STUDIO_PHOTOS.map(photo => (
            <figure key={photo.url} className="space-y-2">
              <img src={photo.url} alt={photo.alt} loading="lazy" className="w-full aspect-[4/3] object-cover rounded-md bg-gray-900" />
              <figcaption dir="auto" className="text-sm text-gray-400">{photo.alt}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
