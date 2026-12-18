'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { formatDate, textDirection } from '@/lib/formatDate';
import ErrorReportModal from '@/components/article/ErrorReportModal';
import NewsCard, { SectionHeading } from '@/components/news/NewsCard';
import { useArticles } from '@/lib/articlesStore';
import { initialArticles } from '@/lib/data/seed';
import { Check, Link2 } from 'lucide-react';

const SHARE_ICONS = {
  facebook: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  whatsapp: 'M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z',
  telegram: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
  x: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z'
};

function ShareBar({ headline }: { headline: string }) {
  const { t } = useLanguage();
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => setUrl(window.location.href), []);

  const u = encodeURIComponent(url);
  const h = encodeURIComponent(headline);
  const links = [
    { name: 'Facebook', icon: SHARE_ICONS.facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: 'WhatsApp', icon: SHARE_ICONS.whatsapp, href: `https://api.whatsapp.com/send?text=${h}%20${u}` },
    { name: 'Telegram', icon: SHARE_ICONS.telegram, href: `https://t.me/share/url?url=${u}&text=${h}` },
    { name: 'X', icon: SHARE_ICONS.x, href: `https://twitter.com/intent/tweet?url=${u}&text=${h}` }
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard can be blocked (e.g. insecure context); the address bar still works.
    }
  };

  return (
    <div className="flex items-center gap-1" aria-label={t('article.share')}>
      {links.map(link => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t('article.share')}: ${link.name}`}
          className="w-10 h-10 inline-flex items-center justify-center rounded-full text-gray-300 hover:text-white hover:bg-gray-800 transition"
        >
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d={link.icon} /></svg>
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label={t('article.copyLink')}
        className="w-10 h-10 inline-flex items-center justify-center rounded-full text-gray-300 hover:text-white hover:bg-gray-800 transition"
      >
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Link2 className="w-4 h-4" />}
      </button>
      <span role="status" className="text-sm text-emerald-400">{copied ? t('article.copied') : ''}</span>
    </div>
  );
}

export default function ArticleDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { t, locale } = useLanguage();
  const { articles } = useArticles();
  const [loaded, setLoaded] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  useEffect(() => setLoaded(true), []);

  const article = articles.find(a => a.slug === slug) || initialArticles.find(a => a.slug === slug);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        {loaded && (
          <>
            <p className="text-xl text-white">{t('article.notFound')}</p>
            <Link href="/news" className="inline-block text-emerald-400 font-semibold hover:underline">{t('article.backToNews')}</Link>
          </>
        )}
      </div>
    );
  }

  const related = articles
    .filter(a => a.id !== article.id && a.status === 'PUBLISHED')
    .sort((a, b) => Number(b.category === article.category) - Number(a.category === article.category))
    .slice(0, 3);
  const image = article.featuredImage;
  const contentDir = textDirection(article.language);
  const wasUpdated = article.updatedAt && article.updatedAt.slice(0, 10) !== article.publishedAt.slice(0, 10);

  return (
    <article className="px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
      <header className="max-w-3xl mx-auto space-y-4" dir={contentDir} lang={article.language}>
        <Link href="/news" className="text-sm font-semibold text-emerald-400 hover:underline">{article.category}</Link>
        <h1 className="text-[1.75rem] leading-[1.2] sm:text-4xl lg:text-5xl lg:leading-[1.15] font-extrabold text-white">
          {article.headline}
        </h1>
        {article.subtitle && article.subtitle !== article.headline && (
          <p className="text-lg sm:text-xl text-gray-300 leading-relaxed">{article.subtitle}</p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-gray-800 py-3">
          <div className="flex items-center gap-3 min-w-0">
            {article.author.avatar && (
              <img src={article.author.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
            )}
            <div className="min-w-0 text-sm">
              <p className="text-white font-semibold">{article.author.name}</p>
              <p className="text-gray-400">
                <time dir="auto" dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
                {wasUpdated && <> · {t('article.updated')} <time dir="auto" dateTime={article.updatedAt}>{formatDate(article.updatedAt, locale)}</time></>}
              </p>
            </div>
          </div>
          <ShareBar headline={article.headline} />
        </div>
      </header>

      {image?.url && (
        <figure className="max-w-5xl mx-auto mt-8">
          <img
            src={image.url}
            alt={image.alt || ''}
            className="w-full aspect-video object-cover object-[center_25%] rounded-md bg-gray-900"
          />
          {(image.caption || image.credit) && (
            <figcaption dir={contentDir} lang={article.language} className="max-w-3xl mx-auto mt-2 text-sm text-gray-400 leading-relaxed">
              {image.caption}
              {image.credit && <span className="text-gray-500">{image.caption ? ' · ' : ''}{image.credit}</span>}
            </figcaption>
          )}
        </figure>
      )}

      <div dir={contentDir} lang={article.language} className="max-w-3xl mx-auto mt-8 space-y-6 text-[1.0625rem] sm:text-lg leading-[1.75] text-gray-200">
        {article.content.split('\n\n').map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      <footer className="max-w-3xl mx-auto mt-10 pt-6 border-t border-gray-800 space-y-6">
        {article.tags.length > 0 && (
          <ul dir={contentDir} className="flex flex-wrap gap-2" aria-label={t('article.tags')}>
            {article.tags.map(tag => (
              <li key={tag} className="px-3 py-1 rounded-full bg-gray-900 border border-gray-800 text-sm text-gray-300">{tag}</li>
            ))}
          </ul>
        )}
        <p className="text-sm text-gray-400">
          {t('article.reportErrorDesc')}{' '}
          <button type="button" onClick={() => setErrorModalOpen(true)} className="text-emerald-400 font-semibold underline underline-offset-4 hover:text-emerald-300">
            {t('article.reportError')}
          </button>
        </p>
      </footer>

      {related.length > 0 && (
        <section className="max-w-7xl mx-auto mt-16">
          <SectionHeading title={t('article.relatedNews')} href="/news" linkLabel={t('sections.viewAll')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map(rel => <NewsCard key={rel.id} article={rel} />)}
          </div>
        </section>
      )}

      <ErrorReportModal
        articleId={article.id}
        articleTitle={article.headline}
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
      />
    </article>
  );
}
