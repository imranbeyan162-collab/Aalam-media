'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';

const TEAM = [
  { name: 'Misbah Sheikh Husein', role: 'CEO & Founder', bio: 'Hundeeffamaa fi hoggansa waliigalaa Aalam Media.', image: '/images/founder-avatar.jpg' },
  { name: 'Ustaz Ahmed Nur', role: 'Editor-in-Chief & Islamic Affairs', bio: 'Gulaalaa Olaanaa fi qindeessaa qophiilee barnoota Islaamaa.', image: '/images/scholar-reading.jpg' },
  { name: 'Hamza Abdurazak', role: 'Head of Media & Production', bio: 'Hoggannaa waraabbii viidiyoo, istaadiyoo fi tamsaasa ammayyaa.', image: '/images/studio-editing.jpg' },
  { name: 'Sumayya Mohammed', role: 'Community & Digital Lead', bio: 'Hoggantuu qunnamtii hawaasummaa fi tajaajila miseensotaa.', image: '/images/aalam-emblem.jpg' }
];

export default function TeamPage() {
  const { t } = useLanguage();
  return (
    <PageShell>
      <PageHeader title={t('nav.team')} intro={t('pages.teamIntro')} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
        {TEAM.map(member => (
          <article key={member.name} className="space-y-3">
            <img src={member.image} alt={member.name} loading="lazy" className="w-full aspect-square object-cover object-top rounded-md bg-gray-900" />
            <div dir="auto" className="space-y-1">
              <h2 className="text-lg font-bold text-white">{member.name}</h2>
              <p className="text-sm font-semibold text-emerald-400">{member.role}</p>
              <p className="text-base text-gray-300 leading-relaxed">{member.bio}</p>
            </div>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
