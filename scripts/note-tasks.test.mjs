import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planNote } from './note-tasks.mjs';

const date = '2026-12-22';
const source = { date, body: '## SVG\n\nDraw a circle.\n\n[Demo](https://example.org)\n', sourceHash: 'first' };
const result = {
  date, sourceHash: 'first', titleEn: 'SVG shapes', titleZh: 'SVG 图形',
  summaryEn: 'I drew a circle.', summaryZh: '我画了一个圆。',
  slug: 'drawing-svg-shapes', keywordsEn: ['SVG', 'circle'], keywordsZh: ['SVG', '圆'], projects: ['singlepath'],
  translations: ['## SVG', '画一个圆。', '[演示](https://example.org)'].map((bodyZh, index) => ({ index, bodyZh })),
};
const saved = planNote(source).apply(result);
const edit = body => planNote({ ...source, body, sourceHash: 'next' }, saved);
const delta = { date, sourceHash: 'next', translations: [] };

test('new work translates once and a complete snapshot needs no AI', () => {
  const { task } = planNote(source);
  assert.equal(task.translate.length, 3);
  assert.ok(task.required.includes('slug'));
  assert.equal(planNote(source, saved).task, null);
  assert.deepEqual(planNote(source, saved).apply(), saved);
});

test('one changed paragraph sends a delta, retains other translations and cannot change a slug', () => {
  const { task, apply } = edit(source.body.replace('circle', 'square'));
  assert.deepEqual(task.translate, [{ index: 1, text: 'Draw a square.', heading: '## SVG' }]);
  assert.deepEqual(task.removedZh, ['画一个圆。']);
  assert.equal(task.body, undefined);
  assert.ok(!JSON.stringify(task).includes('example.org'));
  const update = { ...delta, translations: [{ index: 1, bodyZh: '画一个正方形。' }], keywordsEn: ['SVG', 'square'] };
  assert.throws(() => apply({ ...update, slug: 'changing-this-slug' }), /unrequested/);
  const next = apply(update);
  assert.equal(next.bodyZh, saved.bodyZh.replace('圆', '正方形'));
  assert.equal(next.slug, saved.slug);
  assert.deepEqual(next.projects, saved.projects);
  assert.deepEqual(next.keywordsEn, update.keywordsEn);
});

test('a deletion requests a metadata review without translation', () => {
  const { task, apply } = edit('## SVG\n\nDraw a circle.\n');
  assert.deepEqual(task.translate, []);
  assert.deepEqual(task.removedZh, ['[演示](https://example.org)']);
  assert.ok(task.review.includes('projects'));
  assert.equal(apply(delta).bodyZh, '## SVG\n\n画一个圆。\n');
});

test('moving blocks or changing blank lines is entirely local', () => {
  const { task, apply } = edit('## SVG\n\n[Demo](https://example.org)\n\n\nDraw a circle.');
  assert.equal(task, null);
  assert.equal(apply().bodyZh, '## SVG\n\n[演示](https://example.org)\n\n\n画一个圆。');
});

test('a missing field is backfilled independently, preserving manual copy edits', () => {
  const { keywordsZh, ...partial } = saved;
  const { task, apply } = planNote(source, { ...partial, titleZh: '手动标题' });
  assert.deepEqual(task.required, ['keywordsZh']);
  assert.deepEqual(task.translate, []);
  assert.equal(apply({ date, sourceHash: source.sourceHash, keywordsZh, translations: [] }).titleZh, '手动标题');
});

test('inserted compound Markdown stays together and is validated on reassembly', () => {
  const { task, apply } = edit(source.body + '\n- A\n- B\n');
  assert.deepEqual(task.translate.map(block => block.text), ['- A\n- B']);
  assert.throws(() => apply({ ...delta, translations: [{ index: 3, bodyZh: '甲乙' }] }), /structure/);
  assert.match(apply({ ...delta, translations: [{ index: 3, bodyZh: '- 甲\n- 乙' }] }).bodyZh, /- 甲\n- 乙/);
});

test('rejects stale, incomplete, unrecognized and malformed outputs', () => {
  const { apply } = planNote(source);
  for (const change of [{ sourceHash: 'bad' }, { translations: [] }, { projects: ['unknown'] },
    { slug: '../no' }, { keywordsZh: [] }, { titleEn: '' }, { unexpected: true }]) {
    assert.throws(() => apply({ ...result, ...change }));
  }
});

test('voice labels and sample greetings are cached separately', async () => {
  const { planVoice } = await import('./voice-tasks.mjs');
  const voice = { id: 'v', name: 'Xiao', displayName: '晓', greeting: '你好', sourceHash: 'v1' };
  const current = planVoice(voice).apply({ id: 'v', sourceHash: 'v1', labelZh: '晓', greetingEn: 'Hi' });
  assert.equal(planVoice(voice, current).task, null);
  const { task, apply } = planVoice({ ...voice, greeting: '早上好', sourceHash: 'v2' }, current);
  assert.deepEqual(task.required, ['greetingEn']);
  assert.equal(task.name, undefined);
  assert.equal(apply({ id: 'v', sourceHash: 'v2', greetingEn: 'Good morning' }).labelZh, '晓');
  assert.throws(() => apply({ id: 'v', sourceHash: 'v2', greetingEn: 'Hi', labelZh: '改名' }));
});
