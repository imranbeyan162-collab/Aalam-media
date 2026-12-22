'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { Article } from '@/lib/types';
import NewsCard from '@/components/news/NewsCard';
import PageHeader, { EmptyState, PageShell } from '@/components/layout/PageHeader';

function SearchContent({ published }: { published: Article[] }) {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const fromLink = searchParams?.get('q') || '';
  const [query, setQuery] = useState(fromLink);
  useEffect(() => { setQuery(fromLink); }, [fromLink]);

  const term = query.trim().toLowerCase();
  const results = useMemo(() => published.filter(a => !term ||
      a.headline.toLowerCase().includes(term) ||
      a.subtitle.toLowerCase().includes(term) ||
      a.content.toLowerCase().includes(term) ||
      a.author.name.toLowerCase().includes(term) ||
      a.tags.some(tag => tag.toLowerCase().includes(term))), [published, term]);

  return (
    <PageShell>
      <PageHeader title={t('nav.search')} intro={t('pages.searchIntro')} />

      <form role="search" onSubmit={e => e.preventDefault()} className="max-w-2xl">
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t('pages.searchPlaceholder')}
          aria-label={t('nav.search')}
          className="w-full bg-gray-900 border border-gray-700 rounded-md px-4 py-3 text-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
        />
        {term && <p className="mt-3 text-sm text-gray-400" role="status">{t('pages.results').replace('{n}', String(results.length))}</p>}
      </form>

      {results.length === 0 ? (
        <EmptyState>{t('pages.noNews')}</EmptyState>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {results.map(article => <NewsCard key={article.id} article={article} />)}
        </div>
      )}
    </PageShell>
  );
}

export default function SearchView({ published }: { published: Article[] }) {
  return (
    <Suspense fallback={null}>
      <SearchContent published={published} />
    </Suspense>
  );
}
