import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

// Keep the archive boundaries independent of the current stream schedule.
const dates = [
  ...Array.from({ length: 10 }, (_, i) => '2025-01-' + String(10 - i).padStart(2, '0')),
  '2024-02-29', '2024-02-01',
];
const summaries = dates.map((date, i) => ({
  date, slug: 'test-note', titleEn: date, titleZh: date, summaryEn: '', summaryZh: '',
  projects: i === 0 ? [] : ['simple-icons'],
}));
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom',
  plugins: [{
    name: 'archive-fixture',
    enforce: 'pre',
    resolveId(id) {
      if (id === './generated/catalog.json') return '\0archive-fixture';
    },
    load(id) {
      if (id === '\0archive-fixture') return 'export const samples = [], summaries = ' + JSON.stringify(summaries);
    },
  }],
});
after(() => server.close());
const { render, paths, renderHead } = await server.ssrLoadModule('/src/render.tsx');
const rows = html => [...html.matchAll(/<time dateTime="([^"]+)"/gi)].map(match => match[1]);

test('archive pages keep each note once and expose localized links and metadata', async () => {
  for (const prefix of ['', '/zh']) {
    const first = prefix + '/notes/';
    const second = first + 'page/2/';
    assert.ok(paths.includes(second));
    assert.ok(!paths.includes(first + 'page/1/'));
    const start = await render(first);
    const end = await render(second);
    assert.deepEqual(rows(start), dates.slice(0, 10));
    assert.deepEqual(rows(end), dates.slice(10));
    assert.ok(start.includes('href="' + second + '"'));
    assert.ok(end.includes('href="' + first + '"'));
    assert.doesNotMatch(end, /class="latest"/);
    const head = renderHead(second);
    assert.ok(head.includes('https://litomore.live' + second));
    assert.ok(head.includes('2024-02-29-test-note'));
    assert.ok(!head.includes('2025-01-10-test-note'));
    assert.match(await render(first + 'page/3/'), /Page not found|找不到页面/);
  }
});

test('calendar uses Monday columns, leap days and only dates belonging to the selected project', async () => {
  const page = await render('/zh/projects/simple-icons/');
  assert.deepEqual(rows(page), dates.slice(1, 11));
  assert.doesNotMatch(page, /2025-01-10/);
  assert.match(page, /href="\/zh\/projects\/simple-icons\/page\/2\/"/);
  const last = await render('/zh/projects/simple-icons/page/2/');
  assert.deepEqual(rows(last), ['2024-02-01']);
  assert.match(last, /grid-column-start:4[^>]*>1<\/a>/);
  assert.match(last, /2024-02-29-test-note\/[^>]*>29<\/a>/);
  assert.doesNotMatch(last, />30<\/span>/);
});
