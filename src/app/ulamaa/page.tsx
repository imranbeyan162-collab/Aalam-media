'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { initialScholars } from '@/lib/data/seed';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';

export default function UlamaaPage() {
  const { t } = useLanguage();

  return (
    <PageShell>
      <PageHeader title={t('nav.scholars')} intro={t('pages.scholarsIntro')} />

      <div className="divide-y divide-gray-800">
        {initialScholars.map(scholar => (
          <article key={scholar.id} dir="auto" className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-4 py-8 first:pt-0">
            <div className="flex items-start gap-4">
              {scholar.photo?.url ? (
                <img src={scholar.photo.url} alt={scholar.name} className="w-16 h-16 rounded-full object-cover shrink-0" />
              ) : (
                <span aria-hidden="true" className="w-16 h-16 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-300 text-2xl font-bold inline-flex items-center justify-center shrink-0">
                  {scholar.name.replace(/^Sheikh\s+/i, '').charAt(0)}
                </span>
              )}
              <div className="min-w-0 space-y-1">
                <h2 className="text-xl font-bold text-white">{scholar.name}</h2>
                <p className="text-sm text-emerald-400 font-semibold">{scholar.era}</p>
                <p className="text-sm text-gray-400">{scholar.title}</p>
              </div>
            </div>
            <div className="md:col-span-2 space-y-4">
              <p className="text-base sm:text-lg text-gray-200 leading-relaxed">{scholar.bio}</p>
              {scholar.keyContributions.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-white mb-2">{t('pages.contributions')}</h3>
                  <ul className="space-y-1.5 text-base text-gray-300 list-disc ps-5 marker:text-emerald-500">
                    {scholar.keyContributions.map(item => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
