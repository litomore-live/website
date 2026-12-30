import { createHash } from 'node:crypto';

// Name changes and greeting changes are independent. Audio and playback settings
// are deliberately excluded from both hashes.
export function planVoice({ id, name, displayName, greeting, sourceHash }, saved) {
  const inputs = { labelZh: { name, displayName }, greetingEn: { greeting } };
  const hashes = {};
  const values = {};
  const required = [];
  const text = value => typeof value === 'string' && value.trim().length > 0;
  for (const [field, input] of Object.entries(inputs)) {
    hashes[field] = createHash('sha256').update(JSON.stringify(input)).digest('hex');
    if (text(saved?.[field]) && (saved.sourceHash === sourceHash || saved.hashes?.[field] === hashes[field])) {
      values[field] = saved[field];
    } else required.push(field);
  }
  const task = required.length ? { id, sourceHash, required, ...Object.assign({}, ...required.map(key => inputs[key])) } : null;
  function apply(row) {
    if (task && (row?.sourceHash !== sourceHash || required.some(field => !text(row[field])) ||
      Object.keys(row).some(field => !['id', 'sourceHash', ...required].includes(field)))) {
      throw new Error('Missing, stale or unexpected voice field: ' + id);
    }
    return { sourceHash, labelZh: values.labelZh ?? row.labelZh, greetingEn: values.greetingEn ?? row.greetingEn, hashes };
  }
  return { task, apply };
}
