// Import a distributable snapshot from read-only checkouts of the two content repositories.
import { cp, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const notesRoot = resolve(root, process.env.NOTES_DIR || '../litomore-live-notes');
const voicesRoot = resolve(root, process.env.VOICES_DIR || '../voices');
const notesDir = join(notesRoot, 'notes');
const entries = await readdir(notesDir, { recursive: true });
const notes = [];
for (const file of entries.sort().reverse()) {
  const match = /^(\d{4})\/(\1-\d{2}-\d{2})\.md$/.exec(file);
  if (!match) continue;
  const date = match[2];
  const markdown = await readFile(join(notesDir, file), 'utf8');
  const content = markdown.replace(/^# [^\r\n]+(?:\r?\n|$)/, '');
  const metadata = /^(?:[ \t]*\r?\n)*<!--[ \t]*website-title:[ \t]*([^\r\n]*?)[ \t]*-->[ \t]*(?:\r?\n|$)/.exec(content);
  const body = content.slice(metadata?.[0].length ?? 0).replace(/^(?:[ \t]*\r?\n)+/, '');
  const title = metadata?.[1].trim() || body.match(/^##[ \t]+(.+)$/m)?.[1].trim() || date;
  notes.push({ date, file: 'notes/' + file, title, body });
}

const readJson = async name => JSON.parse(await readFile(join(voicesRoot, name), 'utf8'));
const { excludedVoiceIds } = await readJson('excluded-voices.json');
const voices = (await readJson('voices.json')).filter(voice => !excludedVoiceIds.includes(voice.id));
if (!notes.length || !voices.length) throw new Error('Both sources must contain published entries.');

const stage = await mkdtemp(join(root, '.content-'));
try {
  const audio = join(stage, 'audio');
  await mkdir(audio);
  for (const voice of voices) {
    if (!/^audio\/[a-z0-9-]+\.mp3$/.test(voice.audio) || !voice.displayName) {
      throw new Error('Invalid voice entry: ' + voice.id);
    }
    await cp(join(voicesRoot, voice.audio), join(stage, voice.audio));
  }
  for (const [name, data] of Object.entries({ voices, notes })) {
    await writeFile(join(stage, name + '.json'), JSON.stringify(data, null, 2) + '\n');
  }
  await mkdir(join(root, 'src/data'), { recursive: true });
  await mkdir(join(root, 'public/audio'), { recursive: true });
  // Publish new files before the index. Retire removed samples after the index is current.
  await cp(audio, join(root, 'public/audio'), { recursive: true });
  for (const name of ['voices.json', 'notes.json']) {
    await rename(join(stage, name), join(root, 'src/data', name));
  }
  const samples = new Set(await readdir(audio));
  for (const name of await readdir(join(root, 'public/audio'))) {
    if (name.endsWith('.mp3') && !samples.has(name)) await rm(join(root, 'public/audio', name));
  }
  console.log('Imported %d notes and %d voice samples.', notes.length, voices.length);
} finally {
  await rm(stage, { recursive: true, force: true });
}
