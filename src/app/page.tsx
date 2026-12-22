import HomeView from '@/components/home/HomeView';
import { listContent } from '@/lib/content';

export const revalidate = 86400;

export default async function HomePage() {
  const [articles, lessons, photos] = await Promise.all([listContent('article'), listContent('lesson'), listContent('photo')]);
  return (
    <HomeView
      published={articles.map(a => ({ ...a, content: '' }))}
      lessons={lessons.slice(0, 3)}
      photos={photos.slice(0, 8)}
    />
  );
}
