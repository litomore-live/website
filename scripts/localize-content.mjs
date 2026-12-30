// Compute the work list from the same source data locally and in GitHub Actions.
import { createHash, randomUUID } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { planVoice } from './voice-tasks.mjs';
import { planNote } from './note-tasks.mjs';

const [mode, path] = process.argv.slice(2);
if (mode !== 'check' && (!['request', 'apply'].includes(mode) || !path)) {
  throw new Error('Usage: node scripts/localize-content.mjs check | <request|apply> <json-file>');
}
const data = new URL('../src/data/', import.meta.url);
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const json = value => JSON.stringify(value, null, 2) + '\n';
const cacheFile = new URL('localization.json', data);
const cache = await read(cacheFile);
const sources = {
  notes: (await read(new URL('notes.json', data))).map(({ date, body }) => ({ date, body })),
  voices: (await read(new URL('voices.json', data))).map(({ id, name, displayName, greeting }) => ({ id, name, displayName, greeting })),
};
const request = { notes: [], voices: [] };
const next = { notes: Object.create(null), voices: Object.create(null) };
const result = mode === 'apply' ? await read(path) : null;
for (const [group, entries] of Object.entries(sources)) {
  const key = group === 'notes' ? 'date' : 'id';
  const updates = new Map();
  if (mode === 'apply') {
    if (!Array.isArray(result?.[group])) throw new Error('Expected result array: ' + group);
    for (const row of result[group]) {
      if (updates.has(row[key])) throw new Error('Duplicate result: ' + row[key]);
      updates.set(row[key], row);
    }
  }
  for (const source of entries) {
    const id = source[key];
    const sourceHash = createHash('sha256').update(JSON.stringify(source)).digest('hex');
    const saved = cache[group][id];
    const row = updates.get(id);
    const plan = group === 'notes' ? planNote : planVoice;
    const { task, apply } = plan({ ...source, sourceHash }, saved);
    if (mode === 'check' && (task || sourceHash !== saved?.sourceHash)) {
      throw new Error('Run the localization update for ' + id + ' (see AGENTS.md).');
    }
    if (!task) {
      next[group][id] = apply();
      continue;
    }
    request[group].push(task);
    if (mode === 'apply') next[group][id] = apply(row);
    updates.delete(id);
  }
  if (updates.size) throw new Error('Unexpected translation: ' + [...updates.keys()].join(', '));
}
if (mode === 'request') {
  await writeFile(path, json(request));
  console.log('Requested %d notes and %d voices.', request.notes.length, request.voices.length);
} else if (mode === 'apply') {
  const temp = new URL('localization-' + randomUUID() + '.tmp', data);
  await writeFile(temp, json(next));
  await rename(temp, cacheFile);
}
