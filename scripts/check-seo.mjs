// Validate the shipped HTML without running the client router.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parse } from 'parse5';
import catalog from '../src/generated/catalog.json' with { type: 'json' };

const origin = 'https://litomore.live';
const read = path => readFile('dist' + path, 'utf8');
const sitemap = await read('/sitemap.xml');
const rules = new Set((await read('/_redirects')).trim().split('\n'));
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const links = new Set();
const titles = new Set();
const anchors = new Map();
assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap URL');
function* walk(element) {
  if (element.tagName) yield element;
  for (const child of element.childNodes ?? []) yield* walk(child);
}
for (const url of urls) {
  const { pathname, origin: host } = new URL(url);
  assert.equal(host, origin);
  const base = pathname.replace(/^\/zh\//, '/');
  const html = await read(pathname + 'index.html');
  const tags = [...walk(parse(html))].map(node =>
    ({ tag: node.tagName, text: node.childNodes?.[0]?.value, ...Object.fromEntries(node.attrs.map(a => [a.name, a.value])) }));
  function one(tag, match = {}) {
    const hits = tags.filter(item => item.tag === tag && Object.entries(match).every(([k, v]) => item[k] === v));
    assert.equal(hits.length, 1, url + ' ' + tag + ' ' + JSON.stringify(match));
    return hits[0];
  }
  one('h1');
  const title = one('title').text;
  assert.ok(title && !titles.has(title), 'Duplicate or missing title on ' + url);
  titles.add(title);
  assert.equal(one('html').lang, base === pathname ? 'en' : 'zh-CN');
  assert.equal(one('link', { rel: 'canonical' }).href, url);
  assert.equal(one('meta', { property: 'og:url' }).content, url);
  assert.ok(!tags.some(t => t.name === 'robots' && t.content.includes('noindex')), url);
  const description = one('meta', { name: 'description' }).content;
  assert.ok(description && !description.includes('`'), url);
  for (const hreflang of ['en', 'zh-CN', 'x-default']) {
    const alternate = one('link', { rel: 'alternate', hreflang }).href;
    assert.equal(alternate, origin + (hreflang === 'zh-CN' ? '/zh' : '') + base);
    assert.ok(urls.includes(alternate), alternate);
  }
  const [data, breadcrumb] = tags.filter(t => t.type === 'application/ld+json').map(t => JSON.parse(t.text));
  assert.equal(data.url, url);
  assert.equal(data.description, description);
  assert.equal(data.image, one('meta', { property: 'og:image' }).content);
  const image = await readFile('dist' + new URL(data.image).pathname);
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
  if (base.startsWith('/notes/') && base !== '/notes/') {
    assert.equal(data['@type'], 'BlogPosting');
    assert.ok(Date.parse(data.datePublished) <= Date.parse(data.dateModified), url);
    assert.ok(sitemap.includes('<loc>' + url + '</loc><lastmod>' + data.dateModified + '</lastmod>'));
    assert.equal(breadcrumb['@type'], 'BreadcrumbList');
    assert.equal(breadcrumb.itemListElement.at(-1).item, url);
    assert.ok(tags.some(t => t.class === 'prose'), url);
    const ids = tags.filter(t => t.id?.startsWith('section-')).map(t => t.id);
    assert.equal(new Set(ids).size, ids.length);
    if (anchors.has(base)) assert.deepEqual(ids, anchors.get(base), url);
    anchors.set(base, ids);
  } else if (base !== '/') {
    assert.equal(data.mainEntity['@type'], 'ItemList');
    assert.ok(data.mainEntity.itemListElement.length);
  }
  for (const { tag, href } of tags) {
    if (tag === 'a' && href?.startsWith('/') && !href.endsWith('/feed.xml') && !href.startsWith('/licenses/')) links.add(new URL(href, origin).pathname);
  }
}
for (const prefix of ['', '/zh']) {
  const feed = await read(prefix + '/notes/feed.xml');
  for (const { date, slug } of catalog.summaries) {
    const legacy = prefix + '/notes/' + date;
    const target = legacy + '-' + slug + '/';
    assert.ok(urls.includes(origin + target) && links.has(target), target);
    assert.ok(!urls.includes(origin + legacy + '/'));
    assert.ok(rules.has(legacy + '/ ' + target + ' 301'));
    assert.ok(feed.includes('<link>' + origin + target + '</link>'));
    assert.ok(feed.includes('<guid>' + origin + legacy + '/</guid>'));
  }
}
for (const path of links) assert.ok(urls.includes(origin + path), 'Bad internal link: ' + path);
assert.match(await read('/404.html'), /name="robots" content="noindex"/);
console.log('Checked SEO on %d static pages.', urls.length);
