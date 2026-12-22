import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { denyUnless } from '@/lib/auth';
import { savedOr503, savePhoto } from '@/lib/content';

// The newsroom shrinks photos before sending them, so anything near this size is a mistake.
const MAX_BYTES = 3 * 1024 * 1024;

// Decided from the file itself, not from what the browser says it is.
function photoType(b: Buffer): { mime: string; ext: string } | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' };
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: 'image/png', ext: 'png' };
  if (b.length > 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return { mime: 'image/webp', ext: 'webp' };
  return null;
}

export async function POST(req: Request) {
  const denied = await denyUnless('SUPER_ADMIN');
  if (denied) return denied;

  if (Number(req.headers.get('content-length')) > MAX_BYTES) {
    return NextResponse.json({ error: 'Suuraan kun guddaadha (This photo is too big).' }, { status: 413 });
  }
  const bytes = Buffer.from(await req.arrayBuffer());
  const type = photoType(bytes);
  if (!type || bytes.length > MAX_BYTES) {
    return NextResponse.json({ error: 'Suuraa JPG, PNG ykn WebP qofa (Only JPG, PNG or WebP photos).' }, { status: 400 });
  }

  return savedOr503(async () => {
    const file = `${randomUUID()}.${type.ext}`;
    await savePhoto(file, type.mime, bytes);
    return NextResponse.json({ url: `/photos/${file}` }, { status: 201 });
  });
}
