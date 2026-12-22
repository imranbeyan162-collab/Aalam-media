import fs from 'fs';
import path from 'path';
import { initialErrorReports, initialMembers } from './data/seed';
import { ErrorReport, MemberRecord } from './types';

// Membership sign-ups and error reports still use a file, which Vercel does not keep.
// Stories, lessons and photos are in the database (content.ts).
export interface DatabaseSchema {
  members: MemberRecord[];
  errorReports: ErrorReport[];
}

let dbInstance: DatabaseSchema | null = null;
const dbFilePath = path.join(process.cwd(), 'data', 'db.json');

function initDb(): DatabaseSchema {
  if (dbInstance) return dbInstance;

  try {
    if (fs.existsSync(dbFilePath)) {
      const raw = fs.readFileSync(dbFilePath, 'utf8');
      dbInstance = JSON.parse(raw);
      return dbInstance!;
    }
  } catch (err) {
    console.warn('Could not read db.json, starting empty:', err);
  }

  dbInstance = { members: initialMembers, errorReports: initialErrorReports };
  saveDb();
  return dbInstance;
}

function saveDb() {
  if (!dbInstance) return;
  try {
    const dir = path.dirname(dbFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(dbFilePath, JSON.stringify(dbInstance, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving db.json:', err);
  }
}

export const getDb = (): DatabaseSchema => initDb();
export const persistDb = () => saveDb();
