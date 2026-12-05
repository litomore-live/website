// Compute the work list from the same source data locally and in GitHub Actions.
import { createHash, randomUUID } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';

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
const fields = {
  notes: ['titleEn', 'titleZh', 'summaryEn', 'summaryZh', 'bodyZh'],
  voices: ['labelZh', 'greetingEn'],
};

// Preserve the Markdown structure and destinations, including inline code and command examples.
async function markdownShape(markdown) {
  const { unified } = await import('unified');
  const { default: remarkParse } = await import('remark-parse');
  const { default: remarkGfm } = await import('remark-gfm');
  function shape(node, inParagraph = false) {
    const { type, depth, url, identifier, lang, meta, checked, align, ordered, start, value, children } = node;
    if (type === 'text') return [];
    const paragraphContent = inParagraph || type === 'paragraph';
    const inlineCode = [];
    const childShapes = children?.flatMap(child => {
      // Keep each literal in its paragraph and formatting context, allowing local word order.
      if (paragraphContent && child.type === 'inlineCode') {
        inlineCode.push(child.value);
        return [];
      }
      return shape(child, paragraphContent);
    });
    return [[type, depth, url, identifier, lang, meta, checked, align, ordered, start,
      ['code', 'inlineCode', 'html'].includes(type) ? value : undefined,
      inlineCode.sort(), childShapes]];
  }
  return shape(unified().use(remarkParse).use(remarkGfm).parse(markdown));
}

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
    const complete = row => fields[group].every(field => typeof row?.[field] === 'string' && row[field].trim());
    if (saved?.sourceHash === sourceHash && complete(saved)) {
      next[group][id] = saved;
      continue;
    }
    request[group].push({ ...source, sourceHash });
    if (mode === 'check') throw new Error('Run the localization update for ' + id + ' (see AGENTS.md).');
    if (mode === 'request') continue;
    const row = updates.get(id);
    if (row?.sourceHash !== sourceHash || !complete(row)) throw new Error('Missing, stale or incomplete translation: ' + id);
    if (group === 'notes' && !isDeepStrictEqual(await markdownShape(source.body), await markdownShape(row.bodyZh))) {
      throw new Error('Markdown structure, code or links changed: ' + id);
    }
    next[group][id] = { sourceHash, ...Object.fromEntries(fields[group].map(field => [field, row[field]])) };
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
