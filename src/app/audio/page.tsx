'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';
import ChannelLinks from '@/components/ui/ChannelLinks';

export default function AudioPage() {
  const { t } = useLanguage();
  const links = [
    { href: '/podcast', title: t('nav.podcast'), text: t('pages.podcastIntro'), image: '/images/podcast-studio.jpg' },
    { href: '/education', title: t('nav.islamicEducation'), text: t('pages.educationIntro'), image: '/images/islamic-education.jpg' }
  ];
  return (
    <PageShell>
      <PageHeader title={t('nav.audio')} intro={t('pages.audioIntro')} />

      <p className="text-base sm:text-lg text-gray-300 leading-relaxed max-w-3xl">{t('pages.audioSoon')}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {links.map(link => (
          <Link key={link.href} href={link.href} className="group block space-y-3">
            <img src={link.image} alt="" loading="lazy" className="w-full aspect-video object-cover rounded-md bg-gray-900" />
            <h2 className="text-xl font-bold text-white group-hover:underline decoration-emerald-500 decoration-2 underline-offset-4">{link.title}</h2>
            <p className="text-base text-gray-300 leading-relaxed">{link.text}</p>
          </Link>
        ))}
      </div>

      <ChannelLinks only={['youtube']} />
    </PageShell>
  );
}
