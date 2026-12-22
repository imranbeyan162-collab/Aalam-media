import EducationView from '@/components/education/EducationView';
import { listContent } from '@/lib/content';

export const revalidate = 86400;

export default async function EducationPage() {
  return <EducationView lessons={await listContent('lesson')} />;
}
