'use client';

import { use } from 'react';
import Link from 'next/link';
import StoryForm from '@/components/admin/StoryForm';
import { useNewsroomStories } from '@/lib/newsroom';

export default function EditStoryPage({ params }: { params: Promise<{ id: string }> }) {
  const id = decodeURIComponent(use(params).id);
  // Loaded through the API, which only gives drafts to the CEO.
  const { stories, loading, error } = useNewsroomStories();
  const story = stories.find(s => s.id === id);

  if (loading) return <p className="p-12 text-center text-sm text-gray-400">Fe'amaa jira... (Loading)</p>;
  if (error) return <div role="alert" className="p-4 rounded-xl bg-red-950/80 border border-red-800 text-red-300 text-sm font-bold">{error}</div>;
  if (!story) {
    return (
      <div className="p-12 text-center space-y-3">
        <h1 className="text-base text-white">Oduun kun hin argamne (Story not found).</h1>
        <Link href="/admin/articles" className="text-sm text-emerald-400 hover:underline">Gara Tarree Oduutti Deebi'aa</Link>
      </div>
    );
  }
  return <StoryForm story={story} />;
}
