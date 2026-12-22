import { NextResponse } from 'next/server';
import { denyUnless, getSession } from '@/lib/auth';
import { cleanText } from '@/lib/cleanText';
import { addContent, getContent, idAndDate, listContent, localImage, removeContent, savedOr503, updateContent } from '@/lib/content';
import { MediaItem } from '@/lib/types';

export async function GET() {
  return savedOr503(async () => {
    const session = await getSession();
    return NextResponse.json(await listContent('photo', { hidden: session?.role === 'SUPER_ADMIN' }));
  });
}

export async function POST(req: Request) {
  const denied = await denyUnless('SUPER_ADMIN');
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const title = cleanText(body?.title, 200);
  const url = localImage(body?.url);
  if (!title || !url) {
    return NextResponse.json({ error: 'Mata-duree fi suuraa filadhaa (Please add a title and a photo).' }, { status: 400 });
  }

  return savedOr503(async () => {
    const { id, date } = idAndDate('media', body);
    const item: MediaItem = {
      id,
      title,
      description: cleanText(body.description, 3000),
      fileName: cleanText(body.fileName, 200),
      type: 'image',
      size: cleanText(body.size, 20),
      url,
      createdAt: date,
      published: body.published !== false
    };
    const added = await addContent('photo', item);
    if (!added) return NextResponse.json(await getContent('photo', id));
    return NextResponse.json(item, { status: 201 });
  });
}

export async function PATCH(req: Request) {
  const denied = await denyUnless('SUPER_ADMIN');
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  if (typeof body?.id !== 'string') return NextResponse.json({ error: 'Missing photo id' }, { status: 400 });

  return savedOr503(async () => {
    const item = await getContent('photo', body.id);
    if (!item) return NextResponse.json({ error: 'Suuraan kun hin argamne (Photo not found).' }, { status: 404 });
    const updated: MediaItem = {
      ...item,
      title: cleanText(body.title, 200) || item.title,
      description: body.description === undefined ? item.description : cleanText(body.description, 3000),
      published: typeof body.published === 'boolean' ? body.published : item.published
    };
    await updateContent('photo', updated);
    return NextResponse.json(updated);
  });
}

export async function DELETE(req: Request) {
  const denied = await denyUnless('SUPER_ADMIN');
  if (denied) return denied;

  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing photo id' }, { status: 400 });
  return savedOr503(async () => {
    await removeContent('photo', id);
    return NextResponse.json({ success: true, deletedId: id });
  });
}
