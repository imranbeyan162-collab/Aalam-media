import { NextResponse } from 'next/server';
import { getDb, persistDb } from '@/lib/db';
import { denyUnless } from '@/lib/auth';
import { cleanText } from '@/lib/cleanText';

export async function GET() {
  const denied = await denyUnless('SUPER_ADMIN');
  if (denied) return denied;

  const db = getDb();
  return NextResponse.json(db.members);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const fullName = cleanText(body?.fullName, 120);
  const email = cleanText(body?.email, 200);
  const phone = cleanText(body?.phone, 40);
  const city = cleanText(body?.city, 120);
  if (!fullName || !email || !phone || !city) {
    return NextResponse.json({ error: 'Maqaa, email, bilbilaa fi magaalaa guutaa.' }, { status: 400 });
  }

  const db = getDb();

  const newMember = {
    id: 'mem-' + Date.now(),
    fullName,
    email,
    phone,
    city,
    country: cleanText(body.country, 120) || 'Itoophiyaa',
    preferredLanguage: cleanText(body.preferredLanguage, 60) || 'Afaan Oromoo',
    membershipType: cleanText(body.membershipType, 60) || 'Regular Member',
    areaOfInterest: cleanText(body.areaOfInterest, 300),
    message: cleanText(body.message, 2000),
    status: 'ACTIVE',
    createdAt: new Date().toISOString()
  };

  db.members.unshift(newMember as any);
  persistDb();

  return NextResponse.json(newMember, { status: 201 });
}
