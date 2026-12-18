'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { Mail, MapPin, Phone } from 'lucide-react';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';
import { SectionHeading } from '@/components/news/NewsCard';
import ChannelLinks from '@/components/ui/ChannelLinks';

const EMAIL = 'misbahsheikhhusein@gmail.com';
const PHONES = [
  { label: '0915 636 302', href: 'tel:+251915636302' },
  { label: '0712 025 283', href: 'tel:+251712025283' }
];

export default function ContactPage() {
  const { t } = useLanguage();
  const card = 'p-5 rounded-md bg-gray-900/60 border border-gray-800 space-y-3';

  return (
    <PageShell>
      <PageHeader title={t('nav.contactUs')} intro={t('pages.contactIntro')} />

      {/* Direct ways to reach the team. There is no web form: messages go straight to the people who answer them. */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <section className={card}>
          <h2 className="flex items-center gap-2 text-lg font-bold text-white"><Phone className="w-5 h-5 text-emerald-500" />{t('pages.callUs')}</h2>
          <ul className="space-y-1">
            {PHONES.map(phone => (
              <li key={phone.href}><a href={phone.href} dir="ltr" className="text-lg text-gray-200 hover:text-white hover:underline">{phone.label}</a></li>
            ))}
          </ul>
        </section>
        <section className={card}>
          <h2 className="flex items-center gap-2 text-lg font-bold text-white"><Mail className="w-5 h-5 text-emerald-500" />{t('pages.emailUs')}</h2>
          <p className="text-base text-gray-300 break-all">{EMAIL}</p>
          <a href={`mailto:${EMAIL}`} className="inline-flex px-4 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold">
            {t('pages.writeEmail')}
          </a>
        </section>
        <section className={card}>
          <h2 className="flex items-center gap-2 text-lg font-bold text-white"><MapPin className="w-5 h-5 text-emerald-500" />{t('pages.visitUs')}</h2>
          <p className="text-lg text-gray-200">{t('footer.address')}</p>
        </section>
      </div>

      <section>
        <SectionHeading title={t('sections.followUs')} />
        <ChannelLinks />
      </section>
    </PageShell>
  );
}
