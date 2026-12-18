'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { useArticles } from '@/lib/articlesStore';
import NewsCard from '@/components/news/NewsCard';
import PageHeader, { EmptyState, FilterTabs, PageShell, SearchBox } from '@/components/layout/PageHeader';

// The categories the newsroom files stories under, and the menu label for each.
const CATEGORIES = [
  { id: 'Oduu Biyyoolessaa', labelKey: 'nav.nationalNews' },
  { id: 'Oduu Muslimaa', labelKey: 'nav.muslimWorld' },
  { id: 'Oduu Addunyaalessaa', labelKey: 'nav.worldNews' },
  { id: 'Seenaa Ulamaa’otaa', labelKey: 'nav.scholars' },
  { id: 'Barnoota Islaamaa', labelKey: 'nav.islamicEducation' },
  { id: 'Hegere (Imala)', labelKey: 'nav.hegere' }
];

function NewsList() {
  const { t } = useLanguage();
  const { articles } = useArticles();
  const searchParams = useSearchParams();
  const fromLink = searchParams.get('cat') || 'all';
  const [category, setCategory] = useState(CATEGORIES.some(c => c.id === fromLink) ? fromLink : 'all');
  const [query, setQuery] = useState('');

  const published = useMemo(
    () => articles.filter(a => a.status === 'PUBLISHED').sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [articles]
  );

  const q = query.trim().toLowerCase();
  const shown = published.filter(a =>
    (category === 'all' || a.category === category) &&
    (!q || a.headline.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q))
  );

  const options = [
    { id: 'all', label: t('common.all') },
    ...CATEGORIES.map(c => ({ id: c.id, label: t(c.labelKey) }))
  ];

  return (
    <PageShell>
      <PageHeader title={t('nav.news')} intro={t('pages.newsIntro')}>
        <SearchBox value={query} onChange={setQuery} placeholder={t('pages.searchNews')} />
      </PageHeader>

      <FilterTabs label={t('footer.categories')} options={options} value={category} onChange={setCategory} />

      {shown.length === 0 ? (
        <EmptyState>{t('pages.noNews')}</EmptyState>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {shown.map(article => <NewsCard key={article.id} article={article} />)}
        </div>
      )}
    </PageShell>
  );
}

export default function NewsArchivePage() {
  return (
    <Suspense fallback={null}>
      <NewsList />
    </Suspense>
  );
}
