import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
after(() => server.close());
const { render } = await server.ssrLoadModule('/src/render.tsx');
const { content } = await server.ssrLoadModule('/src/content.ts');

const { noteBodies } = await server.ssrLoadModule('/src/Note.tsx');

async function article(body, locale = 'en') {
  const note = content[locale].notes[0];
  const key = './generated/' + note.date + '.' + locale + '.note.json';
  const original = noteBodies[key];
  try {
    noteBodies[key] = async () => ({ body, sections: {} });
    return await render(note.url);
  } finally {
    noteBodies[key] = original;
  }
}

test('groups video links with formatted captions and retains native controls before hydration', async () => {
  const html = await article('[Watch **A**](https://example.org/demo.mp4) · [Watch B](https://example.org/demo.WEBM?v=1#t=2)');
  assert.equal(html.match(/class="note-videos"/g)?.length, 1);
  assert.equal(html.match(/<video /g)?.length, 2);
  assert.match(html, /<figcaption>.*Watch <strong>A<\/strong>.*<\/figcaption>/);
  assert.match(html, /<video [^>]*src="https:\/\/example.org\/demo.WEBM\?v=1#t=2"/);
  for (const tag of html.match(/<video [^>]*>/g)) {
    assert.match(tag, /controls=/);
    assert.match(tag, /preload="none"/);
    assert.doesNotMatch(tag, /autoplay/i);
  }
});

test('resolves relative video links from the note file on localized pages', async () => {
  const html = await article('[演示](./media/demo.mp4)', 'zh-CN');
  const base = 'https://raw.githubusercontent.com/litomore-live/notes/main/' + content['zh-CN'].notes[0].file;
  const src = new URL('./media/demo.mp4', base).href;
  assert.ok(html.includes('<video src="' + src + '"'));
  assert.ok(html.includes('href="' + src + '"'));
  assert.match(html, /<figcaption>.*演示.*<\/figcaption>/);
});

test('keeps prose, linked images and non-video destinations as ordinary links', async () => {
  const html = await article([
    'See [the clip](https://example.org/clip.mp4) for details.',
    '[A](https://example.org/a.mp4) · [B](https://example.org/b)',
    '[![Poster](cover.webp)](https://example.org/clip.mp4)',
    '[Page](https://example.org/?name=video.mp4)',
    '[Email](mailto:test@example.mp4)',
  ].join('\n\n'));
  assert.doesNotMatch(html, /<video /);
  assert.match(html, /See <a href="https:\/\/example.org\/clip.mp4">the clip<\/a> for details/);
  assert.match(html, /<img [^>]*alt="Poster"/);
});
