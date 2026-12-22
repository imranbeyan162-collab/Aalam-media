import SearchView from '@/components/news/SearchView';
import { listContent } from '@/lib/content';

export const revalidate = 86400;

export default async function SearchPage() {
  return <SearchView published={await listContent('article')} />;
}
