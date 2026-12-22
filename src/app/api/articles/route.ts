import { NextResponse } from 'next/server';
import { denyUnless, getSession } from '@/lib/auth';
import { cleanText } from '@/lib/cleanText';
import { addContent, getContent, idAndDate, isSlugTaken, listContent, localImage, removeContent, savedOr503, updateContent } from '@/lib/content';
import { Article, Locale } from '@/lib/types';

const STATUSES: Article['status'][] = ['DRAFT', 'EDITOR_REVIEW', 'CORRECTION', 'PUBLISHED'];
const LANGUAGES: Locale[] = ['om', 'en', 'ar'];
const DEFAULT_PHOTO = '/images/aalam-media-1.jpg';

export async function GET() {
  return savedOr503(async () => {
    const session = await getSession();
    return NextResponse.json(await listContent('article', { hidden: session?.role === 'SUPER_ADMIN' }));
  });
}

// The story's web address: from the headline, or the one it already had when copied from a browser.
async function slugFor(headline: string, existing: unknown): Promise<string> {
  if (typeof existing === 'string' && /^[a-z0-9][a-z0-9-]{0,150}$/.test(existing) && !(await isSlugTaken(existing))) return existing;
  const words = headline
    .normalize('NFKD')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');
  return `${words || 'oduu'}-${Date.now().toString(36).slice(-5)}`;
}

export async function POST(req: Request) {
  const denied = await denyUnless('SUPER_ADMIN');
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const headline = cleanText(body?.headline, 300);
  if (!headline) {
    return NextResponse.json({ error: 'Mata-duree guutaa (Please write a headline).' }, { status: 400 });
  }

  return savedOr503(async () => {
    const { id, date } = idAndDate('art', body);
    const subtitle = cleanText(body.subtitle, 1000) || headline;
    const category = cleanText(body.category, 80) || 'Oduu Biyyoolessaa';
    const article: Article = {
      id,
      slug: await slugFor(headline, body.slug),
      headline,
      subtitle,
      category,
      language: LANGUAGES.includes(body.language) ? body.language : 'om',
      isBreaking: body.isBreaking === true,
      isFeatured: body.isFeatured === true,
      featuredImage: {
        url: localImage(body.imageUrl) || DEFAULT_PHOTO,
        alt: headline,
        caption: cleanText(body.imageCaption, 500),
        credit: 'Aalam Media',
        source: 'Aalam Media'
      },
      author: { name: cleanText(body.authorName, 120) || 'Aalam Media', role: '' },
      publishedAt: date,
      updatedAt: date,
      content: cleanText(body.content, 60000) || subtitle,
      tags: [category],
      status: STATUSES.includes(body.status) ? body.status : 'PUBLISHED',
      reactions: { like: 0, love: 0, insightful: 0, respect: 0 },
      views: 0
    };
    const added = await addContent('article', article);
    if (!added) return NextResponse.json(await getContent('article', id));
    return NextResponse.json(article, { status: 201 });
  });
}

// Changes only what is sent. The web address, date and id stay, so shared links keep working.
export async function PATCH(req: Request) {
  const denied = await denyUnless('SUPER_ADMIN');
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  if (typeof body?.id !== 'string' || (body.status !== undefined && !STATUSES.includes(body.status))) {
    return NextResponse.json({ error: 'Missing story id or status' }, { status: 400 });
  }
  const textChanged = typeof body.headline === 'string';
  if (textChanged && !body.headline.trim()) {
    return NextResponse.json({ error: 'Mata-duree guutaa (Please write a headline).' }, { status: 400 });
  }

  return savedOr503(async () => {
    const article = await getContent('article', body.id);
    if (!article) return NextResponse.json({ error: 'Oduun kun hin argamne (Story not found).' }, { status: 404 });
    const updated = { ...(textChanged ? withEdits(article, body) : article), status: body.status ?? article.status };
    await updateContent('article', updated);
    return NextResponse.json(updated);
  });
}

function withEdits(article: Article, body: any): Article {
  const headline = cleanText(body.headline, 300);
  const subtitle = cleanText(body.subtitle, 1000) || headline;
  const category = cleanText(body.category, 80) || article.category;
  const authorName = cleanText(body.authorName, 120) || article.author.name;
  const photo = article.featuredImage;
  const imageUrl = localImage(body.imageUrl) || photo.url;
  return {
    ...article,
    headline,
    subtitle,
    category,
    content: cleanText(body.content, 60000) || subtitle,
    isBreaking: body.isBreaking === true,
    isFeatured: body.isFeatured === true,
    // A new photo or author must not keep the caption, title or portrait of the old one.
    featuredImage: imageUrl === photo.url
      ? { ...photo, alt: photo.alt === article.headline ? headline : photo.alt }
      : { url: imageUrl, alt: headline, caption: '', credit: 'Aalam Media', source: 'Aalam Media' },
    author: authorName === article.author.name ? article.author : { name: authorName, role: '' },
    tags: article.tags.map(tag => (tag === article.category ? category : tag)),
    updatedAt: new Date().toISOString()
  };
}

export async function DELETE(req: Request) {
  const denied = await denyUnless('SUPER_ADMIN');
  if (denied) return denied;

  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing story id' }, { status: 400 });
  return savedOr503(async () => {
    await removeContent('article', id);
    return NextResponse.json({ success: true, deletedId: id });
  });
}
