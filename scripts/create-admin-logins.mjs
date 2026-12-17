// Creates the two admin logins and saves them, scrambled, in .env.local.
// Run:  node scripts/create-admin-logins.mjs
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { hashPassword } from '../src/lib/password.mjs';

const ENV_FILE = fileURLToPath(new URL('../.env.local', import.meta.url));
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
    console.log('\nCancelled. Nothing was saved.');
    process.exit(1);
  }
  return value;
}

async function askUsername(label, taken) {
  while (true) {
    const username = (await ask(`${label} username: `)).trim();
    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
      console.log('  Use 3 to 40 letters, numbers, dots, dashes or underscores.');
    } else if (username.toLowerCase() === taken?.toLowerCase()) {
      console.log('  The two usernames must be different.');
    } else {
      return username;
    }
  }
}

async function askPassword(label, taken) {
  while (true) {
    const password = await ask(`${label} password (typing is hidden): `, { hidden: true });
    if (password.length < MIN_PASSWORD_LENGTH || password.length > 200) {
      console.log(`  Use at least ${MIN_PASSWORD_LENGTH} characters.`);
    } else if (password === taken) {
      console.log('  The two passwords must be different.');
    } else if (password !== await ask('  Type it again: ', { hidden: true })) {
      console.log('  The two did not match. Try again.');
    } else {
      return password;
    }
  }
}

console.log('Choose NEW passwords. The old passcodes were public, so do not use them again.\n');
const ceoUsername = await askUsername('CEO');
const ceoPassword = await askPassword('CEO');
const editorUsername = await askUsername('Islamic editor', ceoUsername);
const editorPassword = await askPassword('Islamic editor', ceoPassword);
rl.close();

const values = {
  ADMIN_CEO_USERNAME: ceoUsername,
  ADMIN_CEO_PASSWORD_HASH: await hashPassword(ceoPassword),
  ADMIN_EDITOR_USERNAME: editorUsername,
  ADMIN_EDITOR_PASSWORD_HASH: await hashPassword(editorPassword),
  ADMIN_SESSION_SECRET: randomBytes(32).toString('hex')
};

const otherLines = existsSync(ENV_FILE)
  ? readFileSync(ENV_FILE, 'utf8').split(/\r?\n/).filter(line => line.trim() && !(line.split('=')[0].trim() in values))
  : [];
const newLines = Object.entries(values).map(([key, value]) => `${key}=${value}`);
writeFileSync(ENV_FILE, [...otherLines, ...newLines].join('\n') + '\n');

console.log(`\nSaved to ${ENV_FILE}`);
console.log('Next: add the five ADMIN_ lines from that file to the hosting environment variables, then redeploy.');
