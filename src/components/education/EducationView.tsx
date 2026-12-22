'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { formatDate } from '@/lib/formatDate';
import { EducationLesson, EducationSector } from '@/lib/types';
import PageHeader, { EmptyState, FilterTabs, PageShell, SearchBox } from '@/components/layout/PageHeader';
import Dialog from '@/components/ui/Dialog';

type Tab = EducationSector | 'all';
const SECTORS: EducationSector[] = ['fiqh', 'quran', 'hadith', 'aqeedah', 'tafsir', 'history'];

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard can be blocked; nothing else to do.
    }
  };
  return { copied, copy };
}

function LessonReader({ lesson, onClose }: { lesson: EducationLesson | null; onClose: () => void }) {
  const { t, locale } = useLanguage();
  const { copied, copy } = useCopy();
  if (!lesson) return null;
  const link = typeof window !== 'undefined' ? `${window.location.origin}/education?sub=${lesson.sector}&id=${lesson.id}` : '';

  return (
    <Dialog open onClose={onClose} label={lesson.title} closeLabel={t('common.close')}>
      <article className="p-5 sm:p-8 space-y-6">
        <header className="space-y-2 pe-10">
          <p className="text-sm font-semibold text-emerald-400">{t(`educationTabs.${lesson.sector}`, lesson.sectorLabel)}</p>
          <h2 dir="auto" className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{lesson.title}</h2>
          <p className="text-sm text-gray-400">
            {t('pages.lessonBy')}: <span dir="auto" className="text-gray-200">{lesson.authorName || 'Ustaz'}</span>
            {' · '}<time dir="auto" dateTime={lesson.publishedAt}>{formatDate(lesson.publishedAt, locale)}</time>
          </p>
        </header>

        {lesson.arabicText && (
          <figure className="border-y border-gray-800 py-5 space-y-3">
            <p lang="ar" dir="rtl" className="text-2xl sm:text-3xl leading-[2.1] text-emerald-50">{lesson.arabicText}</p>
            <button type="button" onClick={() => copy('arabic', lesson.arabicText!)} className="text-sm font-semibold text-emerald-400 hover:underline">
              {copied === 'arabic' ? t('pages.copied') : t('pages.copyArabic')}
            </button>
          </figure>
        )}

        <div dir="auto" className="text-[1.0625rem] sm:text-lg leading-[1.75] text-gray-200 whitespace-pre-line">{lesson.content}</div>

        <footer className="pt-4 border-t border-gray-800">
          <button type="button" onClick={() => copy('link', link)} className="text-sm font-semibold text-emerald-400 hover:underline">
            {copied === 'link' ? t('pages.copied') : t('pages.shareLesson')}
          </button>
        </footer>
      </article>
    </Dialog>
  );
}

interface EducationContentProps {
  lessons: EducationLesson[];
  fromLink?: string;
  lessonFromLink?: string | null;
}

function EducationContent({ lessons, fromLink = 'all', lessonFromLink }: EducationContentProps) {
  const { t, locale } = useLanguage();

  const [tab, setTab] = useState<Tab>(SECTORS.includes(fromLink as EducationSector) ? (fromLink as Tab) : 'all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<EducationLesson | null>(null);

  // A shared link (…/education?sub=fiqh&id=…) opens that lesson once.
  const openedFromLink = useRef(false);
  useEffect(() => {
    if (!lessonFromLink || openedFromLink.current) return;
    const lesson = lessons.find(l => l.id === lessonFromLink);
    if (lesson) {
      openedFromLink.current = true;
      setOpen(lesson);
    }
  }, [lessonFromLink, lessons]);

  const q = query.trim().toLowerCase();
  const shown = lessons.filter(l =>
    (tab === 'all' || l.sector === tab) &&
    (!q || l.title.toLowerCase().includes(q) || l.content.toLowerCase().includes(q) ||
      (l.arabicText || '').includes(query.trim()) || (l.authorName || '').toLowerCase().includes(q))
  );

  const options: { id: Tab; label: string }[] = [
    { id: 'all', label: t('common.all') },
    ...SECTORS.map(id => ({ id, label: t(`educationTabs.${id}`) }))
  ];

  return (
    <PageShell>
      <PageHeader title={t('nav.islamicEducation')} intro={t('pages.educationIntro')}>
        <SearchBox value={query} onChange={setQuery} placeholder={t('pages.searchLessons')} />
      </PageHeader>

      <FilterTabs<Tab> label={t('nav.islamicEducation')} options={options} value={tab} onChange={setTab} />

      {shown.length === 0 ? (
        <EmptyState>{t('pages.noLessons')}</EmptyState>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shown.map(lesson => (
            <button
              key={lesson.id}
              type="button"
              onClick={() => setOpen(lesson)}
              className="group text-start p-5 rounded-md bg-gray-900/60 border border-gray-800 hover:border-emerald-700 transition flex flex-col gap-3"
            >
              <span className="text-sm font-semibold text-emerald-400">{t(`educationTabs.${lesson.sector}`, lesson.sectorLabel)}</span>
              <span dir="auto" className="text-lg font-bold leading-snug text-white group-hover:underline decoration-emerald-500 decoration-2 underline-offset-4">
                {lesson.title}
              </span>
              {lesson.arabicText && (
                <span lang="ar" dir="rtl" className="text-xl leading-loose text-gray-200 line-clamp-2">{lesson.arabicText}</span>
              )}
              <span dir="auto" className="text-base text-gray-400 leading-relaxed line-clamp-3">{lesson.content}</span>
              <span className="mt-auto pt-3 border-t border-gray-800 text-sm text-gray-400 flex flex-wrap justify-between gap-2">
                <span dir="auto" className="text-gray-300">{lesson.authorName || 'Ustaz'}</span>
                <time dir="auto" dateTime={lesson.publishedAt}>{formatDate(lesson.publishedAt, locale)}</time>
              </span>
            </button>
          ))}
        </div>
      )}

      <LessonReader lesson={open} onClose={() => setOpen(null)} />
    </PageShell>
  );
}

function EducationFromLink({ lessons }: { lessons: EducationLesson[] }) {
  const params = useSearchParams();
  return <EducationContent lessons={lessons} fromLink={params.get('sub') || params.get('sector') || 'all'} lessonFromLink={params.get('id')} />;
}

/** The lessons are in the page itself, so search engines see them; a shared link then opens its lesson. */
export default function EducationView({ lessons }: { lessons: EducationLesson[] }) {
  return (
    <Suspense fallback={<EducationContent lessons={lessons} />}>
      <EducationFromLink lessons={lessons} />
    </Suspense>
  );
}
