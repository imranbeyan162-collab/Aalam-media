import { readPhoto } from '@/lib/content';

// A photo never changes once it is saved, so browsers and Vercel may keep their copy.
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  try {
    const photo = await readPhoto(file);
    if (!photo) return new Response('Not found', { status: 404 });
    return new Response(new Uint8Array(photo.bytes), {
      headers: {
        'Content-Type': photo.mime,
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
        'X-Content-Type-Options': 'nosniff'
      }
    });
  } catch (err) {
    console.error('Could not read photo:', err);
    return new Response('Unavailable', { status: 503 });
  }
}
