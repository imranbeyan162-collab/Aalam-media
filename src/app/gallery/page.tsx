import GalleryView from '@/components/gallery/GalleryView';
import { listContent } from '@/lib/content';

export const revalidate = 86400;

export default async function GalleryPage() {
  return <GalleryView uploads={await listContent('photo')} />;
}
