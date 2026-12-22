'use client';

import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';

export default function StoryNotFound() {
  const { t } = useLanguage();
  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="text-xl text-white">{t('article.notFound')}</h1>
      <Link href="/news" className="inline-block text-emerald-400 font-semibold hover:underline">{t('article.backToNews')}</Link>
    </div>
  );
}
