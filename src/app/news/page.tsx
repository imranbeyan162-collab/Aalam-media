import NewsListView from '@/components/news/NewsListView';
import { listContent } from '@/lib/content';

export const revalidate = 86400;

export default async function NewsPage() {
  const articles = await listContent('article');
  return <NewsListView published={articles.map(a => ({ ...a, content: '' }))} />;
}
