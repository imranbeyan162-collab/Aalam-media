import { NextResponse } from 'next/server';
import { getDb, persistDb } from '@/lib/db';
import { denyUnless } from '@/lib/auth';
import { cleanText } from '@/lib/cleanText';

export async function GET() {
  const denied = await denyUnless('SUPER_ADMIN');
  if (denied) return denied;

  const db = getDb();
  return NextResponse.json(db.errorReports);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const details = cleanText(body?.details, 2000);
  if (!details) {
    return NextResponse.json({ error: 'Ibsa dogoggoraa barreessaa.' }, { status: 400 });
  }

  const db = getDb();

  const newReport = {
    id: 'err-' + Date.now(),
    articleId: cleanText(body.articleId, 120),
    articleTitle: cleanText(body.articleTitle, 300),
    reporterName: cleanText(body.reporterName, 120),
    reporterEmail: cleanText(body.reporterEmail, 200),
    details,
    status: 'PENDING',
    createdAt: new Date().toISOString()
  };

  db.errorReports.unshift(newReport as any);
  persistDb();

  return NextResponse.json(newReport, { status: 201 });
}
