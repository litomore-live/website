// Only summaries and the information needed by the home player belong in the entry bundle.
import GithubSlugger from 'github-slugger';
import { toString } from 'mdast-util-to-string';
import { visit } from 'unist-util-visit';
import { parser } from './markdown-shape.mjs';
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import notes from '../src/data/notes.json' with { type: 'json' };
import voices from '../src/data/voices.json' with { type: 'json' };
import localized from '../src/data/localization.json' with { type: 'json' };

const dir = new URL('../src/generated/', import.meta.url);
await mkdir(dir, { recursive: true });
const files = new Map();
const summaries = notes.map(({ body, ...note }) => {
  const { bodyZh, sourceHash, blockHashes, ...meta } = localized.notes[note.date];
  // Corresponding headings share a link across languages, including duplicate headings.
  const slugger = new GithubSlugger();
  const anchors = [];
  for (const [locale, markdown] of [['en', body], ['zh-CN', bodyZh]]) {
    const sections = {};
    let index = 0;
    visit(parser.parse(markdown), 'heading', heading => {
      if (locale === 'en') anchors.push('section-' + slugger.slug(toString(heading)));
      sections[heading.position.start.offset] = anchors[index++];
    });
    files.set(note.date + '.' + locale + '.note.json', JSON.stringify({ body: markdown, sections }));
  }
  return { ...note, ...meta };
});
const samples = voices.map(({ id, name, dialect, duration, audio }) =>
  ({ id, name, dialect, duration, audio, labelZh: localized.voices[id].labelZh }));
files.set('catalog.json', JSON.stringify({ summaries, samples }));
files.set('greetings.json', JSON.stringify(voices.map(({ id }) => localized.voices[id].greetingEn)));
for (const name of await readdir(dir)) {
  if (!files.has(name) && name.endsWith('.note.json')) await unlink(new URL(name, dir));
}
for (const [name, content] of files) await writeFile(new URL(name, dir), content);
