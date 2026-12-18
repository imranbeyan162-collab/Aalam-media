'use client';

import React from 'react';
import Link from 'next/link';
import { Article } from '@/lib/types';
import { useLanguage } from '@/lib/i18n';

/** A calm "breaking" strip: the newest story marked as breaking, or nothing. */
export default function BreakingNewsTicker({ articles }: { articles: Article[] }) {
  const { t } = useLanguage();
  const story = articles[0];
  if (!story) return null;

  return (
    <div className="bg-[#2A0B0B] border-b border-red-900/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-3 min-w-0">
        <span className="shrink-0 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">{t('nav.breaking')}</span>
        <Link href={`/news/${story.slug}`} className="min-w-0 text-sm sm:text-base font-semibold text-white hover:underline truncate">
          {story.headline}
        </Link>
      </div>
    </div>
  );
}
