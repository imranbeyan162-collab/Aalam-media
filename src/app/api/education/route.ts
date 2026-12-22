import { NextResponse } from 'next/server';
import { denyUnless, getSession } from '@/lib/auth';
import { cleanText } from '@/lib/cleanText';
import { addContent, getContent, idAndDate, listContent, removeContent, savedOr503, updateContent } from '@/lib/content';
import { EducationLesson, EducationSector } from '@/lib/types';

const SECTOR_LABELS: Record<EducationSector, string> = {
  fiqh: 'Fiqhii (Islamic Jurisprudence)',
  quran: "Qur'aana Qulqulluu (Holy Qur'an)",
  hadith: 'Hadiisa Nabiyyii (Hadith & Sunnah)',
  aqeedah: 'Aqiidaa (Islamic Creed)',
  tafsir: "Tafsiira (Qur'anic Exegesis)",
  history: 'Seenaa fi Aadaa Islaamaa (Islamic History)'
};
const sectorOr = (value: unknown, fallback: EducationSector): EducationSector =>
  typeof value === 'string' && Object.hasOwn(SECTOR_LABELS, value) ? (value as EducationSector) : fallback;

export async function GET() {
  return savedOr503(async () => {
    const session = await getSession();
    return NextResponse.json(await listContent('lesson', { hidden: !!session }));
  });
}

export async function POST(req: Request) {
  const denied = await denyUnless('SUPER_ADMIN', 'ISLAMIC_EDUCATION_ADMIN');
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const title = cleanText(body?.title, 300);
  const content = cleanText(body?.content, 60000);
  if (!title || !content) {
    return NextResponse.json({ error: 'Mata-duree fi qabiyyeen barnootaa barbaachisaadha.' }, { status: 400 });
  }

  return savedOr503(async () => {
    const { id, date } = idAndDate('edu', body);
    const sector = sectorOr(body.sector, 'fiqh');
    const lesson: EducationLesson = {
      id,
      title,
      sector,
      sectorLabel: SECTOR_LABELS[sector],
      arabicText: cleanText(body.arabicText, 10000),
      content,
      authorName: cleanText(body.authorName, 120) || 'Ustaz (Islamic Education Sector)',
      publishedAt: date,
      published: body.published !== false
    };
    const added = await addContent('lesson', lesson);
    if (!added) return NextResponse.json(await getContent('lesson', id));
    return NextResponse.json(lesson, { status: 201 });
  });
}

export async function PUT(req: Request) {
  const denied = await denyUnless('SUPER_ADMIN', 'ISLAMIC_EDUCATION_ADMIN');
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  if (typeof body?.id !== 'string') return NextResponse.json({ error: 'Missing lesson id' }, { status: 400 });

  return savedOr503(async () => {
    const lesson = await getContent('lesson', body.id);
    if (!lesson) return NextResponse.json({ error: 'Darsiin kun hin argamne (Lesson not found).' }, { status: 404 });
    const sector = sectorOr(body.sector, lesson.sector);
    const updated: EducationLesson = {
      ...lesson,
      title: cleanText(body.title, 300) || lesson.title,
      sector,
      sectorLabel: SECTOR_LABELS[sector],
      arabicText: body.arabicText === undefined ? lesson.arabicText : cleanText(body.arabicText, 10000),
      content: cleanText(body.content, 60000) || lesson.content,
      authorName: cleanText(body.authorName, 120) || lesson.authorName,
      published: typeof body.published === 'boolean' ? body.published : lesson.published
    };
    await updateContent('lesson', updated);
    return NextResponse.json(updated);
  });
}

export async function DELETE(req: Request) {
  const denied = await denyUnless('SUPER_ADMIN', 'ISLAMIC_EDUCATION_ADMIN');
  if (denied) return denied;

  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing lesson id' }, { status: 400 });
  return savedOr503(async () => {
    await removeContent('lesson', id);
    return NextResponse.json({ success: true, deletedId: id });
  });
}
