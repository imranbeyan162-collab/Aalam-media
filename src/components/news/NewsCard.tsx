'use client';

import React from 'react';
import Link from 'next/link';
import { Article } from '@/lib/types';
import { useLanguage } from '@/lib/i18n';
import { formatDate, textDirection } from '@/lib/formatDate';

type Variant = 'lead' | 'standard' | 'compact';

const HEADLINE = {
  lead: 'text-2xl sm:text-3xl lg:text-[2.5rem] font-extrabold leading-[1.15]',
  standard: 'text-lg font-bold leading-snug line-clamp-3',
  compact: 'text-base font-bold leading-snug line-clamp-3'
};

/** One card style for every list of stories on the site. The whole card is the link. */
export default function NewsCard({ article, variant = 'standard' }: { article: Article; variant?: Variant }) {
  const { locale } = useLanguage();
  const image = article.featuredImage?.url;
  const HeadingTag = variant === 'lead' ? 'h2' : 'h3';

  const text = (
    <div className="min-w-0 space-y-2" dir={textDirection(article.language)} lang={article.language}>
      <p className="text-sm font-semibold text-emerald-400">{article.category}</p>
      <HeadingTag className={`${HEADLINE[variant]} text-white group-hover:underline decoration-emerald-500 decoration-2 underline-offset-4`}>
        {article.headline}
      </HeadingTag>
      {variant === 'lead' && article.subtitle && article.subtitle !== article.headline && (
        <p className="text-base sm:text-lg text-gray-300 leading-relaxed line-clamp-3">{article.subtitle}</p>
      )}
      <p className="text-sm text-gray-400">
        <time dir="auto" dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
      </p>
    </div>
  );

  if (variant === 'compact') {
    return (
      <Link href={`/news/${article.slug}`} className="group flex gap-4 items-start py-4">
        <div className="flex-1">{text}</div>
        {image && (
          <img
            src={image}
            alt=""
            loading="lazy"
            className="w-28 sm:w-32 aspect-[4/3] object-cover object-[center_25%] rounded-md shrink-0 bg-gray-900"
          />
        )}
      </Link>
    );
  }

  return (
    <Link href={`/news/${article.slug}`} className="group block space-y-3">
      {image && (
        <img
          src={image}
          alt={article.featuredImage?.alt || ''}
          loading={variant === 'lead' ? 'eager' : 'lazy'}
          className={`w-full aspect-video ${variant === 'lead' ? 'lg:aspect-[2/1]' : ''} object-cover object-[center_25%] rounded-md bg-gray-900`}
        />
      )}
      {text}
    </Link>
  );
}

/** Section title with an optional "view all" link, in the style of a newspaper section rule. */
export function SectionHeading({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t-2 border-emerald-600 pt-3 mb-5">
      <h2 className="text-xl sm:text-2xl font-bold text-white">{title}</h2>
      {href && linkLabel && (
        <Link href={href} className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 hover:underline shrink-0">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
