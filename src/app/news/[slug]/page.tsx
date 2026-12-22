import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ArticleView from '@/components/article/ArticleView';
import { listContent } from '@/lib/content';

export const revalidate = 86400;

type Props = { params: Promise<{ slug: string }> };

const publishedStories = cache(() => listContent('article'));

export async function generateStaticParams() {
  return (await publishedStories()).map(a => ({ slug: a.slug }));
}

// What Google, WhatsApp, Facebook and Telegram show for a shared story.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = (await publishedStories()).find(a => a.slug === slug);
  if (!article) return {};
  const image = article.featuredImage?.url;
  return {
    title: `${article.headline} — Aalam Media`,
    description: article.subtitle,
    alternates: { canonical: `/news/${article.slug}` },
    openGraph: {
      type: 'article',
      siteName: 'Aalam Media',
      title: article.headline,
      description: article.subtitle,
      url: `/news/${article.slug}`,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      images: image ? [{ url: image, alt: article.featuredImage.alt }] : undefined
    },
    twitter: { card: 'summary_large_image' }
  };
}

export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  const articles = await publishedStories();
  const article = articles.find(a => a.slug === slug);
  if (!article) notFound();

  const related = articles
    .filter(a => a.id !== article.id)
    .sort((a, b) => Number(b.category === article.category) - Number(a.category === article.category))
    .slice(0, 3)
    .map(a => ({ ...a, content: '' }));
  return <ArticleView article={article} related={related} />;
}
