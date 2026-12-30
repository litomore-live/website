import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { markdownBlocks, markdownShape } from './markdown-shape.mjs';
import projects from '../src/projects.json' with { type: 'json' };

const copy = ['titleEn', 'titleZh', 'summaryEn', 'summaryZh'];
const review = [...copy, 'keywordsEn', 'keywordsZh', 'projects'];
const fields = [...review, 'slug'];
const text = value => typeof value === 'string' && value.trim().length > 0;
const unique = values => Array.isArray(values) && new Set(values).size === values.length;
function valid(field, value) {
  if (field === 'slug') return text(value) && /^[a-z0-9]+(-[a-z0-9]+){2,5}$/.test(value) && value.length <= 80;
  if (field === 'projects') return unique(value) && value.every(id => typeof id === 'string' && Object.hasOwn(projects, id));
  if (field.startsWith('keywords')) return unique(value) && value.length >= 2 && value.length <= 6 &&
    value.every(word => text(word) && word.length <= 60 && !/[\r\n]/.test(word));
  return text(value);
}

export function planNote({ date, body, sourceHash }, saved) {
  const same = saved?.sourceHash === sourceHash;
  const missing = fields.filter(field => !valid(field, saved?.[field]));
  if (saved?.slug && missing.includes('slug')) throw new Error('Invalid published slug: ' + date);
  const blocks = markdownBlocks(body);
  const blockHashes = blocks.map(({ text }) => createHash('sha256').update(text).digest('hex'));
  const previous = saved?.bodyZh ? markdownBlocks(saved.bodyZh) : [];
  const hashes = same ? blockHashes : saved?.blockHashes ?? [];
  if (previous.length && hashes.length && previous.length !== hashes.length) {
    throw new Error('Translation block count changed: ' + date);
  }
  // Match by content, including moved paragraphs. Consume duplicates in order.
  const available = new Map();
  if (hashes.length) previous.forEach(({ text }, index) => {
    const hash = hashes[index];
    if (!available.has(hash)) available.set(hash, []);
    available.get(hash).push(text);
  });
  const translate = [];
  let heading;
  const translated = blocks.map(({ type, text }, index) => {
    const cached = available.get(blockHashes[index])?.shift();
    if (type === 'heading') heading = text;
    if (!cached) translate.push({ index, text, ...(type !== 'heading' && heading ? { heading } : {}) });
    return cached;
  });
  const removedZh = [...available.values()].flat();
  const changed = !same && !!saved && (translate.length > 0 || removedZh.length > 0);
  const current = Object.fromEntries(fields.filter(key => !missing.includes(key)).map(key => [key, saved[key]]));
  const task = missing.length || translate.length || changed ? {
    date, sourceHash, required: missing, translate,
    ...(saved ? { current } : {}),
    ...(changed ? { review, removedZh } : {}),
    ...(missing.length && !translate.length ? { body } : {}),
    ...(missing.includes('projects') || changed ? { projectIds: Object.keys(projects) } : {}),
  } : null;
  function apply(row) {
    const values = { ...current };
    if (task) {
      if (row?.sourceHash !== sourceHash || !Array.isArray(row.translations) ||
          row.translations.length !== translate.length) throw new Error('Missing or stale result: ' + date);
      for (const [i, { index }] of translate.entries()) {
        const entry = row.translations[i];
        if (entry?.index !== index || !text(entry.bodyZh)) throw new Error('Unexpected block: ' + date + '/' + index);
        translated[index] = entry.bodyZh;
      }
      for (const key of Object.keys(row)) {
        if (['date', 'sourceHash', 'translations'].includes(key)) continue;
        if (!(missing.includes(key) || (changed && review.includes(key))) || !valid(key, row[key])) {
          throw new Error('Invalid or unrequested field: ' + date + '/' + key);
        }
        values[key] = row[key];
      }
      for (const key of missing) if (!valid(key, values[key])) throw new Error('Missing field: ' + date + '/' + key);
    }
    let bodyZh = saved?.bodyZh;
    if (!same || !bodyZh) {
      bodyZh = blocks.map(({ start }, i) =>
        body.slice(blocks[i - 1]?.end ?? 0, start) + translated[i]
      ).join('') + body.slice(blocks.at(-1)?.end ?? 0);
    }
    if (!text(bodyZh) || !isDeepStrictEqual(markdownShape(body), markdownShape(bodyZh))) {
      throw new Error('Markdown structure, code or links changed: ' + date);
    }
    return { sourceHash, ...Object.fromEntries(fields.map(key => [key, values[key]])), bodyZh, blockHashes };
  }
  return { task, apply };
}
