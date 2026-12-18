'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';

export default function SupportPage() {
  const { t, dict } = useLanguage();
  const items: string[] = Array.isArray(dict?.support?.items) ? dict.support.items : [];

  return (
    <PageShell narrow>
      <PageHeader title={t('support.title')} intro={t('support.subtitle')} />

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">{t('support.fundsTitle')}</h2>
        <ul className="space-y-2 text-base sm:text-lg text-gray-200 list-disc ps-5 marker:text-emerald-500">
          {items.map(item => <li key={item}>{item}</li>)}
        </ul>
      </section>

      {/* No account numbers are shown until the CEO confirms them. */}
      <section className="p-5 rounded-md border border-gray-800 bg-gray-900/60 space-y-3">
        <h2 className="text-lg font-bold text-white">{t('support.placeholderTitle')}</h2>
        <p className="text-base text-gray-300 leading-relaxed">{t('support.placeholderDesc')}</p>
        <p className="text-base text-gray-300">{t('support.contactForPledge')}</p>
        <p className="text-base flex flex-wrap gap-x-4 gap-y-1">
          <a href="tel:+251915636302" dir="ltr" className="text-white hover:underline">0915 636 302</a>
          <a href="tel:+251712025283" dir="ltr" className="text-white hover:underline">0712 025 283</a>
          <a href="mailto:misbahsheikhhusein@gmail.com" className="text-white hover:underline break-all">misbahsheikhhusein@gmail.com</a>
        </p>
      </section>
    </PageShell>
  );
}
