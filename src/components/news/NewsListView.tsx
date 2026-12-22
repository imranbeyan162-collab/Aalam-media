'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { Article } from '@/lib/types';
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

function NewsList({ published, fromLink = 'all' }: { published: Article[]; fromLink?: string }) {
  const { t } = useLanguage();
  const [category, setCategory] = useState(CATEGORIES.some(c => c.id === fromLink) ? fromLink : 'all');
  const [query, setQuery] = useState('');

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

function NewsListFromLink({ published }: { published: Article[] }) {
  return <NewsList published={published} fromLink={useSearchParams().get('cat') || 'all'} />;
}

/** The full list is in the page itself, so search engines see it; a ?cat= link then picks the tab. */
export default function NewsListView({ published }: { published: Article[] }) {
  return (
    <Suspense fallback={<NewsList published={published} />}>
      <NewsListFromLink published={published} />
    </Suspense>
  );
}
