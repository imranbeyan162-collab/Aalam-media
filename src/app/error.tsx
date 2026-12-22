'use client';

import { useLanguage } from '@/lib/i18n';

// Shown when a page cannot be made, for example while the database is unreachable.
export default function ErrorPage({ retry }: { retry: () => void }) {
  const { t } = useLanguage();
  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
      <h1 className="text-xl text-white">{t('error.page')}</h1>
      <button type="button" onClick={() => retry()} className="min-h-11 px-6 rounded-md bg-emerald-700 hover:bg-emerald-600 text-white font-semibold">
        {t('error.retry')}
      </button>
    </div>
  );
}
