import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from 'vite';

const template = await readFile('dist/index.html', 'utf8');
const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
try {
  const { paths, localeOf, locales, notesFeedPath, renderHead, renderSitemap, renderFeed, render } = await server.ssrLoadModule('/src/render.tsx');
  for (const path of [...paths, '/404/']) {
    const body = await render(path);
    const html = template.replace('<html lang="en">', '<html lang="' + localeOf(path) + '">')
      .replace('<!--page-head-->', () => renderHead(path))
      .replace('<!--app-->', () => body);
    const directory = path === '/404/' ? 'dist' : join('dist', path);
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, path === '/404/' ? '404.html' : 'index.html'), html);
  }
  const { legacyPaths, content } = await server.ssrLoadModule('/src/content.ts');
  const rules = [...legacyPaths].flatMap(([from, to]) =>
    [from, from.slice(0, -1), from + 'index.html'].map(source => source + ' ' + to + ' 301'));
  await writeFile('dist/_redirects', rules.join('\n') + '\n');
  await writeFile('dist/sitemap.xml', renderSitemap());
  for (const locale of locales) {
    await writeFile(join('dist', notesFeedPath(locale)), renderFeed(locale));
  }
  const { renderCards } = await server.ssrLoadModule('/scripts/social-cards.mjs');
  await renderCards(content);
  console.log('Pre-rendered %d pages and 404.html.', paths.length);
} finally {
  await server.close();
}
