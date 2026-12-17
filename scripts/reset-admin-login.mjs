// For when a password is forgotten and nobody can log in to change it in the admin.
// Prints one SQL command to paste into the database's SQL editor (Vercel: Storage, the database, Open in Neon, SQL Editor).
// Run:  node scripts/reset-admin-login.mjs
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { hashPassword } from '../src/lib/password.mjs';

const MIN_PASSWORD_LENGTH = 12;

let hideTyping = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hideTyping) process.stdout.write(chunk);
    done();
  }
});
const rl = createInterface({ input: process.stdin, output, terminal: Boolean(process.stdin.isTTY) });
const lines = rl[Symbol.asyncIterator]();

async function ask(question, { hidden = false } = {}) {
  rl.setPrompt(question);
  rl.prompt();
  hideTyping = hidden;
  const { value, done } = await lines.next();
  hideTyping = false;
  if (hidden) process.stdout.write('\n');
  if (done) {
    console.log('\nCancelled.');
    process.exit(1);
  }
  return value;
}

let accountId;
while (!['ceo', 'editor'].includes(accountId)) {
  accountId = (await ask('Which login? Type ceo or editor: ')).trim().toLowerCase();
}

let username;
while (username === undefined) {
  const typed = (await ask('New username (press Enter to keep the current one): ')).trim();
  if (!typed || /^[a-zA-Z0-9._-]{3,40}$/.test(typed)) username = typed;
  else console.log('  Use 3 to 40 letters, numbers, dots, dashes or underscores.');
}

let password;
while (!password) {
  const typed = await ask('New password (typing is hidden): ', { hidden: true });
  if (typed.length < MIN_PASSWORD_LENGTH || typed.length > 200) console.log(`  Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  else if (typed !== await ask('  Type it again: ', { hidden: true })) console.log('  The two did not match. Try again.');
  else password = typed;
}
rl.close();

const hash = await hashPassword(password);
const setUsername = username ? `username = '${username}', ` : '';
console.log('\nPaste this into the SQL editor and run it:\n');
console.log(`update admin_accounts set ${setUsername}password_hash = '${hash}', updated_at = now() where id = '${accountId}';\n`);
console.log('That login is then logged out everywhere and works with the new password.');
